import type { Lang } from "@/lib/i18n";

/*
 * Guías del arrecife: cada personaje representa un concepto del phishing y aparece en los
 * ejercicios de ese tipo con un consejo corto. Dibujos propios en SVG, mismo estilo que Creatures.
 *
 *  Remi, el cangrejo ermitaño  → quién te escribe (remitentes)
 *  Dom, el pulpo               → enlaces y dominios (ocho brazos, uno para cada parte del enlace)
 *  Medu, la medusa             → señales de presión (pica cuando hay prisa o miedo)
 *  Tora, la tortuga            → qué hacer, paso a paso y sin prisa
 *  Perla, la ostra             → lo que hay que saber (guarda la respuesta como una perla)
 *  Nuri, la nutria             → la tienda (guarda sus tesoros)
 */

type Svg = (p: { className?: string }) => React.ReactElement;

const Remi: Svg = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    {/* Caracola */}
    <path d="M30 40 C 30 18, 56 16, 56 36 C 56 46, 44 50, 36 46 Z" fill="#f5d0a9" />
    <path d="M36 44 C 36 28, 52 26, 52 37 C 52 43, 45 45, 41 42 C 41 35, 47 34, 47 38" stroke="#c2410c" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* Cuerpo y patas */}
    <ellipse cx="26" cy="44" rx="14" ry="9" fill="#ef4444" />
    <path d="M16 50 l-5 6 M21 52 l-3 7 M31 52 l3 7" stroke="#b91c1c" strokeWidth="2.4" strokeLinecap="round" />
    {/* Tenaza con el sobre */}
    <path d="M14 40 C 6 38, 4 30, 10 27" stroke="#ef4444" strokeWidth="4" fill="none" strokeLinecap="round" />
    <rect x="3" y="15" width="16" height="11" rx="1.5" fill="#fff" stroke="#94a3b8" strokeWidth="1" />
    <path d="M3.6 16 L11 22 L18.4 16" stroke="#94a3b8" strokeWidth="1.2" fill="none" />
    {/* Ojos en tallos */}
    <path d="M22 37 V 28 M30 37 V 28" stroke="#b91c1c" strokeWidth="2" />
    <circle cx="22" cy="27" r="4" fill="#fff" />
    <circle cx="30" cy="27" r="4" fill="#fff" />
    <circle cx="23" cy="27.5" r="2" fill="#0a0f1c" />
    <circle cx="31" cy="27.5" r="2" fill="#0a0f1c" />
    <path d="M22 47 q 4 3 8 0" stroke="#7f1d1d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </svg>
);

const Dom: Svg = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    {/* Brazos */}
    {[10, 17, 24, 31, 38, 45, 52].map((x, i) => (
      <path key={x} d={`M${x + 1} 40 q ${i % 2 ? 4 : -4} 10 ${i % 2 ? -2 : 3} 18`} stroke="#8b5cf6" strokeWidth="5" fill="none" strokeLinecap="round" />
    ))}
    <ellipse cx="32" cy="28" rx="20" ry="18" fill="#a78bfa" />
    <ellipse cx="26" cy="18" rx="6" ry="3.5" fill="#c4b5fd" opacity="0.7" />
    <circle cx="25" cy="30" r="4.5" fill="#fff" />
    <circle cx="25.8" cy="30.5" r="2.2" fill="#0a0f1c" />
    {/* Lupa en el otro ojo */}
    <circle cx="40" cy="30" r="7" fill="#e0f2fe" fillOpacity="0.55" stroke="#0f172a" strokeWidth="2" />
    <circle cx="40.6" cy="30.6" r="2.6" fill="#0a0f1c" />
    <path d="M45 35 L52 42" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
    <path d="M27 38 q 5 3 10 0" stroke="#5b21b6" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </svg>
);

