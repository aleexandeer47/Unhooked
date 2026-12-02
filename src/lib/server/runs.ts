import "server-only";
import { ObjectId } from "mongodb";
import type { Lang, T } from "@/lib/i18n";
import { freeScenarios, MODE_INFO, scenarioById } from "@/lib/scenarios/packs";
import { segmentScenario } from "@/lib/scenarios/segment";
import type { Verdict } from "@/lib/scenarios/types";
import { scoreScenario } from "@/lib/scoring";
import { collections } from "./db";
import type { AnswerDoc, RunMode } from "./models";
import { simulatorGold } from "@/lib/economy";
import { addGold } from "./gold";
import { addXp, xpFromRun } from "./xp";

export interface RunInput {
  mode: RunMode;
  answers: { scenarioId: string; marked: string[]; verdict: Verdict | null; timeMs?: number }[];
}

/**
 * isPro: para que el resumen ofrezca los modos difíciles (Pro) o el plan (gratis).
 * capped: la ronda se guardó, pero ya no suma XP hoy.
 */
export type SaveRunResult = { ok: true; score: number; isPro: boolean; xp: number; capped: boolean; gold: number } | { ok: false; error: string; isPro?: boolean };

/** Rondas del simulador que suman XP cada 24 horas (las demás se guardan igual, sin XP). */
const XP_RUNS_PER_DAY = 3;

// Todo el banco gratuito (las rondas clásicas eligen al azar de aquí)
const FREE_IDS = new Set(freeScenarios("es").map((s) => s.id));

/**
 * Guarda una ronda. El servidor recalcula todo a partir de lo que la persona
 * marcó y decidió: los puntos que muestre el navegador no se usan.
 */
export async function saveRunFor(user: { _id: ObjectId; isPro: boolean }, input: RunInput, lang: Lang, t: T): Promise<SaveRunResult> {
  const info = MODE_INFO[input?.mode];
  if (!info) return { ok: false, error: t("Modo desconocido.", "Unknown mode.") };
  if (info.pro && !user.isPro) return { ok: false, error: t("Este modo es parte del plan Pro.", "This mode is part of the Pro plan.") };
  const invalid = t("Ronda inválida.", "Invalid round.");
  if (!Array.isArray(input.answers) || input.answers.length === 0 || input.answers.length > 20)
    return { ok: false, error: invalid };

  const seen = new Set<string>();
  const answers: AnswerDoc[] = [];
  for (const a of input.answers) {
    // Se califica con el texto en el idioma en que se jugó (las claves de las frases dependen de él).
    const scenario = typeof a?.scenarioId === "string" ? scenarioById(lang, a.scenarioId) : undefined;
    if (!scenario || seen.has(scenario.id)) return { ok: false, error: invalid };
    if (!user.isPro && !FREE_IDS.has(scenario.id)) return { ok: false, error: t("Mensaje del plan Pro.", "Pro plan message.") };
    seen.add(scenario.id);

    const verdict = a.verdict === "phishing" || a.verdict === "legit" ? a.verdict : null;
    const segmented = segmentScenario(scenario);
    const validKeys = new Set(segmented.all.map((s) => s.key));
    const marked = new Set((Array.isArray(a.marked) ? a.marked : []).filter((k) => typeof k === "string" && validKeys.has(k)));
    const r = scoreScenario(scenario, segmented, marked, verdict);

    answers.push({
      scenarioId: scenario.id,
      verdict,
      verdictCorrect: r.verdictCorrect,
      points: r.points,
      falsePositives: r.falsePositives.length,
      signals: scenario.signals.map((s) => ({ id: s.id, category: s.category, found: r.foundSignals.includes(s.id) })),
      ...(typeof a.timeMs === "number" && a.timeMs >= 0 ? { timeMs: Math.min(Math.round(a.timeMs), 600_000) } : {}),
    });
  }

  const score = Math.round(answers.reduce((acc, x) => acc + x.points, 0) / answers.length);
  const { runs, xpEvents } = await collections();
  await runs.insertOne({ _id: new ObjectId(), userId: user._id, mode: input.mode, createdAt: new Date(), score, answers });
  const since = new Date(Date.now() - 864e5);
  const capped = (await xpEvents.countDocuments({ userId: user._id, source: "simulador", createdAt: { $gt: since } })) >= XP_RUNS_PER_DAY;
  const xp = capped ? 0 : await addXp(user._id, xpFromRun(answers.map((a) => a.points)), "simulador");
  // Oro: 70 o más de puntaje, solo en las rondas que suman XP (tope diario)
  const gold = capped ? 0 : await addGold(user._id, simulatorGold(score), "simulador", input.mode);
  return { ok: true, score, isPro: user.isPro, xp, capped, gold };
}
