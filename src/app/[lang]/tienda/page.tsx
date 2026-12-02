import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Shop } from "@/components/economy/Shop";
import { PageShell } from "@/components/SiteHeader";
import { livesUnlimited, view } from "@/lib/lives";
import { getT } from "@/lib/i18n-server";
import { collections } from "@/lib/server/db";
import { getCurrentUser } from "@/lib/server/session";
import { alternatesFor } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    alternates: await alternatesFor("/tienda"),
    title: t("Tienda de oro", "Gold shop"),
    description: t(
      "Gana oro aprendiendo a detectar phishing y cámbialo por vidas, días de Pro o el tesoro mayor: 3 meses de Pro gratis.",
      "Earn gold while learning to spot phishing and trade it for lives, Pro days or the greatest treasure: 3 months of free Pro.",
    ),
  };
}

async function ShopData() {
  // Saldo, vidas y vencimientos dependen de la hora actual: siempre por petición
  await connection();
  const [user, { lang }] = await Promise.all([getCurrentUser(), getT()]);
  if (!user) return <Shop lang={lang} account={null} />;
  const { users } = await collections();
  const doc = await users.findOne({ _id: user._id }, { projection: { gold: 1, lives: 1, perks: 1 } });
  const now = new Date();
  const infiniteUntil = doc?.perks?.infiniteLivesUntil && doc.perks.infiniteLivesUntil > now ? doc.perks.infiniteLivesUntil.toISOString() : null;
  return (
    <Shop
      lang={lang}
      account={{
        gold: doc?.gold ?? 0,
        lives: view(doc?.lives, livesUnlimited(user.isPro, doc?.perks, now), now),
        proUntil: user.isPro && user.proEnds ? user.proEnds.toISOString() : null,
        infiniteUntil,
      }}
    />
  );
}

export default async function TiendaPage() {
  const { t } = await getT();
  return (
    <PageShell>
      <Suspense fallback={<div className="mx-auto h-[70vh] max-w-[1100px] animate-pulse rounded-3xl bg-desk-3" />}>
        <ShopData />
      </Suspense>
      <p className="mx-auto mt-12 max-w-2xl text-center text-xs text-fog">
        {t(
          "El oro es una moneda del juego: no tiene valor fuera de Unhooked y no se cambia por dinero. Las compras de oro siguen los",
          "Gold is an in-game currency: it has no value outside Unhooked and can't be exchanged for money. Gold purchases follow the",
        )}{" "}
        <Link href="/terminos" className="underline underline-offset-2 hover:text-chalk">
          {t("términos", "terms")}
        </Link>{" "}
        {t("y la", "and the")}{" "}
        <Link href="/reembolsos" className="underline underline-offset-2 hover:text-chalk">
          {t("política de reembolso", "refund policy")}
        </Link>
        .
      </p>
    </PageShell>
  );
}
