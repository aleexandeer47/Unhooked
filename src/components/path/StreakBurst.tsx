"use client";

import type { CSSProperties } from "react";
import { lastDays } from "@/lib/dayKey";
import type { Lang } from "@/lib/i18n";

/*
 * Racha de inmersión: el farol del rape (el pez del señuelo, como el phishing) se enciende
 * más con cada día seguido. Debajo, una perla por cada día de la semana con lección.
 */

const WEEK = { es: ["D", "L", "M", "M", "J", "V", "S"], en: ["S", "M", "T", "W", "T", "F", "S"] };

const BUBBLES: [number, number, number][] = [
  [-46, 0, 8],
  [-28, 0.6, 6],
  [-10, 1.3, 10],
  [14, 0.3, 7],
  [32, 1.0, 9],
  [48, 1.7, 6],
];

export function StreakBurst({ count, best, days, lang }: { count: number; best: number; days: string[]; lang: Lang }) {
  const week = lastDays(7);
  const active = new Set(days);
  const today = week[week.length - 1];
  // Más días, más luz (tope a los 30)
  const glow = Math.min(1, 0.45 + count / 30);
  const t = (es: string, en: string) => (lang === "en" ? en : es);

  return (
    <div className="relative mx-auto mt-2 w-full max-w-sm overflow-hidden rounded-3xl bg-[linear-gradient(170deg,#0c4a6e,#020617)] px-6 pb-6 pt-8 text-white">
      {/* Burbujas */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center" aria-hidden>
        {BUBBLES.map(([dx, d, s], n) => (
          <span
            key={n}
            className="streak-bubble absolute bottom-10 rounded-full border border-white/40 bg-white/10"
            style={{ width: s, height: s, left: `calc(50% + ${dx}px)`, "--d": `${d}s`, "--dx": `${dx / 3}px` } as CSSProperties}
          />
        ))}
      </div>

      {/* El farol con la cifra */}
      <div className="relative mx-auto grid h-28 w-28 place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden>
          {/* La "caña" del señuelo */}
          <path d="M8 118 Q 10 40 60 22" stroke="#94a3b8" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
        </svg>
        <span
          className="streak-lantern relative grid h-24 w-24 place-items-center rounded-full"
          style={{ background: `radial-gradient(circle at 40% 35%, #fef9c3, #fde047 45%, rgb(234 179 8 / ${glow}) 70%, transparent 72%)` }}
        >
          <span className="streak-count font-display text-5xl font-semibold tabular-nums text-[#422006]">{count}</span>
        </span>
      </div>

      <p className="mt-4 text-center font-display text-2xl">
        {count === 1 ? t("¡Encendiste tu farol!", "You lit your lantern!") : t(`¡${count} días seguidos!`, `${count} days in a row!`)}
      </p>
      <p className="mt-1 text-center text-sm text-white/75">
        {count === 1
          ? t("Haz una lección mañana para que tu racha crezca.", "Do a lesson tomorrow so your streak grows.")
          : t("Tu farol brilla más cada día. Vuelve mañana para que no se apague.", "Your lantern shines brighter every day. Come back tomorrow so it doesn't go out.")}
      </p>

      {/* Semana */}
      <ol className="mt-5 flex justify-center gap-2.5" aria-label={t("Tus días con lección esta semana", "Your lesson days this week")}>
        {week.map((d, i) => {
          const on = active.has(d);
          const isToday = d === today;
          const wd = new Date(`${d}T12:00:00`).getDay();
          return (
            <li key={d} className="flex flex-col items-center gap-1.5">
              <span
                className={`${isToday ? "streak-pearl-today" : "streak-pearl"} grid h-7 w-7 place-items-center rounded-full ${
                  on ? "bg-[radial-gradient(circle_at_35%_30%,#fff,#fde68a_45%,#f59e0b)]" : "border border-white/25 bg-white/5"
                }`}
                style={{ "--i": i } as CSSProperties}
                aria-label={on ? t("con lección", "lesson done") : t("sin lección", "no lesson")}
              />
              <span className={`text-[11px] font-semibold ${isToday ? "text-[#fde047]" : "text-white/60"}`}>{WEEK[lang][wd]}</span>
            </li>
          );
        })}
      </ol>
      {best > count && <p className="mt-4 text-center text-xs text-white/60">{t(`Tu mejor racha: ${best} días`, `Your best streak: ${best} days`)}</p>}
    </div>
  );
}
