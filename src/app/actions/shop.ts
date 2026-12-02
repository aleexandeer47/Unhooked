"use server";

import { redirect } from "next/navigation";
import { chestId, chestReward, isGoldPackId, SHOP_BY_ID } from "@/lib/economy";
import { requestT } from "@/lib/i18n-server";
import { livesUnlimited, MAX_LIVES, regen, view, type LivesView } from "@/lib/lives";
import { UNITS } from "@/lib/path/content";
import { salesClosedMessage, salesOpen } from "@/lib/sales";
import { CheckoutError, startGoldCheckout } from "@/lib/server/billing";
import { consentError, readConsent, recordConsents } from "@/lib/server/consent";
import { collections } from "@/lib/server/db";
import { addGold, refundGold, spendGold } from "@/lib/server/gold";
import { getCurrentUser } from "@/lib/server/session";
import { addXp } from "@/lib/server/xp";

/*
 * Tienda y cofres. El servidor decide todo: precios, saldo, premios y si un cofre ya se puede abrir.
 */

export type BuyResult = { ok: true; gold: number; lives?: LivesView; message: string } | { ok: false; error: string; gold?: number };

export async function buyItem(itemId: string): Promise<BuyResult> {
  const [user, { t }] = await Promise.all([getCurrentUser(), requestT()]);
  if (!user) return { ok: false, error: t("Inicia sesión para usar la tienda.", "Log in to use the shop.") };
  const item = SHOP_BY_ID.get(itemId);
  if (!item) return { ok: false, error: t("Ese artículo no existe.", "That item doesn't exist.") };

  const { users } = await collections();
  const doc = await users.findOne({ _id: user._id }, { projection: { lives: 1, perks: 1, gold: 1 } });
  const now = new Date();
  const unlimited = livesUnlimited(user.isPro, doc?.perks, now);
  const fx = item.effect;

  // Antes de cobrar: que la compra sirva de algo
  if ((fx.kind === "life" || fx.kind === "refill") && unlimited)
    return { ok: false, error: t("Ya tienes vidas infinitas.", "You already have unlimited lives."), gold: doc?.gold ?? 0 };
  if ((fx.kind === "life" || fx.kind === "refill") && regen(doc?.lives, now).count >= MAX_LIVES)
    return { ok: false, error: t("Tus vidas ya están llenas.", "Your lives are already full."), gold: doc?.gold ?? 0 };

  const left = await spendGold(user._id, item.gold, item.id);
  if (left === null)
    return { ok: false, error: t("Te falta oro para esto. Sigue jugando o consigue más abajo.", "You need more gold. Keep playing or get more below."), gold: doc?.gold ?? 0 };

  try {
    if (fx.kind === "life" || fx.kind === "refill") {
      const s = regen(doc?.lives, now);
      const count = fx.kind === "refill" ? MAX_LIVES : Math.min(MAX_LIVES, s.count + fx.amount);
      const lives = { count, updatedAt: count >= MAX_LIVES ? now : s.updatedAt };
      await users.updateOne({ _id: user._id }, { $set: { lives } });
      return {
        ok: true,
        gold: left,
        lives: view(lives, false, now),
        message: fx.kind === "refill" ? t("¡Vidas al máximo!", "Lives maxed out!") : t("¡Una vida más!", "One more life!"),
      };
    }
    if (fx.kind === "infinite-lives") {
      // Se suma a lo que quede del día comprado antes
      await users.updateOne({ _id: user._id }, [
        {
          $set: {
            "perks.infiniteLivesUntil": {
              $add: [{ $max: [{ $ifNull: ["$perks.infiniteLivesUntil", now] }, now] }, fx.days * 864e5],
            },
          },
        },
      ]);
      return { ok: true, gold: left, message: t("¡Vidas infinitas activadas por 24 horas!", "Unlimited lives on for 24 hours!") };
    }
    // Pro: proUntil = max(proUntil, ahora) + días (igual que un pago)
    await users.updateOne({ _id: user._id }, [
      { $set: { proUntil: { $add: [{ $max: [{ $ifNull: ["$proUntil", now] }, now] }, fx.days * 864e5] } } },
    ]);
    return {
      ok: true,
      gold: left,
      message: fx.days >= 90 ? t("¡Ganaste el tesoro mayor: 3 meses de Pro!", "You won the greatest treasure: 3 months of Pro!") : t(`¡Pro activado por ${fx.days} ${fx.days === 1 ? "día" : "días"}!`, `Pro on for ${fx.days} ${fx.days === 1 ? "day" : "days"}!`),
    };
  } catch (e) {
    // No se aplicó: se devuelve el oro
    console.error("[shop]", e);
    await refundGold(user._id, item.gold, item.id);
    return { ok: false, error: t("No pudimos completar la compra. Te devolvimos el oro.", "We couldn't complete the purchase. Your gold was returned."), gold: (left ?? 0) + item.gold };
  }
}

