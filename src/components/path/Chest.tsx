"use client";

import { Lock, X, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { openChest, type ChestResult } from "@/app/actions/shop";
import { Coin } from "@/components/economy/Gold";
import type { Lang } from "@/lib/i18n";
import { sfx } from "@/lib/sfx";

/*
 * Cofre submarino al final de cada zona. Cerrado hasta terminar la zona; luego brilla y se abre una vez.
 */

export function ChestArt({
  open = false,
  className = "h-14 w-16",
  dim = false,
}: {
  open?: boolean;
  className?: string;
  dim?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 56"
      className={`${className} ${dim ? "opacity-60 grayscale" : ""}`}
      aria-hidden
    >
      {/* Brillo dentro (solo abierto) */}
      {open && (
        <ellipse cx="32" cy="26" rx="20" ry="7" fill="#fde047" opacity="0.9" />
      )}
      {/* Base */}
      <rect x="6" y="24" width="52" height="28" rx="3" fill="#92400e" />
      <rect x="6" y="24" width="52" height="5" fill="#78350f" />
      <path d="M6 36 h52" stroke="#78350f" strokeWidth="1.5" />
      <rect x="10" y="24" width="5" height="28" fill="#fbbf24" />
      <rect x="49" y="24" width="5" height="28" fill="#fbbf24" />
      <rect x="27" y="28" width="10" height="11" rx="1.5" fill="#fbbf24" />
      <circle cx="32" cy="33" r="1.8" fill="#78350f" />
      {/* Monedas asomando (abierto) */}
      {open && (
        <g>
          <circle cx="22" cy="24" r="4" fill="#fbbf24" stroke="#d97706" />
          <circle cx="31" cy="22" r="4.4" fill="#fcd34d" stroke="#d97706" />
          <circle cx="41" cy="24" r="4" fill="#fbbf24" stroke="#d97706" />
        </g>
      )}
      {/* Tapa (gira desde la bisagra de atrás) */}
      <g className={open ? "chest-lid-open" : undefined}>
        <path d="M6 24 V 16 C 6 6, 58 6, 58 16 V 24 Z" fill="#b45309" />
        <path
          d="M6 17 C 6 8, 58 8, 58 17"
          stroke="#78350f"
          strokeWidth="1.5"
          fill="none"
        />
        <rect x="10" y="9" width="5" height="15" fill="#fbbf24" />
        <rect x="49" y="9" width="5" height="15" fill="#fbbf24" />
      </g>
      {/* Algas y percebes */}
      <path d="M2 52 q 3 -8 0 -14 q 4 6 2 14" fill="#14b8a6" opacity="0.8" />
      <circle cx="55" cy="48" r="1.6" fill="#e2e8f0" opacity="0.7" />
      <circle cx="58" cy="45" r="1.1" fill="#e2e8f0" opacity="0.7" />
    </svg>
  );
}

// Monedas que saltan: [x, y, retraso]
const COINS: [number, number, number][] = [
  [-90, -110, 0],
  [-50, -150, 0.05],
  [-10, -170, 0.1],
  [35, -155, 0.02],
  [80, -120, 0.08],
  [-110, -60, 0.14],
  [105, -70, 0.12],
  [-65, -190, 0.18],
  [60, -195, 0.16],
  [0, -130, 0.22],
];

type State = "locked" | "ready" | "open";

export function ChestNode({
  unitId,
  state,
  reward,
  lang,
  loggedIn,
}: {
  unitId: string;
  state: State;
  reward: { xp: number; gold: number };
  lang: Lang;
  loggedIn: boolean;
}) {
  const t = (es: string, en: string) => (lang === "en" ? en : es);
  const router = useRouter();
  const [stage, setStage] = useState<"closed" | "shaking" | "opened" | "error">(
    "closed",
  );
  const [show, setShow] = useState(false);
  const [res, setRes] = useState<ChestResult | null>(null);
  const opened = state === "open";

  const start = async () => {
    setShow(true);
    setStage("shaking");
    const [r] = await Promise.all([
      openChest(unitId),
      new Promise((ok) => setTimeout(ok, 1100)),
    ]);
    setRes(r);
    if (r.ok) {
      sfx.complete();
      setStage("opened");
    } else setStage("error");
  };

  const close = () => {
    setShow(false);
    if (res?.ok) router.refresh();
  };

  const label =
    state === "locked"
      ? t(
          "Cofre submarino: termina la zona para abrirlo",
          "Undersea chest: finish the zone to open it",
        )
      : opened
        ? t("Cofre abierto", "Chest opened")
        : t("¡Cofre listo! Tócalo para abrirlo", "Chest ready! Tap to open it");

  return (
    <>
      <button
        type="button"
        onClick={state === "ready" && loggedIn ? start : undefined}
        disabled={state !== "ready" || !loggedIn}
        title={label}
        aria-label={label}
        className={`group relative grid place-items-center rounded-2xl p-1.5 transition-transform ${
          state === "ready"
            ? "cursor-pointer hover:scale-110"
            : "cursor-default"
        }`}
      >
        {state === "ready" && (
          <span
            className="dive-sonar absolute inset-0 rounded-2xl border-2 border-[#fde047]"
            aria-hidden
          />
        )}
        <span
          className={
            state === "ready"
              ? "chest-idle drop-shadow-[0_0_14px_rgba(253,224,71,0.65)]"
              : ""
          }
        >
          <ChestArt open={opened} dim={state === "locked"} />
        </span>
        {state === "locked" && (
          <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[#020617] text-white/70 ring-1 ring-white/20">
            <Lock className="h-3.5 w-3.5" aria-hidden />
          </span>
        )}
      </button>

      {show &&
        createPortal(
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-[#020617]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={t("Cofre submarino", "Undersea chest")}
          >
            <div className="pop-in relative w-full max-w-sm overflow-hidden rounded-3xl bg-[linear-gradient(170deg,#0c4a6e,#020617)] px-6 pb-7 pt-10 text-center text-white">
              {stage !== "shaking" && (
                <button
                  type="button"
                  onClick={close}
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-white/70 hover:bg-white/10"
                  aria-label={t("Cerrar", "Close")}
                >
                  <X className="h-5 w-5" />
                </button>
              )}
              <div className="relative mx-auto grid h-44 place-items-center">
                {stage === "opened" && (
                  <>
                    <span
                      className="chest-rays pointer-events-none absolute h-64 w-64 rounded-full"
                      style={{
                        background:
                          "repeating-conic-gradient(from 0deg, rgb(253 224 71 / 0.28) 0deg 10deg, transparent 10deg 30deg)",
                      }}
                      aria-hidden
                    />
                    {COINS.map(([x, y, d], n) => (
                      <span
                        key={n}
                        className="coin-burst absolute"
                        style={
                          {
                            "--x": `${x}px`,
                            "--y": `${y}px`,
                            "--d": `${d}s`,
                          } as CSSProperties
                        }
                        aria-hidden
                      >
                        <Coin className="h-7 w-7" />
                      </span>
                    ))}
                  </>
                )}
                <span className={stage === "shaking" ? "chest-shake" : ""}>
                  <ChestArt
                    open={stage === "opened"}
                    className="relative h-32 w-36"
                  />
                </span>
              </div>

              {stage === "shaking" && (
                <p className="mt-4 font-display text-xl">
                  {t("Abriendo…", "Opening…")}
                </p>
              )}
              {stage === "opened" && res?.ok && (
                <>
                  <p className="mt-4 font-display text-2xl">
                    {t("¡Tesoro encontrado!", "Treasure found!")}
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div
                      className="gold-gain rounded-2xl bg-white/10 p-3"
                      style={{ "--d": "0.3s" } as CSSProperties}
                    >
                      <p className="flex items-center justify-center gap-1.5 font-display text-3xl tabular-nums text-[#fde047]">
                        <Coin className="h-7 w-7" /> +{res.gold}
                      </p>
                      <p className="text-xs text-white/70">
                        {t("de oro", "gold")}
                      </p>
                    </div>
                    <div
                      className="gold-gain rounded-2xl bg-white/10 p-3"
                      style={{ "--d": "0.5s" } as CSSProperties}
                    >
                      <p className="flex items-center justify-center gap-1.5 font-display text-3xl tabular-nums text-[#5eead4]">
                        <Zap className="h-6 w-6" aria-hidden /> +{res.xp}
                      </p>
                      <p className="text-xs text-white/70">
                        {t("XP extra", "bonus XP")}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-white/70">
                    {t(
                      `Ahora tienes ${res.balance.toLocaleString("en-US")} de oro para la tienda.`,
                      `You now have ${res.balance.toLocaleString("en-US")} gold for the shop.`,
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="btn btn-primary mt-6 h-12 w-full"
                  >
                    {t("¡Genial!", "Awesome!")}
                  </button>
                </>
              )}
              {stage === "error" && res && !res.ok && (
                <>
                  <p className="mt-4 text-white/85">{res.error}</p>
                  <button
                    type="button"
                    onClick={close}
                    className="btn btn-ghost mt-6 h-12 w-full"
                  >
                    {t("Cerrar", "Close")}
                  </button>
                </>
              )}
            </div>
          </div>,
          // Fuera del mapa: sus transformaciones encierran a los elementos "fixed"
          document.body,
        )}
      {/* Para que el mapa no cambie: el premio a la vista antes de abrir */}
      <span className="sr-only">
        {t(
          `Premio: ${reward.gold} de oro y ${reward.xp} XP`,
          `Reward: ${reward.gold} gold and ${reward.xp} XP`,
        )}
      </span>
    </>
  );
}
