import { ImageResponse } from "next/og";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { isLang, LANGS } from "@/lib/i18n";
import { OG_SIZE, OgFrame, ogBadge } from "@/lib/og";
import { SITE } from "@/lib/site";

// Imagen al compartir una guía: su propio título.
export const alt = `${SITE.name}: guía para reconocer estafas`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => GUIDES.map(({ slug }) => ({ lang, slug })));
}

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: l, slug } = await params;
  const lang = isLang(l) ? l : "es";
  const g = guideBySlug(slug);
  return new ImageResponse(
    (
      <OgFrame
        lang={lang}
        eyebrow={lang === "en" ? "Guide" : "Guía"}
        title={g?.title[lang] ?? SITE.name}
        badge={ogBadge(lang === "en" ? "Is it a scam?" : "¿Es estafa?")}
      />
    ),
    size,
  );
}
