"use client";

import { ArrowRight, Check, Lightbulb, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { answerDaily, type DailyResult } from "@/app/actions/daily";
import { updateGuest } from "@/components/guest/store";
import { useT } from "@/components/i18n/LangProvider";
import { MessageCard } from "@/components/MessageCard";
import { ShareButtons } from "@/components/share/ShareButtons";
import type { PublicDailyCase } from "@/lib/daily";
import { dayKey } from "@/lib/dayKey";
import { GUEST_DAILY_XP } from "@/lib/guest";
import { sfx } from "@/lib/sfx";

type Done = Extract<DailyResult, { ok: true }>;

/**
 * La estafa del día en la portada: un toque y ya sabes si acertaste. Es la misma respuesta de /diaria
 * (con sesión cuenta para la racha; sin sesión queda guardada para pasarla a la cuenta).
 */
export function QuickPlay({ kase, loggedIn, day }: { kase: PublicDailyCase; loggedIn: boolean; day: string }) {
  const t = useT();
  const [done, setDone] = useState<Done | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function pick(choice: "phishing" | "legit") {
    if (busy || done) return;
    setBusy(true);
    const r = await answerDaily(choice).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError(true);
    if (r.correct) sfx.correct();
    else sfx.wrong();
    if (!loggedIn) {
      const today = dayKey();
      updateGuest((g) => {
        if (g.daily?.day !== today) g.daily = { day: today, choice, xp: r.correct ? GUEST_DAILY_XP.correct : GUEST_DAILY_XP.wrong };
      });
    }
    setDone(r);
  }

  return (
    <div className="mx-auto mt-8 max-w-[560px] text-left">
      <MessageCard channel={kase.channel} from={kase.from} text={kase.text} />

      {!done ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(["phishing", "legit"] as const).map((c) => (
              <button
                key={c}
                type="button"
                disabled={busy}
                onClick={() => pick(c)}
                className={`btn h-14 text-base disabled:opacity-60 ${c === "phishing" ? "btn-primary" : "btn-ghost"}`}
              >
                {c === "phishing" ? t("Es estafa", "It's a scam") : t("Es real", "It's real")}
              </button>
            ))}
          </div>
          {error && (
            <p role="alert" className="mt-3 text-center text-sm text-bad-text">
              {t("No pudimos revisar tu respuesta. Intenta de nuevo.", "We couldn't check your answer. Try again.")}
            </p>
          )}
        </>
      ) : (
        <div aria-live="polite" className={`pop-in mt-4 rounded-3xl p-5 text-ink ${done.correct ? "bg-ok-soft" : "bg-bad-soft"}`}>
          <p className={`flex items-center gap-2 text-lg font-semibold ${done.correct ? "text-ok" : "text-[#b91c1c]"}`}>
            {done.correct ? <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden /> : <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />}
            {done.correct ? t("¡Bien visto!", "Well spotted!") : t("Esta vez te engañaron", "This one fooled you")} ·{" "}
            {done.answer === "phishing" ? t("era estafa", "it was a scam") : t("era real", "it was real")}
          </p>
          <p className="mt-2 leading-relaxed">{done.explain}</p>
          <p className="mt-3 flex gap-2 rounded-2xl bg-white/60 p-3 text-sm">
            <Lightbulb className="h-4 w-4 shrink-0 text-[#b45309]" strokeWidth={2} aria-hidden />
            {done.tip}
          </p>
          <Link href="/simulador" className="btn btn-primary group mt-4 h-12 w-full text-base">
            {done.correct ? t("¿Aciertas 10 seguidos? Haz la prueba", "Can you get 10 in a row? Take the test") : t("Practica con 10 mensajes más", "Practice with 10 more messages")}
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden />
          </Link>
        </div>
      )}

      {/* Compartir va fuera de la tarjeta de color: los botones están pensados para el fondo oscuro */}
      {done && (
        <div className="mt-5 text-center">
          <p className="text-sm font-semibold">{t("¿Tu familia acertaría? Mándales el caso de hoy:", "Would your family get it right? Send them today's case:")}</p>
          <div className="mt-2 flex justify-center">
            <ShareButtons
              compact
              path={`/diaria?d=${day}`}
              text={t("¿Este mensaje es estafa o es real? Yo ya respondí, ¿y tú?", "Is this message a scam or real? I already answered. Can you?")}
            />
          </div>
        </div>
      )}

      {!done && (
        <p className="mt-4 text-center text-sm text-fog">
          {t("Un caso nuevo cada día · sin registro · ", "A new case every day · no sign-up · ")}
          <Link href="/simulador" className="font-semibold text-brand hover:underline">
            {t("o haz la prueba de 10 mensajes", "or take the 10-message test")}
          </Link>
        </p>
      )}
    </div>
  );
}
