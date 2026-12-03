import { ImageResponse } from "next/og";
import { isLang, LANGS } from "@/lib/i18n";
import { OG_SIZE, OgFrame, ogBadge } from "@/lib/og";
import { SITE } from "@/lib/site";

// Imagen al compartir cualquier página (WhatsApp, Facebook, X…). Las páginas con la suya propia (logro, reto) la reemplazan.
export const alt = `${SITE.name}: simulador gratis para detectar estafas`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = isLang(l) ? l : "es";
  const en = lang === "en";
  return new ImageResponse(
    (
      <OgFrame
        lang={lang}
        eyebrow={en ? "Free scam simulator" : "Simulador gratis de estafas"}
        title={en ? "Would you fall for this scam?" : "¿Caerías en esta estafa?"}
        subtitle={en ? "Practice with fake texts, WhatsApp messages, emails and calls before it happens for real." : "Practica con SMS, WhatsApp, correos y llamadas falsas antes de que te pase de verdad."}
        badge={ogBadge(en ? "Try it free" : "Pruébalo gratis")}
      />
    ),
    size,
  );
}