const Medu: Svg = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    {/* Tentáculos */}
    {[18, 25, 32, 39, 46].map((x, i) => (
      <path key={x} d={`M${x} 34 q ${i % 2 ? 5 : -5} 8 0 14 q ${i % 2 ? -5 : 5} 6 0 12`} stroke="#f9a8d4" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    ))}
    <path d="M10 34 C 10 10, 54 10, 54 34 C 48 37, 42 33, 37 36 C 32 33, 27 37, 22 34 C 17 37, 13 33, 10 34 Z" fill="#f472b6" />
    <path d="M16 26 C 18 16, 30 12, 38 14" stroke="#fce7f3" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
    <circle cx="26" cy="26" r="3" fill="#0a0f1c" />
    <circle cx="38" cy="26" r="3" fill="#0a0f1c" />
    <path d="M28 31 q 4 -2 8 0" stroke="#831843" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* Destellos de alerta */}
    <path d="M6 12 l3 4 M58 12 l-3 4 M32 2 v5" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const Tora: Svg = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    <path d="M10 46 l-5 6 M22 48 l-3 7 M42 48 l3 7 M52 45 l5 6" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
    <path d="M8 44 C 8 22, 52 20, 54 44 Z" fill="#15803d" />
    <path d="M18 42 l6 -12 l10 0 l6 12 M24 30 l-4 -6 M34 30 l4 -6" stroke="#86efac" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
    {/* Cabeza */}
    <circle cx="56" cy="34" r="7" fill="#4ade80" />
    <circle cx="58" cy="32" r="1.8" fill="#0a0f1c" />
    <path d="M56 37.5 q 2 1.4 4 0" stroke="#14532d" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    {/* Lista de pasos en el caparazón */}
    <rect x="20" y="6" width="20" height="22" rx="2" fill="#fff" stroke="#94a3b8" />
    <path d="M24 12 l2 2 l3 -4 M24 18 l2 2 l3 -4" stroke="#16a34a" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M31 12.5 h6 M31 18.5 h6 M24 24 h13" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const Perla: Svg = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    {/* Concha de abajo y perla */}
    <path d="M6 38 C 10 56, 54 56, 58 38 Z" fill="#7dd3fc" />
    <path d="M14 42 q 18 10 36 0" stroke="#38bdf8" strokeWidth="1.6" fill="none" />
    <circle cx="32" cy="40" r="7" fill="#f8fafc" />
    <circle cx="29.5" cy="37.5" r="2" fill="#fff" />
    {/* Concha de arriba, abierta */}
    <path d="M6 36 C 8 10, 56 10, 58 36 Z" fill="#bae6fd" />
    {[16, 24, 32, 40, 48].map((x) => (
      <path key={x} d={`M32 33 L${x} 14`} stroke="#7dd3fc" strokeWidth="1.4" />
    ))}
    {/* Lentes y cara */}
    <circle cx="25" cy="26" r="5" fill="#fff" stroke="#0f172a" strokeWidth="1.6" />
    <circle cx="39" cy="26" r="5" fill="#fff" stroke="#0f172a" strokeWidth="1.6" />
    <path d="M30 26 h4" stroke="#0f172a" strokeWidth="1.6" />
    <circle cx="25.6" cy="26.4" r="2" fill="#0a0f1c" />
    <circle cx="39.6" cy="26.4" r="2" fill="#0a0f1c" />
    <path d="M28 32 q 4 2.4 8 0" stroke="#0369a1" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </svg>
);

const Nuri: Svg = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden>
    {/* Cuerpo flotando panza arriba, con su moneda */}
    <ellipse cx="32" cy="44" rx="22" ry="12" fill="#92400e" />
    <ellipse cx="32" cy="42" rx="15" ry="8" fill="#d6a26b" />
    <circle cx="32" cy="22" r="14" fill="#a16207" />
    <circle cx="21" cy="11" r="4" fill="#a16207" />
    <circle cx="43" cy="11" r="4" fill="#a16207" />
    <ellipse cx="32" cy="27" rx="9" ry="6.5" fill="#f5deb3" />
    <circle cx="27" cy="20" r="2.4" fill="#0a0f1c" />
    <circle cx="37" cy="20" r="2.4" fill="#0a0f1c" />
    <ellipse cx="32" cy="25" rx="2.6" ry="1.8" fill="#3f2a14" />
    <path d="M29 28.5 q 3 2.2 6 0" stroke="#3f2a14" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    <path d="M22 26 h-7 M22 28 l-6 2 M42 26 h7 M42 28 l6 2" stroke="#3f2a14" strokeWidth="0.9" strokeLinecap="round" />
    {/* Patitas sosteniendo un doblón */}
    <circle cx="32" cy="42" r="7" fill="#d97706" />
    <circle cx="32" cy="42" r="5.6" fill="#fbbf24" />
    <path d="M32 38.5v6.6M30.6 40h2.8" stroke="#92400e" strokeWidth="1.3" strokeLinecap="round" />
    <ellipse cx="24" cy="41" rx="3.4" ry="2.6" fill="#a16207" />
    <ellipse cx="40" cy="41" rx="3.4" ry="2.6" fill="#a16207" />
  </svg>
);

