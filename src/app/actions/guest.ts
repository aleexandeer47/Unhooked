"use server";

import { isGuestLesson } from "@/lib/guest";
import { requestLang } from "@/lib/i18n-server";
import { gradeExercise, LESSON_BY_ID, localizeExercise, type ExerciseChoice } from "@/lib/path/content";
import { claimGuestFor } from "@/lib/server/guest";
import { getCurrentUser } from "@/lib/server/session";
import type { AnswerResult } from "./path";

/** Califica un ejercicio de las primeras lecciones sin cuenta (no guarda nada y no usa vidas). */
export async function answerGuestExercise(lessonId: string, exerciseId: string, choice: ExerciseChoice): Promise<Omit<AnswerResult, "lives"> | { ok: false }> {
  const ex = isGuestLesson(lessonId) ? LESSON_BY_ID.get(lessonId)?.exercises.find((x) => x.id === exerciseId) : undefined;
  if (!ex) return { ok: false };
  if (Array.isArray(choice) && (choice.length > 12 || choice.some((n) => !Number.isInteger(n)))) return { ok: false };
  return { ok: true, correct: gradeExercise(ex, choice), answer: ex.answer, explain: localizeExercise(ex, await requestLang()).explain };
}

/** Pasa a la cuenta con sesión lo que se hizo sin ella en este navegador. null: no hay sesión. */
export async function claimGuest(raw: string): Promise<{ xp: number } | null> {
  const user = await getCurrentUser();
  return user ? { xp: await claimGuestFor(user._id, raw) } : null;
}
