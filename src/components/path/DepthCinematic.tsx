"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLang, useT } from "@/components/i18n/LangProvider";
import { sfx } from "@/lib/sfx";
import { CREATURES, creatureFor, LEVIATHAN, type Creature } from "./Creatures";
import { fmtDepth, ZONES } from "./DiveMap";

/*
 * Cinemática de la inmersión: al terminar una zona, la cámara se aleja y muestra el corte del océano
 * completo (con su relieve y sus capas de luz reales), el pez baja nadando a la zona nueva, la cámara se acerca y el pez
 * se transforma. Al llegar a la Fosa de las Marianas todo se vuelve oscuro y algo te mira.
 *
 * Modos:
 *   "zona"      terminaste la zona `from` y bajas a `to` (con transformación)
 *   "final"     venciste al Leviatán: te conviertes en él
 *   "recorrido" solo ver dónde vas (la cámara se aleja y ya)
 */

type Mode = "zona" | "final" | "recorrido";

// ---------- Utilidades de animación ----------
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const seg = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- Mundo: corte del océano (coordenadas del SVG) ----------
const W = 1000;
const H = 620;
const SURFACE = 70;
const MAX = ZONES[ZONES.length - 1].depth;
/** Profundidad a altura: raíz cuadrada (escala comprimida), para que los primeros metros no queden aplastados. */
const yOf = (m: number) => SURFACE + 520 * Math.sqrt(Math.max(0, m) / MAX);

/*
 * Perfil real de un fondo oceánico, de la costa a la Fosa de las Marianas: plataforma continental casi plana
 * (hasta ~200 m), talud continental empinado (hasta ~4,000 m), llanura abisal larga y plana, y la fosa: una "V"
 * angosta de paredes muy empinadas con un fondo plano de sedimento (el Abismo Challenger). Al otro lado la placa
 * del Pacífico sube más suave hasta la llanura abisal (~5,800 m). Cada zona del juego es un punto de este perfil.
 */
const ZONE_X = [30, 92, 148, 206, 262, 300, 345, 420, 560, 690, 728, 776, 812];
// La zona 0 queda unos metros bajo el agua: sus lecciones van en el fondo, no en la playa
const PTS = ZONES.map((z, i) => [ZONE_X[i], yOf(Math.max(z.depth, 8))] as const);
/** El perfil completo: tierra firme, las zonas del juego y el otro lado de la fosa. */
const PROFILE: (readonly [number, number])[] = [
  [-2000, SURFACE - 34],
  [-260, SURFACE - 38],
  [-110, SURFACE - 22],
  [-40, SURFACE - 4],
  [-8, SURFACE + 3],
  ...PTS,
  [846, yOf(10935)],
  [872, yOf(9300)],
  [905, yOf(7400)],
  [950, yOf(6300)],
  [1010, yOf(5800)],
  [1090, yOf(5650)],
  [1150, yOf(5300)],
  [1210, yOf(5700)],
  [3000, yOf(5750)],
];
const ZONE0 = 5; // índice de la zona 0 dentro de PROFILE

/** Controles de la curva suave (Catmull-Rom) entre los puntos k y k+1 del perfil. */
function controls(k: number) {
  const p0 = PROFILE[Math.max(0, k - 1)];
  const p1 = PROFILE[k];
  const p2 = PROFILE[k + 1];
  const p3 = PROFILE[Math.min(PROFILE.length - 1, k + 2)];
  // Las tangentes no pueden pasarse de los puntos vecinos en x (evita lazos en las paredes de la fosa)
  const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
  const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  return { p1, c1, c2, p2 };
}

function bezier(k: number, f: number): [number, number] {
  const { p1, c1, c2, p2 } = controls(k);
  const u = 1 - f;
  return [
    u ** 3 * p1[0] + 3 * u * u * f * c1[0] + 3 * u * f * f * c2[0] + f ** 3 * p2[0],
    u ** 3 * p1[1] + 3 * u * u * f * c1[1] + 3 * u * f * f * c2[1] + f ** 3 * p2[1],
  ];
}

/** Punto del fondo entre la zona `i` y la siguiente, a la fracción `f` (la misma curva que se dibuja). */
const seabedAt = (i: number, f: number) => bezier(ZONE0 + i, f);

