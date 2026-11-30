import "server-only";
import { ObjectId } from "mongodb";
import { CALL_BY_ID, callOfDay, callXp } from "@/lib/calls";
import { dayKey } from "@/lib/dayKey";
import { GUEST_LESSONS, lessonXp, parseGuest } from "@/lib/guest";
import { translator } from "@/lib/i18n";
import { gradeExercise, LESSON_BY_ID } from "@/lib/path/content";
import { recordDaily } from "./daily";
import { collections } from "./db";
import { saveRunFor } from "./runs";
import { addXp } from "./xp";

/** Cuánto tiempo después se puede seguir avisando "guardamos tus X XP" (la página carga tras el registro). */
const NOTICE_MS = 5 * 60_000;

/**
 * Pasa a la cuenta lo que se hizo sin ella. Una sola vez por cuenta, y todo se vuelve a calificar:
 * como mucho son las 3 primeras lecciones, una ronda del simulador, la estafa y la llamada de hoy.
 * Devuelve el XP que se sumó (si ya se había pasado hace un momento, el de esa vez).
 */
export async function claimGuestFor(userId: ObjectId, raw: unknown): Promise<number> {
  const g = parseGuest(raw);
  if (!g) return 0;
  const { users, xpEvents } = await collections();
  const now = new Date();
  // Atómico: dos peticiones a la vez no pueden cobrarlo dos veces
  const first = await users.updateOne({ _id: userId, guestClaim: { $exists: false } }, { $set: { guestClaim: { at: now, xp: 0 } } });
  if (first.modifiedCount === 0) {
    const doc = await users.findOne({ _id: userId }, { projection: { guestClaim: 1 } });
    return doc?.guestClaim && now.getTime() - doc.guestClaim.at.getTime() < NOTICE_MS ? doc.guestClaim.xp : 0;
  }

  let xp = 0;
  for (const id of GUEST_LESSONS) {
    const answers = g.lessons[id]?.answers;
    const lesson = LESSON_BY_ID.get(id);
    if (!answers || !lesson || !lesson.exercises.every((x) => Object.hasOwn(answers, x.id))) continue;
    const added = await users.updateOne({ _id: userId, "path.completed": { $ne: id } }, { $addToSet: { "path.completed": id } });
    if (added.modifiedCount === 0) continue;
    const correct = lesson.exercises.filter((x) => gradeExercise(x, answers[x.id])).length;
    xp += await addXp(userId, lessonXp(correct), "ruta");
  }

  if (g.run) {
    const res = await saveRunFor({ _id: userId, isPro: false }, g.run.input, g.run.lang, translator(g.run.lang));
    if (res.ok) xp += res.xp;
  }

  const today = dayKey();
  if (g.daily?.day === today) xp += (await recordDaily(userId, g.daily.choice, "es")).xp;

  if (g.call?.day === today) {
    const { id, outcome, verdict } = g.call;
    const call = CALL_BY_ID.get(id);
    // Mismas reglas que finishCall: solo la llamada del día y con un final posible
    const possible = call && callOfDay(today).id === id && !(outcome === "fell" && !call.scam) && !(outcome === "ok" && call.scam);
    const done = await xpEvents.countDocuments({ userId, source: "llamada", createdAt: { $gt: new Date(now.getTime() - 864e5) } });
    if (possible && done === 0) xp += await addXp(userId, callXp(call, outcome, verdict), "llamada");
  }

  await users.updateOne({ _id: userId }, { $set: { "guestClaim.xp": xp } });
  return xp;
}