export type ChestResult = { ok: true; xp: number; gold: number; balance: number } | { ok: false; error: string };

/** Abre el cofre de una zona: solo si todas sus lecciones están completas y una sola vez. */
export async function openChest(unitId: string): Promise<ChestResult> {
  const [user, { t }] = await Promise.all([getCurrentUser(), requestT()]);
  if (!user) return { ok: false, error: t("Inicia sesión para abrir cofres.", "Log in to open chests.") };
  const u = UNITS.findIndex((x) => x.id === unitId);
  if (u < 0) return { ok: false, error: t("Ese cofre no existe.", "That chest doesn't exist.") };
  const unit = UNITS[u];

  const { users } = await collections();
  const doc = await users.findOne({ _id: user._id }, { projection: { path: 1 } });
  const done = new Set(doc?.path?.completed ?? []);
  if (!unit.lessons.every((l) => done.has(l.id))) return { ok: false, error: t("Termina la zona para abrir su cofre.", "Finish the zone to open its chest.") };

  // Atómico: el cofre se marca como abierto una sola vez
  const id = chestId(unitId);
  const claimed = await users.updateOne({ _id: user._id, chests: { $ne: id } }, { $addToSet: { chests: id } });
  if (claimed.modifiedCount === 0) return { ok: false, error: t("Ya abriste este cofre.", "You already opened this chest.") };

  const big = unit.level === "Experto" || u === UNITS.length - 1;
  const reward = chestReward(unitId, big);
  const [xp, gold] = await Promise.all([addXp(user._id, reward.xp, "cofre"), addGold(user._id, reward.gold, "cofre", id)]);
  const after = await users.findOne({ _id: user._id }, { projection: { gold: 1 } });
  return { ok: true, xp, gold, balance: after?.gold ?? gold };
}

/** Compra de un paquete de oro con dinero (Wompi), con la misma aceptación de términos que los planes. */
export async function buyGold(form: FormData) {
  const packId = form.get("pack");
  if (!isGoldPackId(packId)) redirect("/tienda");
  const user = await getCurrentUser();
  if (!user) redirect(`/registro?next=${encodeURIComponent("/tienda")}`);

  const { lang, t } = await requestT();
  if (!salesOpen()) redirect(`/tienda?error=${encodeURIComponent(salesClosedMessage(lang))}#oro`);
  const missing = consentError(readConsent(form), lang);
  if (missing) redirect(`/tienda?error=${encodeURIComponent(missing)}#oro`);

  let url: string;
  try {
    url = await startGoldCheckout(user._id, packId, (orderRef) =>
      recordConsents({ userId: user._id, email: user.email, source: "compra", orderRef }),
    );
  } catch (e) {
    const msg = e instanceof CheckoutError ? e.message : t("No pudimos iniciar el pago. Intenta de nuevo.", "We couldn't start the payment. Please try again.");
    if (!(e instanceof CheckoutError)) console.error("[buyGold]", e);
    redirect(`/tienda?error=${encodeURIComponent(msg)}#oro`);
  }
  redirect(url);
}
