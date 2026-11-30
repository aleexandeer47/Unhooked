"use server";

import { caseForDay } from "@/lib/daily";
import { requestT } from "@/lib/i18n-server";
import { dayKey } from "@/lib/dayKey";
import { recordDaily } from "@/lib/server/daily";
import { getCurrentUser } from "@/lib/server/session";

export type DailyResult =
  | {
      ok: true;
      correct: boolean;
      answer: "phishing" | "legit";
      explain: string;
      tip: string;
      /** null si no hay sesión (no se guarda la racha) */
      streak: number | null;
      best: number | null;
      xp: number;
      already: boolean;
    }
  | { ok: false; error: string };

/** Responde la estafa del día. Con sesión guarda la respuesta (una por día), la racha y el XP. */
export async function answerDaily(choice: string): Promise<DailyResult> {
  const { lang, t } = await requestT();
  if (choice !== "phishing" && choice !== "legit") return { ok: false, error: t("Respuesta no válida.", "Invalid answer.") };
  const user = await getCurrentUser();
  if (user) return { ok: true, ...(await recordDaily(user._id, choice, lang)) };
  const kase = caseForDay(dayKey(), lang);
  return { ok: true, correct: choice === kase.answer, answer: kase.answer, explain: kase.explain, tip: kase.tip, streak: null, best: null, xp: 0, already: false };
}
