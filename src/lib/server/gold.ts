import "server-only";
import { ObjectId } from "mongodb";
import { collections } from "./db";
import type { GoldEventDoc } from "./models";

/** Suma oro a la cuenta y deja el movimiento. Devuelve cuánto se sumó. */
export async function addGold(userId: ObjectId, amount: number, source: GoldEventDoc["source"], ref?: string) {
  const n = Math.max(0, Math.round(amount));
  if (n === 0) return 0;
  const { users, goldEvents } = await collections();
  await Promise.all([
    users.updateOne({ _id: userId }, { $inc: { gold: n } }),
    goldEvents.insertOne({ _id: new ObjectId(), userId, amount: n, source, ...(ref ? { ref } : {}), createdAt: new Date() }),
  ]);
  return n;
}

/**
 * Cobra oro de forma atómica: solo descuenta si alcanza (dos compras a la vez no dejan el saldo en negativo).
 * Devuelve el saldo nuevo, o null si no alcanzó.
 */
export async function spendGold(userId: ObjectId, amount: number, ref: string): Promise<number | null> {
  const { users, goldEvents } = await collections();
  const doc = await users.findOneAndUpdate(
    { _id: userId, gold: { $gte: amount } },
    { $inc: { gold: -amount } },
    { returnDocument: "after", projection: { gold: 1 } },
  );
  if (!doc) return null;
  await goldEvents.insertOne({ _id: new ObjectId(), userId, amount: -amount, source: "tienda", ref, createdAt: new Date() });
  return doc.gold ?? 0;
}

/** Devuelve oro (si la compra no se pudo aplicar). */
export async function refundGold(userId: ObjectId, amount: number, ref: string) {
  await addGold(userId, amount, "reembolso", ref);
}

/** Movimientos de una fuente en las últimas 24 horas (para los topes diarios). */
export async function goldEventsToday(userId: ObjectId, source: GoldEventDoc["source"]) {
  const { goldEvents } = await collections();
  return goldEvents.countDocuments({ userId, source, createdAt: { $gt: new Date(Date.now() - 864e5) } });
}
