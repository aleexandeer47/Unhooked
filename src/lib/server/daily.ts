import "server-only";
import { MongoServerError, ObjectId } from "mongodb";
import { caseForDay, DAILY_BY_ID, DAILY_XP, localizeDaily, nextStreak } from "@/lib/daily";
import { dayKey } from "@/lib/dayKey";
import type { Lang } from "@/lib/i18n";
import { collections } from "./db";
import { addXp } from "./xp";

/** Guarda la respuesta a la estafa de hoy (una por día): racha y XP. */
export async function recordDaily(userId: ObjectId, choice: "phishing" | "legit", lang: Lang) {
  const today = dayKey();
  const kase = caseForDay(today, lang);
  const { users, dailyAnswers } = await collections();
  const correct = choice === kase.answer;
  try {
    await dailyAnswers.insertOne({ _id: new ObjectId(), userId, day: today, caseId: kase.id, correct, createdAt: new Date() });
  } catch (e) {
    if (!(e instanceof MongoServerError && e.code === 11000)) throw e;
    // Ya respondió hoy: se devuelve su primera respuesta, sin sumar nada
    const prev = await dailyAnswers.findOne({ userId, day: today });
    const doc = await users.findOne({ _id: userId }, { projection: { daily: 1 } });
    const found = DAILY_BY_ID.get(prev?.caseId ?? "");
    const k = found ? localizeDaily(found, lang) : kase;
    return {
      correct: !!prev?.correct,
      answer: k.answer,
      explain: k.explain,
      tip: k.tip,
      streak: doc?.daily?.streak ?? 1,
      best: doc?.daily?.best ?? 1,
      xp: 0,
      already: true,
    };
  }

  const doc = await users.findOne({ _id: userId }, { projection: { daily: 1 } });
  const daily = nextStreak(doc?.daily, today);
  await users.updateOne({ _id: userId }, { $set: { daily } });
  const xp = await addXp(userId, correct ? DAILY_XP.correct : DAILY_XP.wrong, "diaria");
  return { correct, answer: kase.answer, explain: kase.explain, tip: kase.tip, streak: daily.streak, best: daily.best, xp, already: false };
}
