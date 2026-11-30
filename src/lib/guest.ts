// Lo que una persona hace SIN cuenta se guarda en su navegador y, al registrarse, pasa a su cuenta.
// Aquí solo hay tipos y funciones puras (también van al navegador: por eso no se importa path/content.ts,
// que trae las respuestas). El servidor nunca usa el XP que mande el navegador: vuelve a calificar todo
// (src/lib/server/guest.ts) y lo acepta una sola vez por cuenta.

import type { CallEnd, CallVerdict } from "./calls";
import type { Lang } from "./i18n";
import type { ExerciseChoice } from "./path/content";

/** Lecciones abiertas sin cuenta: las primeras de la ruta (se comprueba en guest.test.ts). */
export const GUEST_LESSONS = ["u1l1", "u1l2", "u1l3"];
export const isGuestLesson = (id: string) => GUEST_LESSONS.includes(id);

/** Igual que XP en path/content.ts (se comprueba en guest.test.ts). */
export const GUEST_XP = { correct: 10, lessonBonus: 20 } as const;
/** Igual que DAILY_XP en daily.ts (se comprueba en guest.test.ts). */
export const GUEST_DAILY_XP = { correct: 15, wrong: 5 } as const;
export const lessonXp = (correct: number) => correct * GUEST_XP.correct + GUEST_XP.lessonBonus;

export interface GuestRun {
  mode: "clasico";
  answers: { scenarioId: string; marked: string[]; verdict: "phishing" | "legit" | null; timeMs?: number }[];
}

export interface GuestData {
  v: 1;
  /** Última actividad (ms): a los 30 días se descarta */
  at: number;
  lessons: Record<string, { answers: Record<string, ExerciseChoice>; xp: number }>;
  /** La mejor ronda del simulador; las respuestas dependen del idioma en que se jugó */
  run?: { input: GuestRun; lang: Lang; xp: number };
  daily?: { day: string; choice: "phishing" | "legit"; xp: number };
  call?: { day: string; id: string; outcome: CallEnd; verdict: CallVerdict | null; xp: number };
}

export const GUEST_KEY = "ciberlearn-guest";
const MAX_AGE = 30 * 864e5;

export const emptyGuest = (): GuestData => ({ v: 1, at: 0, lessons: {} });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const xpOf = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(150, Math.max(0, Math.round(v))) : 0);

function isChoice(v: unknown): v is ExerciseChoice {
  if (typeof v === "string") return v.length <= 20;
  if (typeof v === "number") return Number.isInteger(v);
  return Array.isArray(v) && v.length <= 12 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= 20);
}

/** Lee y limpia los datos (del navegador o de un formulario). Lo que no tenga la forma esperada se ignora. */
export function parseGuest(raw: unknown, now = Date.now()): GuestData | null {
  let o: unknown = raw;
  if (typeof raw === "string") {
    if (!raw || raw.length > 40_000) return null;
    try {
      o = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!isObj(o) || o.v !== 1 || typeof o.at !== "number" || now - o.at > MAX_AGE) return null;
  const out: GuestData = { v: 1, at: o.at, lessons: {} };

  if (isObj(o.lessons))
    for (const id of GUEST_LESSONS) {
      const l = o.lessons[id];
      if (!isObj(l) || !isObj(l.answers)) continue;
      const answers = Object.entries(l.answers).filter((e): e is [string, ExerciseChoice] => isChoice(e[1]));
      if (answers.length && answers.length <= 20) out.lessons[id] = { answers: Object.fromEntries(answers), xp: xpOf(l.xp) };
    }
  // Las respuestas de la ronda las valida y califica saveRunFor en el servidor
  if (isObj(o.run) && isObj(o.run.input) && o.run.input.mode === "clasico" && Array.isArray(o.run.input.answers) && (o.run.lang === "es" || o.run.lang === "en"))
    out.run = { input: o.run.input as unknown as GuestRun, lang: o.run.lang, xp: xpOf(o.run.xp) };
  const d = o.daily;
  if (isObj(d) && typeof d.day === "string" && (d.choice === "phishing" || d.choice === "legit")) out.daily = { day: d.day, choice: d.choice, xp: xpOf(d.xp) };
  const c = o.call;
  if (
    isObj(c) &&
    typeof c.day === "string" &&
    typeof c.id === "string" &&
    (c.outcome === "fell" || c.outcome === "safe" || c.outcome === "ok" || c.outcome === "declined") &&
    (c.verdict === null || c.verdict === "estafa" || c.verdict === "real")
  )
    out.call = { day: c.day, id: c.id, outcome: c.outcome, verdict: c.verdict, xp: xpOf(c.xp) };
  return out;
}

/** XP sin guardar. La estafa y la llamada del día solo cuentan el mismo día. */
export function guestXp(g: GuestData | null, today: string): number {
  if (!g) return 0;
  return (
    Object.values(g.lessons).reduce((a, l) => a + l.xp, 0) +
    (g.run?.xp ?? 0) +
    (g.daily?.day === today ? g.daily.xp : 0) +
    (g.call?.day === today ? g.call.xp : 0)
  );
}
