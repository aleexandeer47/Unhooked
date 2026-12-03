import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { caseForDay } from "@/lib/daily";
import { dayKey } from "@/lib/dayKey";
import { isLang } from "@/lib/i18n";
import { OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

// Al compartir /diaria se ve el mensaje de HOY con la pregunta: para saber la respuesta hay que entrar.
export const alt = `${SITE.name}: la estafa del día`;
export const size = OG_SIZE;
export const contentType = "image/png";

const CHANNEL = {
  es: { Correo: "Correo", SMS: "SMS", Chat: "WhatsApp", Llamada: "Llamada", Redes: "Redes sociales" },
  en: { Correo: "Email", SMS: "Text message", Chat: "WhatsApp", Llamada: "Phone call", Redes: "Social media" },
} as const;

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  await connection(); // cambia cada día
  const { lang: l } = await params;
  const lang = isLang(l) ? l : "es";
  const en = lang === "en";
  const k = caseForDay(dayKey(), lang);
  const text = k.text.length > 190 ? `${k.text.slice(0, 187).trimEnd()}…` : k.text;
  const channel = CHANNEL[lang][k.channel as keyof (typeof CHANNEL)["es"]] ?? k.channel;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "56px 64px", background: "linear-gradient(135deg, #0a0f1c 0%, #102a5c 60%, #2563eb 130%)", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 700 }}>
            <svg width="40" height="40" viewBox="0 0 24 24">
              <path d="M12 2.75 19.25 5.5v5.75c0 4.6-3 8.3-7.25 9.99C7.75 19.55 4.75 15.85 4.75 11.25V5.5Z" fill="#3b82f6" />
              <path d="m8.75 12.25 2.25 2.25 4.5-4.75" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {SITE.name}
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#93c5fd", fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>{en ? "Scam of the day" : "La estafa del día"}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 34, background: "#ffffff", color: "#111827", borderRadius: 28, padding: "30px 36px", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#6b7280" }}>
            {channel} · {k.from.slice(0, 48)}
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 34, lineHeight: 1.3 }}>{text}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
          <div style={{ display: "flex", fontSize: 50, fontWeight: 800 }}>{en ? "Scam or real?" : "¿Estafa o real?"}</div>
          <div style={{ display: "flex", background: "#f59e0b", color: "#0a0f1c", padding: "14px 28px", borderRadius: 999, fontSize: 30, fontWeight: 800 }}>
            {en ? "Answer at unhooked.website" : "Responde en unhooked.website"}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
