import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/SiteHeader";
import { GUIDES } from "@/lib/guides";
import { getT } from "@/lib/i18n-server";
import { alternatesFor } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    alternates: await alternatesFor("/guias"),
    title: t("Guías: ¿es estafa este mensaje?", "Guides: is this message a scam?"),
    description: t(
      "Guías cortas para saber si un SMS, una llamada o un mensaje es estafa, qué revisar y qué hacer si ya caíste.",
      "Short guides to tell whether a text, call or message is a scam, what to check and what to do if you fell for it.",
    ),
  };
}

export default async function GuiasPage() {
  const { lang, t } = await getT();
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <span className="eyebrow">{t("Guías", "Guides")}</span>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{t("¿Te llegó algo raro? Empieza aquí", "Got something odd? Start here")}</h1>
        <p className="mt-4 text-lg text-fog">
          {t("Cómo reconocer las estafas más comunes y qué hacer si ya caíste.", "How to spot the most common scams and what to do if you fell for one.")}
        </p>
        <ul className="mt-10 space-y-4">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link href={`/guias/${g.slug}`} className="block rounded-3xl border border-desk-line bg-desk-2 p-6 transition-colors hover:border-brand">
                <h2 className="font-display text-2xl">{g.title[lang]}</h2>
                <p className="mt-2 text-fog">{g.description[lang]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