export type MentorId = "remi" | "dom" | "medu" | "tora" | "perla" | "nuri";

export const MENTORS: Record<MentorId, { Svg: Svg; name: Record<Lang, string>; role: Record<Lang, string> }> = {
  remi: { Svg: Remi, name: { es: "Remi", en: "Remi" }, role: { es: "el cangrejo de los remitentes", en: "the sender crab" } },
  dom: { Svg: Dom, name: { es: "Dom", en: "Dom" }, role: { es: "el pulpo de los enlaces", en: "the link octopus" } },
  medu: { Svg: Medu, name: { es: "Medu", en: "Medu" }, role: { es: "la medusa de las señales", en: "the warning-sign jellyfish" } },
  tora: { Svg: Tora, name: { es: "Tora", en: "Tora" }, role: { es: "la tortuga paso a paso", en: "the step-by-step turtle" } },
  perla: { Svg: Perla, name: { es: "Perla", en: "Perla" }, role: { es: "la ostra sabia", en: "the wise oyster" } },
  nuri: { Svg: Nuri, name: { es: "Nuri", en: "Nuri" }, role: { es: "la nutria del tesoro", en: "the treasure otter" } },
};

type Kind = "veredicto" | "enlace" | "opcion" | "senales" | "ordenar";

export const MENTOR_FOR: Record<Kind, MentorId> = { veredicto: "remi", enlace: "dom", senales: "medu", ordenar: "tora", opcion: "perla" };

/** Consejo antes de responder: explica CÓMO mirar, sin decir la respuesta. */
const TIPS: Record<Kind, Record<Lang, string>> = {
  veredicto: {
    es: "Primero mira quién lo manda: lo que va después de la @ (o el número). Luego fíjate qué te pide.",
    en: "First check who sent it: what comes after the @ (or the number). Then look at what it asks for.",
  },
  enlace: {
    es: "Mira lo que va justo antes de la primera barra «/». Esa parte es la dueña de la página; lo demás puede ser disfraz.",
    en: "Look right before the first slash «/». That part owns the page; everything else can be a disguise.",
  },
  senales: {
    es: "Toca lo que te apura, te asusta, te pide claves o dinero, o no te llama por tu nombre.",
    en: "Tap anything that rushes you, scares you, asks for passwords or money, or doesn't use your name.",
  },
  ordenar: {
    es: "Piensa qué harías primero para estar a salvo, y qué puede esperar para el final.",
    en: "Think about what you'd do first to stay safe, and what can wait until the end.",
  },
  opcion: {
    es: "Lee todas las opciones antes de tocar una. Sin prisa: aquí nadie te apura.",
    en: "Read every option before tapping one. No rush: nobody is pressuring you here.",
  },
};

export function MentorAvatar({ id, className = "h-12 w-12", bob = false }: { id: MentorId; className?: string; bob?: boolean }) {
  const M = MENTORS[id].Svg;
  return (
    <span className={`inline-block shrink-0 ${bob ? "mentor-bob" : ""}`}>
      <M className={className} />
    </span>
  );
}

/** Personaje con un consejo en un globo de diálogo. */
export function MentorTip({ kind, lang, className = "" }: { kind: Kind; lang: Lang; className?: string }) {
  const id = MENTOR_FOR[kind];
  return <MentorSays id={id} lang={lang} text={TIPS[kind][lang]} className={className} />;
}

export function MentorSays({ id, lang, text, className = "" }: { id: MentorId; lang: Lang; text: string; className?: string }) {
  const m = MENTORS[id];
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <MentorAvatar id={id} className="h-14 w-14" bob />
      <div className="relative flex-1 rounded-2xl rounded-bl-sm border border-desk-line bg-desk-2 px-4 py-2.5 text-[14px] leading-snug">
        <p className="text-xs font-semibold text-brand">
          {m.name[lang]} <span className="font-normal text-fog">· {m.role[lang]}</span>
        </p>
        <p className="mt-0.5 text-chalk">{text}</p>
      </div>
    </div>
  );
}
