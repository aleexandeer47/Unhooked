import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/share/ShareButtons";
import { PageShell } from "@/components/SiteHeader";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { LOCALE } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { absolute, alternatesFor } from "@/lib/seo";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/guias/[slug]">): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  const { lang } = await getT();
  return {
    alternates: await alternatesFor(`/guias/${g.slug}`),
    title: { absolute: `${g.title[lang]} | ${SITE.name}` },
    description: g.description[lang],
    openGraph: { type: "article", title: g.title[lang], description: g.description[lang], publishedTime: g.published },
  };
}

export default async function GuiaPage({ params }: PageProps<"/[lang]/guias/[slug]">) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const { lang, t } = await getT();
  const org = { "@type": "Organization", name: SITE.name, url: SITE.url };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title[lang],
    description: g.description[lang],
    datePublished: g.published,
    inLanguage: lang,
    mainEntityOfPage: absolute(`/${lang}/guias/${g.slug}`),
    author: org,
    publisher: org,
  };

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-3xl">
        <Link href="/guias" className="text-sm font-medium text-brand hover:underline">
          ← {t("Todas las guías", "All guides")}
        </Link>
        <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{g.title[lang]}</h1>
        <p className="mt-3 text-sm text-fog">
          {SITE.name} ·{" "}
          <time dateTime={g.published}>
            {new Date(`${g.published}T12:00:00Z`).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
          </time>
        </p>

        <div className="mt-8 rounded-3xl bg-field p-6">
          <p className="eyebrow">{t("Respuesta corta", "Short answer")}</p>
          <p className="mt-2 text-lg leading-relaxed">{g.answer[lang]}</p>
        </div>

        {g.sections.map((s) => {
          const items = s.list?.map((x) => <li key={x.es}>{x[lang]}</li>);
          const listClass = "mt-4 space-y-2.5 pl-6 text-lg leading-relaxed text-graphite marker:text-brand";
          return (
            <section key={s.title.es} className="mt-10">
              <h2 className="font-display text-2xl sm:text-3xl">{s.title[lang]}</h2>
              {s.example && (
                <figure className="mt-4 rounded-2xl border border-desk-line bg-desk-2 p-5">
                  <figcaption className="text-xs text-fog">{t("Ejemplo ficticio", "Fictional example")}</figcaption>
                  <p className="mt-1.5 break-words text-lg">{s.example[lang]}</p>
                </figure>
              )}
              {s.paragraphs?.map((p) => (
                <p key={p.es} className="mt-4 text-lg leading-relaxed text-graphite">
                  {p[lang]}
                </p>
              ))}
              {items && (s.ordered ? <ol className={`list-decimal ${listClass}`}>{items}</ol> : <ul className={`list-disc ${listClass}`}>{items}</ul>)}
            </section>
          );
        })}

        <section className="mt-12 rounded-3xl border border-desk-line bg-desk-2 p-6">
          <p className="text-lg">{g.cta.text[lang]}</p>
          <Link href={g.cta.href} className="btn btn-primary mt-4 h-12 px-6">
            {g.cta.label[lang]}
          </Link>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl">{t("Compártelo con tu familia", "Share it with your family")}</h2>
          <div className="mt-3">
            <ShareButtons path={`/${lang}/guias/${g.slug}`} text={g.title[lang]} />
          </div>
        </section>

        {g.sources.length > 0 && (
          <section className="mt-10 border-t border-desk-line pt-6 text-sm text-fog">
            <h2 className="font-semibold text-chalk">{t("Fuentes", "Sources")}</h2>
            <ul className="mt-2 space-y-1.5">
              {g.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </PageShell>
  );
}
