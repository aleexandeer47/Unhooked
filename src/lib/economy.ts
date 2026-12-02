/*
 * Economía del juego: oro, tienda, cofres submarinos y racha de inmersión.
 * Compartido entre cliente y servidor (no importa nada del servidor ni de content.ts).
 * Todos los precios y premios se ajustan aquí.
 */

import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;

/** Cómo se gana oro. */
export const GOLD = {
  /** Lección terminada con MÁS de 4 aciertos (5 o más) */
  lessonMinCorrect: 5,
  lessonFirst: 10,
  lessonRepeat: 3,
  /** Repasos que pagan oro cada 24 h (para que repetir la misma lección no sea una mina) */
  repeatsPerDay: 10,
  /** Ronda del simulador con 70 o más de puntaje (solo las rondas que suman XP: 3 al día) */
  simulatorMinScore: 70,
  simulator: 15,
} as const;

export const lessonGold = (correct: number, firstTime: boolean) =>
  correct >= GOLD.lessonMinCorrect ? (firstTime ? GOLD.lessonFirst : GOLD.lessonRepeat) : 0;

export const simulatorGold = (score: number) => (score >= GOLD.simulatorMinScore ? GOLD.simulator : 0);

/* ------------------------------------------------------------------ */
/* Tienda                                                              */
/* ------------------------------------------------------------------ */

export type ShopEffect =
  | { kind: "life"; amount: number }
  | { kind: "refill" }
  | { kind: "infinite-lives"; days: number }
  | { kind: "pro"; days: number };

export interface ShopItem {
  id: string;
  gold: number;
  effect: ShopEffect;
  name: L;
  detail: L;
  /** El premio máximo de la tienda */
  top?: boolean;
}

export const SHOP: ShopItem[] = [
  {
    id: "vida",
    gold: 25,
    effect: { kind: "life", amount: 1 },
    name: { es: "1 vida", en: "1 life" },
    detail: { es: "Una vida más para seguir en la ruta ahora mismo.", en: "One more life to keep going on the path right now." },
  },
  {
    id: "vidas-llenas",
    gold: 80,
    effect: { kind: "refill" },
    name: { es: "Tanque lleno", en: "Full tank" },
    detail: { es: "Recarga tus 5 vidas de una vez.", en: "Refill all 5 lives at once." },
  },
  {
    id: "vidas-infinitas-1d",
    gold: 200,
    effect: { kind: "infinite-lives", days: 1 },
    name: { es: "Vidas infinitas por 1 día", en: "Unlimited lives for 1 day" },
    detail: { es: "24 horas sin perder vidas en la ruta.", en: "24 hours without losing lives on the path." },
  },
  {
    id: "pro-1d",
    gold: 300,
    effect: { kind: "pro", days: 1 },
    name: { es: "1 día de Pro", en: "1 day of Pro" },
    detail: { es: "Todas las funciones Pro por 24 horas.", en: "Every Pro feature for 24 hours." },
  },
  {
    id: "pro-3d",
    gold: 750,
    effect: { kind: "pro", days: 3 },
    name: { es: "3 días de Pro", en: "3 days of Pro" },
    detail: { es: "Todas las funciones Pro por 3 días.", en: "Every Pro feature for 3 days." },
  },
  {
    id: "pro-90d",
    gold: 5000,
    effect: { kind: "pro", days: 90 },
    name: { es: "3 meses de Pro", en: "3 months of Pro" },
    detail: { es: "El tesoro mayor: Pro gratis por 90 días.", en: "The greatest treasure: free Pro for 90 days." },
    top: true,
  },
];

export const SHOP_BY_ID = new Map(SHOP.map((x) => [x.id, x]));

/* ------------------------------------------------------------------ */
/* Paquetes de oro (con dinero)                                        */
/* ------------------------------------------------------------------ */

export interface GoldPack {
  id: `oro-${number}`;
  gold: number;
  /** USD, nunca más de 15 */
  price: number;
  tag?: L;
}

/*
 * Ningún paquete rinde más de ~670 de oro por dólar: así los 3 meses de Pro en oro (5,000)
 * siempre cuestan más que pagar 3 meses de Pro directo (3 × $1.99). La tienda no compite con Pro.
 */
export const GOLD_PACKS: GoldPack[] = [
  { id: "oro-400", gold: 400, price: 0.99 },
  { id: "oro-1200", gold: 1200, price: 2.49 },
  { id: "oro-2800", gold: 2800, price: 4.99, tag: { es: "El más elegido", en: "Most popular" } },
  { id: "oro-6000", gold: 6000, price: 9.99 },
  { id: "oro-10000", gold: 10000, price: 14.99, tag: { es: "Mejor valor", en: "Best value" } },
];

export const isGoldPackId = (v: unknown): v is GoldPack["id"] => typeof v === "string" && GOLD_PACKS.some((p) => p.id === v);
export const goldPack = (id: string) => GOLD_PACKS.find((p) => p.id === id);

/* ------------------------------------------------------------------ */
/* Cofres submarinos: uno al final de cada zona de la ruta             */
/* ------------------------------------------------------------------ */

export const chestId = (unitId: string) => `cofre-${unitId}`;

/** Premio fijo de cada cofre (no al azar: abrirlo dos veces no cambia nada). Las zonas finales pagan doble. */
export function chestReward(unitId: string, big = false) {
  let h = 0;
  for (const c of unitId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const xp = 30 + (h % 5) * 10;
  const gold = 25 + ((h >>> 3) % 4) * 10;
  return big ? { xp: xp * 2, gold: gold * 2 } : { xp, gold };
}

/* ------------------------------------------------------------------ */
/* Racha de inmersión: días seguidos con al menos una lección          */
/* ------------------------------------------------------------------ */

export interface PathStreak {
  lastDay: string;
  count: number;
  best: number;
  /** Últimos días con actividad (para pintar la semana) */
  days: string[];
}

/** Suma el día de hoy a la racha. `extended`: es el primer avance de hoy (toca celebrar). */
export function bumpStreak(s: PathStreak | null | undefined, today: string, yesterday: string): { streak: PathStreak; extended: boolean } {
  if (s?.lastDay === today) return { streak: s, extended: false };
  const count = s?.lastDay === yesterday ? s.count + 1 : 1;
  const days = [...(s?.days ?? []).filter((d) => d !== today), today].slice(-14);
  return { streak: { lastDay: today, count, best: Math.max(count, s?.best ?? 0), days }, extended: true };
}

/** Racha vigente: si ayer ni hoy hubo lección, ya se perdió. */
export const currentPathStreak = (s: PathStreak | null | undefined, today: string, yesterday: string) =>
  s && (s.lastDay === today || s.lastDay === yesterday) ? s.count : 0;