/** Inclinación del fondo en ese punto (grados), para que el pez nade siguiendo la pendiente. */
function slopeAt(i: number, f: number) {
  const [x0, y0] = seabedAt(i, Math.max(0, f - 0.02));
  const [x1, y1] = seabedAt(i, Math.min(1, f + 0.02));
  return (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
}

/** Rugosidad de la roca: suma de ondas fija (igual en servidor y navegador), más marcada en lo profundo. */
const rough = (x: number, y: number) => {
  const amp = 0.5 + 2.6 * clamp((y - SURFACE) / (H - SURFACE));
  return amp * (Math.sin(x * 0.9) * 0.55 + Math.sin(x * 2.7 + 1.3) * 0.3 + Math.sin(x * 6.1 + 0.4) * 0.15);
};

/** Estado de cada lección por zona, para dibujarlas sobre el fondo. */
export type LessonDot = "done" | "current" | "locked";
export interface DiveProgress {
  /** zonas -> lecciones */
  zones: { state: LessonDot; boss?: boolean }[][];
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** La ruta: la curva suave del fondo, de la zona 0 al fondo de la fosa (sobre ella van las lecciones). */
function routePath() {
  let d = `M ${PROFILE[ZONE0][0]} ${PROFILE[ZONE0][1]}`;
  for (let k = ZONE0; k <= ZONE0 + ZONES.length - 1; k++) {
    const { c1, c2, p2 } = controls(k);
    d += ` C ${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}
const ROUTE = routePath();

/** La roca: la misma curva con rugosidad, cerrada hacia abajo. */
function rockPath() {
  const pts: string[] = [];
  for (let k = 0; k < PROFILE.length - 1; k++) {
    const n = Math.max(4, Math.min(60, Math.round(Math.hypot(PROFILE[k + 1][0] - PROFILE[k][0], PROFILE[k + 1][1] - PROFILE[k][1]) / 4)));
    for (let s = 0; s < n; s++) {
      const [x, y] = bezier(k, s / n);
      pts.push(`${r1(x)} ${r1(y + 1.2 + rough(x, y))}`);
    }
  }
  const [lx, ly] = PROFILE[PROFILE.length - 1];
  return `M ${pts.join(" L ")} L ${lx} ${ly} V ${H + 2000} H ${PROFILE[0][0]} Z`;
}
const ROCK = rockPath();

/** Capas reales del océano según la luz que llega (oceanografía). */
const LAYERS = [
  { from: 0, to: 200, name: { es: "Zona de luz solar", en: "Sunlight zone" } },
  { from: 200, to: 1000, name: { es: "Zona crepuscular", en: "Twilight zone" } },
  { from: 1000, to: 4000, name: { es: "Zona de medianoche", en: "Midnight zone" } },
  { from: 4000, to: 6000, name: { es: "Zona abisal", en: "Abyssal zone" } },
  { from: 6000, to: 11000, name: { es: "Zona hadal (fosas)", en: "Hadal zone (trenches)" } },
] as const;

// Partículas fijas (mismo resultado en servidor y navegador): nieve marina y destellos de bioluminiscencia
const rand = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const SNOW = Array.from({ length: 110 }, (_, n) => ({ x: rand(n) * 1200 - 100, y: rand(n + 0.5), r: 0.35 + rand(n + 0.7) * 0.6, v: 0.006 + rand(n + 0.9) * 0.012, sway: rand(n + 0.3) * 6 }));
const GLOW = Array.from({ length: 34 }, (_, n) => ({
  x: 300 + rand(n + 11) * 720,
  y: yOf(900 + rand(n + 13) * 9500),
  c: rand(n + 17) > 0.6 ? "#a5f3fc" : rand(n + 19) > 0.5 ? "#86efac" : "#93c5fd",
  p: rand(n + 23) * 6,
}));

const subscribeResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};


interface Timeline {
  zoomOut: [number, number];
  travel: [number, number];
  zoomIn: [number, number];
  /** Empieza la transformación; el destello llega 1.1 s después */
  morph: number;
  /** Oscuridad y ojos (Fosa de las Marianas) */
  dark?: number;
  end: number;
}

function timeline(mode: Mode, mariana: boolean): Timeline {
  if (mode === "recorrido") return { zoomOut: [0.3, 2.4], travel: [99, 99], zoomIn: [99, 99], morph: 99, end: 2.6 };
  if (mode === "final") return { zoomOut: [0.4, 2.6], travel: [99, 99], zoomIn: [2.8, 4.2], morph: 4.4, dark: 0.2, end: 7.4 };
  if (mariana) return { zoomOut: [0.5, 2.6], travel: [2.8, 4.6], zoomIn: [4.7, 6.2], morph: 8.0, dark: 4.9, end: 10.6 };
  return { zoomOut: [0.5, 2.6], travel: [2.8, 4.6], zoomIn: [4.7, 5.9], morph: 6.1, end: 8.9 };
}

export function DepthCinematic(props: { mode: Mode; from: number; to: number; onClose: () => void; progress?: DiveProgress }) {
  // Se dibuja en su propia capa encima de toda la página (dentro de otro contenedor quedaría atrapada)
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = prev;
    };
  }, []);
  return ready ? createPortal(<Cinematic {...props} />, document.body) : null;
}

function Cinematic({ mode, from, to, onClose, progress }: { mode: Mode; from: number; to: number; onClose: () => void; progress?: DiveProgress }) {
  const lang = useLang();
  const t = useT();
  const last = ZONES.length - 1;
  const mariana = mode === "zona" && to === last;
  const tl = timeline(mode, mariana);
  const [time, setTime] = useState(0);
  const played = useRef(new Set<string>());
  const aspect = useSyncExternalStore(subscribeResize, () => window.innerWidth / window.innerHeight, () => 1.6);
  // Desplazamiento lateral al arrastrar (en unidades del mundo)
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; pan: { x: number; y: number } } | null>(null);

  // Reloj de la animación (con “prefers-reduced-motion” se salta al final)
  useEffect(() => {
    // Sin movimiento: el primer cuadro ya es el final
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const s = reduced ? tl.end + 1 : (now - t0) / 1000;
      setTime(s);
      if (s < tl.end + 0.2) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tl.end]);

  // Sonidos en su momento
  const once = useCallback((key: string, at: number, fn: () => void) => {
    if (time >= at && !played.current.has(key)) {
      played.current.add(key);
      fn();
    }
  }, [time]);
  useEffect(() => {
    if (mode === "final") once("roar", 0.2, sfx.roar);
    once("dive", tl.zoomOut[0], sfx.dive);
    if (tl.dark !== undefined && mode !== "final") once("roar", tl.dark + 0.4, sfx.roar);
    if (mode !== "recorrido") once("evolve", tl.morph, sfx.evolve);
  }, [time, mode, tl, once]);

  // Escape cierra
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // ---------- Cámara ----------
  const P = (i: number) => PTS[Math.max(0, Math.min(last, i))];
  // Lecciones sobre el fondo: cada zona reparte las suyas por su tramo de pendiente
  const dots = (progress?.zones ?? []).flatMap((ls, z) =>
    ls.map((l, k) => ({ ...l, z, k, p: seabedAt(z, (k + 1) / (ls.length + 1)) })),
  );
  const current = dots.find((d) => d.state === "current");
  const doneCount = dots.filter((d) => d.state === "done").length;
  // En el recorrido el pez está en la lección donde vas
  const [fx, fy] = mode === "recorrido" && current ? current.p : P(from);
  const [tx, ty] = mode === "recorrido" && current ? current.p : P(to);
  const travel = seg(time, ...tl.travel);
  // El pez baja nadando sobre el relieve (de una zona a la siguiente), con un vaivén suave
  const follows = mode === "zona" && to === from + 1;
  const [bx, by] = follows ? seabedAt(from, travel) : [lerp(fx, tx, travel), lerp(fy, ty, travel)];
  const swimming = follows && travel > 0 && travel < 1;
  const fishX = bx;
  const fishY = by - 14 + Math.sin(time * 2.6) * 1.4;
  const fishTilt = swimming ? clamp(slopeAt(from, travel), -40, 40) : Math.sin(time * 1.3) * 4;
  const out = seg(time, ...tl.zoomOut);
  const inn = seg(time, ...tl.zoomIn);
  const ZIN = 4.2;
  // Pantalla vertical (celular): el corte llena el alto. En el recorrido la cámara queda centrada en tu pez,
  // un poco más cerca, y se explora arrastrando en cualquier dirección.
  const portrait = aspect < 1;
  const tour = portrait && mode === "recorrido";
  const overZoom = tour ? 1.7 : 1;
  const halfW = (portrait ? H * aspect : W) / 2 / overZoom;
  const halfH = H / 2 / overZoom;
  const clampX = (x: number) => (portrait ? clamp(x, halfW - 60, W - halfW + 60) : W / 2);
  // Se puede bajar un poco más allá del fondo para que la caja de abajo nunca tape al pez
  const clampY = (y: number) => (tour ? clamp(y, halfH - 40, H - halfH + 140) : H / 2 + 10);
  const focusX = mode === "recorrido" ? fx : mode === "final" ? PTS[last][0] : (fx + tx) / 2;
  // El pez queda un poco arriba del centro (abajo está la caja con tu avance)
  const focusY = tour ? fy + halfH * 0.3 : H / 2 + 10;
  const overCx = portrait ? clampX(focusX + pan.x) : W / 2;
  const overCy = clampY(focusY + pan.y);
  // Del acercamiento en `from` a la vista completa, y de ahí al acercamiento en `to`
  const zoom = inn > 0 ? lerp(1, ZIN, inn) : lerp(ZIN, overZoom, out);
  const cx = inn > 0 ? lerp(overCx, tx, inn) : lerp(fx, overCx, out);
  const cy = inn > 0 ? lerp(overCy, ty - 20, inn) : lerp(fy - 20, overCy, out);
  const camera = `translate(${W / 2} ${H / 2}) scale(${zoom}) translate(${-cx} ${-cy})`;
  const canPan = tour && time >= tl.zoomOut[1];

  const depthNow = Math.round(lerp(ZONES[from].depth, ZONES[to].depth, travel));
  const overview = out > 0.6 && inn < 0.4 ? clamp((out - 0.6) / 0.3) * (1 - clamp(inn / 0.4)) : 0;

  // ---------- Transformación ----------
  const oldC: Creature = mode === "final" ? creatureFor(last) : creatureFor(from);
  const newC: Creature = mode === "final" ? LEVIATHAN : creatureFor(to);
  const flashAt = tl.morph + 1.1;
  const morphOn = mode !== "recorrido" && time >= tl.morph - 0.3;
  const charge = clamp((time - tl.morph) / 1.1);
  const flash = time >= flashAt ? clamp(1 - (time - flashAt) / 0.7) : 0;
  const reveal = clamp((time - flashAt) / 0.6);
  const shake = time < flashAt ? Math.sin(time * 70) * 6 * charge * charge : 0;
  const dark = tl.dark !== undefined ? clamp((time - tl.dark) / 1.2) * (mode === "final" ? 0.55 : 0.82) : 0;
  const scary = mariana || mode === "final";
  const done = time >= tl.end;
  const crossesSections = mode === "zona" && from === CREATURES.findIndex((c) => c.name.es === "Kraken");

  return (
    <div
      className={`fixed inset-0 z-[100] select-none overflow-hidden bg-black text-white ${canPan ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={t("Inmersión", "Deep dive")}
      onPointerDown={(e) => {
        if (canPan) drag.current = { x: e.clientX, y: e.clientY, pan };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        // Píxeles a unidades del mundo (en vertical el alto del corte llena la pantalla)
        const k = H / window.innerHeight / overZoom;
        const d = drag.current;
        setPan({
          x: clampX(focusX + d.pan.x - (e.clientX - d.x) * k) - focusX,
          y: clampY(focusY + d.pan.y - (e.clientY - d.y) * k) - focusY,
        });
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    >
      {/* Mundo. Horizontal: siempre se ve el corte completo ("meet"). Vertical: llena el alto y se desliza ("slice") */}
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={portrait ? "xMidYMid slice" : "xMidYMid meet"} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          {/* El agua según la luz real que llega: azul en los primeros 200 m, casi negra desde los 1,000 m */}
          <linearGradient id="cine-sea" gradientUnits="userSpaceOnUse" x1="0" y1={SURFACE} x2="0" y2={H}>
            <stop offset="0" stopColor="#2b86c5" />
            <stop offset={(yOf(200) - SURFACE) / (H - SURFACE)} stopColor="#0c4a7d" />
            <stop offset={(yOf(1000) - SURFACE) / (H - SURFACE)} stopColor="#05213f" />
            <stop offset={(yOf(4000) - SURFACE) / (H - SURFACE)} stopColor="#020b19" />
            <stop offset="1" stopColor="#000003" />
          </linearGradient>
          <linearGradient id="cine-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f2a55" />
            <stop offset="0.7" stopColor="#4f86bd" />
            <stop offset="1" stopColor="#a9cbe6" />
          </linearGradient>
          <linearGradient id="cine-rock" gradientUnits="userSpaceOnUse" x1="0" y1={SURFACE - 40} x2="0" y2={H + 40}>
            <stop offset="0" stopColor="#6b5b45" />
            <stop offset="0.12" stopColor="#3f362b" />
            <stop offset="0.45" stopColor="#1c1915" />
            <stop offset="1" stopColor="#070707" />
          </linearGradient>
          <linearGradient id="cine-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e0f2fe" stopOpacity="0.32" />
            <stop offset="1" stopColor="#e0f2fe" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="cine-sun">
            <stop offset="0" stopColor="#fff7d6" />
            <stop offset="0.35" stopColor="#fde68a" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={camera}>
          <rect x={-2000} y={-2000} width={5000} height={2000 + SURFACE} fill="url(#cine-sky)" />
          <circle cx={-60} cy={SURFACE - 52} r={40} fill="url(#cine-sun)" />
          <rect x={-2000} y={SURFACE} width={5000} height={H - SURFACE} fill="url(#cine-sea)" />
          <rect x={-2000} y={H} width={5000} height={2000} fill="#000003" />
          {/* Rayos de sol: solo llegan a los primeros ~200 m */}
          <g style={{ mixBlendMode: "screen" }}>
            {[0, 1, 2, 3, 4, 5, 6].map((n) => {
              const x = 40 + n * 150 + Math.sin(time * 0.4 + n) * 18;
              const w = 26 + (n % 3) * 14;
              return (
                <path
                  key={n}
                  d={`M ${r1(x)} ${SURFACE} L ${r1(x + w)} ${SURFACE} L ${r1(x + w * 1.8 + 40)} ${r1(yOf(260))} L ${r1(x + 30)} ${r1(yOf(260))} Z`}
                  fill="url(#cine-ray)"
                  opacity={0.55 + 0.45 * Math.sin(time * 0.9 + n * 1.7)}
                />
              );
            })}
          </g>
          {/* Capas del océano: límites reales a 200, 1,000, 4,000 y 6,000 m */}
          {LAYERS.slice(1).map((l) => (
            <path key={l.from} d={`M -2000 ${r1(yOf(l.from))} H 3000`} stroke="#bae6fd" strokeWidth="0.5" strokeDasharray="3 5" opacity={0.18 + 0.3 * overview} />
          ))}
          {/* Nieve marina: restos que caen despacio todo el tiempo */}
          {SNOW.map((p, n) => {
            const y = SURFACE + 6 + (((p.y + time * p.v) % 1) * (H - SURFACE - 6));
            const deep = clamp((y - SURFACE) / 260);
            return <circle key={n} cx={r1(p.x + Math.sin(time * 0.5 + n) * p.sway)} cy={r1(y)} r={p.r} fill="#e2e8f0" opacity={0.12 + 0.35 * deep} />;
          })}
          {/* Bioluminiscencia: donde ya no llega la luz, algunos animales brillan */}
          {GLOW.map((g, n) => {
            const on = Math.max(0, Math.sin(time * 1.6 + g.p)) ** 6;
            return <circle key={n} cx={r1(g.x + Math.sin(time * 0.3 + n) * 4)} cy={r1(g.y)} r={0.8 + on * 1.4} fill={g.c} opacity={0.15 + on * 0.85} style={{ filter: `drop-shadow(0 0 ${2 + on * 3}px ${g.c})` }} />;
          })}
          {/* Superficie con oleaje */}
          <path
            d={`M -2000 ${SURFACE} ${Array.from({ length: 141 }, (_, k) => {
              const x = -200 + k * 10;
              return `L ${x} ${r1(SURFACE + Math.sin(x * 0.07 + time * 1.8) * 0.9 + Math.sin(x * 0.19 - time * 1.1) * 0.4)}`;
            }).join(" ")} H 3000`}
            stroke="#dbeafe"
            strokeWidth="1"
            fill="none"
            opacity="0.85"
          />
          {/* Roca del fondo y su capa de sedimento */}
          <path d={ROCK} fill="url(#cine-rock)" />
          <path d={ROCK.slice(0, ROCK.indexOf(" V "))} fill="none" stroke="#8a7457" strokeWidth="1" opacity="0.55" />
          {/* La ruta de tu inmersión, sobre el fondo */}
          <path d={ROUTE} fill="none" stroke="#fbbf24" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" style={{ filter: "drop-shadow(0 0 2px #f59e0b)" }} />
          {/* Nombres de las capas, a la derecha (donde hay agua) */}
          {LAYERS.map((l) => {
            const hadal = l.from === 6000;
            const y = hadal ? yOf(7800) : (yOf(l.from) + yOf(Math.min(l.to, 5700))) / 2 + 3;
            return (
              <text key={l.from} x={hadal ? 868 : 990} y={r1(y)} textAnchor="end" fontSize="8" fontWeight="600" fill="#bae6fd" opacity={overview * 0.8}>
                {l.name[lang]} · {l.from.toLocaleString("en-US")}–{l.to.toLocaleString("en-US")} m
              </text>
            );
          })}
          {/* La fosa existe porque aquí la placa del Pacífico se hunde bajo la de las Marianas */}
          <g opacity={overview * 0.85}>
            <text x={1000} y={yOf(6400)} textAnchor="end" fontSize="7.5" fill="#fcd9b6">
              {t("Placa del Pacífico →", "Pacific Plate →")}
            </text>
            <text x={1000} y={yOf(6400) + 10} textAnchor="end" fontSize="7" fill="#fcd9b6" opacity="0.75">
              {t("se hunde bajo la placa de las Marianas", "sinks beneath the Mariana Plate")}
            </text>
          </g>
          <text x={PTS[last][0] + 22} y={H - 4} fontSize="7" fill="#94a3b8" opacity={overview * 0.7}>
            {t("Profundidad en escala comprimida", "Depth shown on a compressed scale")}
          </text>
          {/* Lecciones: hechas (verde), la actual (late) y las que faltan (apagadas); la batalla, en rojo */}
          {dots.map((d) => {
            const [x, y] = d.p;
            const pulse = 0.5 + 0.5 * Math.sin(time * 4);
            if (d.boss)
              return (
                <g key={`${d.z}-${d.k}`} transform={`translate(${x} ${y - 7})`}>
                  <circle r={6.5} fill="#1a0505" stroke="#ef4444" strokeWidth={1.3} style={{ filter: "drop-shadow(0 0 4px #ef4444)" }} />
                  <path d="M-3 -1 Q -1.5 -2.5 0 -1 Q 1.5 -2.5 3 -1 M-2 2 h4" stroke="#ef4444" strokeWidth={1} fill="none" />
                </g>
              );
            return (
              <g key={`${d.z}-${d.k}`} transform={`translate(${x} ${y - 5})`}>
                {d.state === "current" && <circle r={5 + pulse * 5} fill="none" stroke="#fff" strokeWidth={0.8} opacity={1 - pulse} />}
                <circle
                  r={d.state === "current" ? 4.4 : 3.4}
                  fill={d.state === "done" ? (d.z >= 8 ? "#8b5cf6" : "#14b8a6") : d.state === "current" ? "#fff" : "#27272a"}
                  stroke={d.state === "locked" ? "#71717a" : "#fff"}
                  strokeWidth={0.7}
                  style={d.state === "done" ? { filter: `drop-shadow(0 0 3px ${d.z >= 8 ? "#a78bfa" : "#2dd4bf"})` } : undefined}
                />
                {d.state === "done" && <path d="M-1.6 0 l1.1 1.1 l2.2 -2.4" stroke="#fff" strokeWidth={0.9} fill="none" strokeLinecap="round" />}
              </g>
            );
          })}
          {/* Zonas: una luz por zona; las ya superadas brillan */}
          {PTS.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={i <= Math.max(from, to) ? 3.4 : 2.4} fill={i === last ? "#ef4444" : i <= Math.max(from, to) ? "#fde68a" : "#78716c"} />
              {/* Tonga y Marianas están casi juntas: una etiqueta va a la izquierda y la otra a la derecha */}
              {/* Superficie: arriba del agua. Plataforma: debajo de la ruta. Pendiente: a la izquierda, sobre la roca */}
              <text
                x={i === 0 ? x - 6 : i === last ? x + 6 : i <= 3 ? x : x - 9}
                y={i === 0 ? SURFACE - 8 : i === last ? y + 15 : i <= 3 ? y + 14 : y + 3}
                textAnchor={i === 0 || (i > 3 && i !== last) ? "end" : i === last ? "start" : "middle"}
                fontSize="8"
                fill="#e7e5e4"
                opacity={overview * (i === to || i === from || i === 7 || i === last ? 1 : 0.55)}
              >
                {ZONES[i].name[lang]} · {fmtDepth(ZONES[i].depth)}
              </text>
            </g>
          ))}
          {/* El pez */}
          <g transform={`translate(${r1(fishX)} ${r1(fishY)}) rotate(${r1(fishTilt)})`}>
            {/* Burbujas que suben mientras nada */}
            {[0, 1, 2, 3].map((k) => {
              const ph = (time * 0.7 + k / 4) % 1;
              return <circle key={k} cx={r1(-12 + Math.sin(time * 3 + k) * 1.5)} cy={r1(-3 - ph * 22)} r={0.6 + ph * 0.9} fill="none" stroke="#e0f2fe" strokeWidth="0.4" opacity={(1 - ph) * 0.7} />;
            })}
            <circle r="14" fill="#fde68a" opacity="0.12" />
            <foreignObject x={-16} y={-10} width={32} height={20}>
              <FishIcon creature={time < tl.morph + 1.1 || mode === "recorrido" ? oldC : newC} />
            </foreignObject>
          </g>
        </g>
      </svg>

      {/* Oscuridad de las Marianas y ojos que se abren */}
      {scary && (
        <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(circle at 50% 55%, rgb(0 0 0 / ${dark * 0.55}) 0%, rgb(0 0 0 / ${dark}) 60%)` }}>
          {[
            [12, 22, 0.2], [80, 16, 0.9], [20, 70, 1.5], [86, 64, 0.5], [50, 12, 1.2], [8, 46, 1.9], [92, 40, 2.3],
          ].map(([l, tp, d], n) => (
            <span
              key={n}
              className="absolute flex gap-2"
              style={{ left: `${l}%`, top: `${tp}%`, opacity: clamp((time - (tl.dark ?? 0) - d) / 0.6) * (0.6 + 0.4 * Math.sin(time * 3 + n)) }}
            >
              <i className="block h-2 w-5 rounded-full bg-[#ef4444] shadow-[0_0_14px_#ef4444]" />
              <i className="block h-2 w-5 rounded-full bg-[#ef4444] shadow-[0_0_14px_#ef4444]" />
            </span>
          ))}
          {/* Unos ojos enormes al fondo: el Leviatán */}
          {mariana && (
            <div className="absolute left-1/2 top-[30%] flex -translate-x-1/2 gap-24" style={{ opacity: clamp((time - (tl.dark ?? 0) - 1.6) / 1.4) * 0.85 }}>
              <span className="block h-6 w-24 rounded-[50%] bg-[#b91c1c] shadow-[0_0_60px_20px_rgba(185,28,28,0.6)]" />
              <span className="block h-6 w-24 rounded-[50%] bg-[#b91c1c] shadow-[0_0_60px_20px_rgba(185,28,28,0.6)]" />
            </div>
          )}
        </div>
      )}

      {/* Textos */}
      <div className="pointer-events-none absolute inset-x-0 top-0 p-6 text-center sm:p-10">
        {mode === "zona" && time < tl.zoomIn[0] && (
          <p className="font-display text-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-3xl" style={{ opacity: clamp(time / 0.5) }}>
            {crossesSections ? t("¡Sección 1 completada!", "Section 1 complete!") : t("¡Zona superada!", "Zone cleared!")}
          </p>
        )}
        {mode === "zona" && !(mariana && time > (tl.dark ?? 0) + 0.8) && (
          <p className="mt-2 font-mono text-lg tabular-nums text-[#fde68a] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{fmtDepth(depthNow)}</p>
        )}
        {mariana && time > (tl.dark ?? 0) + 0.8 && time < tl.morph && (
          <div className="mt-8" style={{ opacity: clamp((time - (tl.dark ?? 0) - 0.8) / 0.8) }}>
            <p className="font-display text-3xl text-[#ef4444] sm:text-5xl" style={{ textShadow: "0 0 20px rgba(239,68,68,0.8)" }}>
              {t("Fosa de las Marianas", "Mariana Trench")}
            </p>
            <p className="mt-2 font-mono text-lg text-[#fca5a5]">10,935 m</p>
            <p className="mt-4 text-white/80">
              {t("Aquí no llega la luz. Algo enorme se mueve en la oscuridad…", "No light reaches here. Something huge is moving in the dark…")}
            </p>
          </div>
        )}
        {mode === "final" && time < tl.morph && (
          <div style={{ opacity: clamp(time / 0.6) }}>
            <p className="font-display text-3xl text-[#ef4444] sm:text-5xl" style={{ textShadow: "0 0 20px rgba(239,68,68,0.8)" }}>
              {t("Venciste al Leviatán", "You defeated the Leviathan")}
            </p>
            <p className="mt-3 text-white/80">{t("Tocaste el fondo del planeta: 10,935 metros.", "You touched the bottom of the planet: 10,935 meters.")}</p>
          </div>
        )}
      </div>

      {/* Recorrido: dónde vas, abajo a la izquierda para no tapar el océano */}
      {mode === "recorrido" && (
        <div
          className={`pointer-events-none absolute rounded-2xl border border-white/10 bg-black/70 backdrop-blur-sm ${
            portrait ? "inset-x-3 bottom-4 p-3" : "bottom-6 left-6 max-w-[340px] p-4"
          }`}
          style={{ opacity: clamp((time - 1.2) / 0.8) }}
        >
          <p className={`font-display ${portrait ? "text-lg" : "text-2xl"}`}>{t("Tu inmersión", "Your dive")}</p>
          <p className="mt-1 text-sm text-white/75">
            {ZONES[to].name[lang]} · <span className="font-mono text-[#fde68a]">{fmtDepth(ZONES[to].depth)}</span>
          </p>
          {dots.length > 0 && (
            <>
              <p className="mt-2 text-sm">
                {t(`${doneCount} de ${dots.length} lecciones`, `${doneCount} of ${dots.length} lessons`)}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/70">
                <span className="flex items-center gap-1.5"><i className="block h-2.5 w-2.5 rounded-full bg-[#14b8a6]" /> {t("Hecha", "Done")}</span>
                <span className="flex items-center gap-1.5"><i className="block h-2.5 w-2.5 rounded-full bg-white" /> {t("Vas aquí", "You're here")}</span>
                <span className="flex items-center gap-1.5"><i className="block h-2.5 w-2.5 rounded-full border border-zinc-500 bg-zinc-800" /> {t("Por hacer", "To do")}</span>
                <span className="flex items-center gap-1.5"><i className="block h-2.5 w-2.5 rounded-full border border-[#ef4444] bg-[#1a0505]" /> {t("El Leviatán", "The Leviathan")}</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Transformación */}
      {morphOn && (
        <div className="absolute inset-0 grid place-items-center" style={{ background: `rgb(0 0 0 / ${clamp((time - tl.morph + 0.3) / 0.4) * 0.65})` }}>
          <div className="relative grid place-items-center">
            {/* Anillos de energía */}
            {[0, 1, 2].map((n) => {
              const p = clamp((time - flashAt - n * 0.15) / 0.9);
              return (
                <span
                  key={n}
                  className="absolute rounded-full border-2"
                  style={{
                    width: 120 + p * 380,
                    height: 120 + p * 380,
                    opacity: p > 0 ? 1 - p : 0,
                    borderColor: scary ? "#ef4444" : "#fde68a",
                  }}
                />
              );
            })}
            <div
              className="relative h-40 w-56 sm:h-52 sm:w-72"
              style={{
                transform: `translateX(${shake}px) scale(${time < flashAt ? 1 + charge * 0.15 : 0.6 + 0.4 * ease(reveal)})`,
                filter: time < flashAt ? `brightness(${1 + charge * 2.5}) drop-shadow(0 0 ${charge * 30}px ${scary ? "#ef4444" : "#fde68a"})` : `drop-shadow(0 0 ${20 * (1 - reveal) + 8}px ${scary ? "#ef4444" : "#fde68a"})`,
              }}
            >
              {time < flashAt ? <oldC.Svg className="h-full w-full" /> : <newC.Svg className="h-full w-full" />}
            </div>
          </div>
          {time >= flashAt && (
            <div className="absolute inset-x-0 bottom-[14%] px-6 text-center" style={{ opacity: reveal }}>
              <p className={`text-sm font-bold uppercase tracking-[0.2em] ${scary ? "text-[#fca5a5]" : "text-[#fde68a]"}`}>
                {mode === "final" ? t("Tu forma final", "Your final form") : t("¡Tu pez evolucionó!", "Your fish evolved!")}
              </p>
              <p className="mt-2 font-display text-3xl sm:text-4xl">
                {t("Ahora eres:", "You are now:")} {newC.name[lang]}
              </p>
              {mode === "zona" && (
                <p className="mt-2 text-white/70">
                  {ZONES[to].name[lang]} · {fmtDepth(ZONES[to].depth)}
                </p>
              )}
              {mariana && (
                <p className="mt-3 text-[#fca5a5]">
                  {t("Al final de esta zona te espera el Leviatán.", "At the end of this zone, the Leviathan is waiting.")}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Destello */}
      {flash > 0 && <div className="pointer-events-none absolute inset-0" style={{ background: scary ? `rgb(239 68 68 / ${flash})` : `rgb(255 255 255 / ${flash})` }} />}

      {/* Botones */}
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-sm font-semibold backdrop-blur hover:bg-white/20"
      >
        {done ? <X className="h-4 w-4" aria-hidden /> : null}
        {done ? t("Cerrar", "Close") : t("Saltar", "Skip")}
      </button>
      {canPan && (
        <p className="pointer-events-none absolute left-4 top-5 max-w-[55%] rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white/85">
          {t("Arrastra para explorar el océano", "Drag to explore the ocean")}
        </p>
      )}
      {done && mode !== "recorrido" && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center">
          <button type="button" onClick={onClose} className={`btn h-12 px-8 text-base ${scary ? "bg-[#dc2626] text-white hover:bg-[#b91c1c]" : "btn-primary"}`}>
            {t("Continuar", "Continue")}
          </button>
        </div>
      )}
    </div>
  );
}

/** El pez dentro del SVG (mirando hacia la derecha, hacia donde baja). */
function FishIcon({ creature }: { creature: Creature }) {
  const style: CSSProperties = { width: "100%", height: "100%" };
  return (
    <div style={style}>
      <creature.Svg className="h-full w-full" />
    </div>
  );
}
