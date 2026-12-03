// Datos para buscadores: dirección oficial (canónica) de cada página y su versión en el otro idioma.
// Lo usan el generateMetadata de cada página pública, src/app/sitemap.ts y src/app/robots.ts.

import type { Metadata } from "next";
import { LANGS, type Lang } from "@/lib/i18n";
import { GUIDES } from "@/lib/guides";
import { getLang } from "@/lib/i18n-server";
import { SITE } from "@/lib/site";

// La guía más reciente: es lo último que cambió en /guias
const newestGuide = GUIDES.map((g) => g.published).sort().at(-1);

/**
 * Páginas públicas que deben salir en Google (con su prioridad en el sitemap).
 * lastmod: cuándo cambió el contenido (AAAA-MM-DD). "hoy" = cambia cada día. Sin fecha si no la sabemos con certeza:
 * Google ignora las fechas de un sitio si descubre que no son reales.
 */
export const PUBLIC_PAGES: { path: string; priority: number; lastmod?: string | "hoy" }[] = [
  { path: "", priority: 1 },
  { path: "/simulador", priority: 0.9 },
  { path: "/revisar", priority: 0.9 },
  { path: "/ruta", priority: 0.8 },
  { path: "/diaria", priority: 0.8, lastmod: "hoy" },
  { path: "/bandeja", priority: 0.7 },
  { path: "/llamadas", priority: 0.7 },
  { path: "/alertas", priority: 0.7, lastmod: "hoy" },
  { path: "/mayores", priority: 0.7 },
  { path: "/guias", priority: 0.7, lastmod: newestGuide },
  ...GUIDES.map((g) => ({ path: `/guias/${g.slug}`, priority: 0.8, lastmod: g.published })),
  { path: "/reto", priority: 0.6 },
  { path: "/ranking", priority: 0.6, lastmod: "hoy" },
  { path: "/tienda", priority: 0.5 },
  { path: "/ia", priority: 0.6 },
  { path: "/planes", priority: 0.6 },
  { path: "/empresa", priority: 0.6 },
  { path: "/familia", priority: 0.5 },
  { path: "/clase", priority: 0.5 },
  { path: "/registro", priority: 0.4 },
  { path: "/entrar", priority: 0.3 },
  { path: "/terminos", priority: 0.2 },
  { path: "/privacidad", priority: 0.2 },
  { path: "/cookies", priority: 0.2 },
  { path: "/reembolsos", priority: 0.2 },
];

/** Rutas privadas o de un solo uso que no deben rastrearse (también llevan noindex en su página). */
export const PRIVATE_PATHS = [
  "/api/",
  "/admin",
  "/progreso",
  "/certificado",
  "/pago/",
  "/simulacro/",
  "/recuperar",
  "/restablecer",
  "/offline",
  "/empresa/informe",
  "/empresa/unirse/",
  "/familia/unirse/",
];

/** Dirección absoluta en el dominio oficial. */
export const absolute = (path: string) => `${SITE.url}${path || "/"}`;

/**
 * Las versiones de una página en cada idioma. "x-default" apunta a la versión en español (el idioma
 * principal) y no a la dirección sin idioma: esa declara como canónica la versión /es, y si el
 * hreflang la señalara a ella Google recibiría señales contradictorias y elegiría otra canónica.
 */
export const languageUrls = (path: string) => ({
  ...Object.fromEntries(LANGS.map((l) => [l, `/${l}${path}`])),
  "x-default": `/es${path}`,
});

/**
 * Entradas del sitemap: todas, o solo las de un idioma (para /es/sitemap.xml y /en/sitemap.xml).
 * Sin hreflang: ese enlace entre idiomas ya va en el <head> de cada página (alternatesFor), y
 * ponerlo también aquí hace que el navegador muestre el sitemap como texto suelto.
 */
export function sitemapEntries(only?: Lang, today?: string) {
  return PUBLIC_PAGES.flatMap(({ path, priority, lastmod }) =>
    LANGS.filter((l) => !only || l === only).map((lang) => ({
      url: absolute(`/${lang}${path}`),
      ...((lastmod === "hoy" ? today : lastmod) ? { lastModified: (lastmod === "hoy" ? today : lastmod)! } : {}),
      changeFrequency: (path === "/diaria" || path === "/alertas" || path === "/ranking" ? "daily" : "weekly") as
        | "daily"
        | "weekly",
      priority,
    })),
  );
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** Respuesta XML del sitemap de un idioma (src/app/sitemap-es.xml y sitemap-en.xml). */
export function langSitemapResponse(lang: Lang, today?: string) {
  const urls = sitemapEntries(lang, today)
    .map((e) =>
      [
        "<url>",
        `<loc>${esc(e.url)}</loc>`,
        ...("lastModified" in e ? [`<lastmod>${e.lastModified}</lastmod>`] : []),
        `<changefreq>${e.changeFrequency}</changefreq>`,
        `<priority>${e.priority}</priority>`,
        "</url>",
      ].join("\n"),
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

/** canonical + hreflang para el generateMetadata de una página pública. */
export async function alternatesFor(path: string): Promise<Metadata["alternates"]> {
  const lang = await getLang();
  return { canonical: `/${lang}${path}`, languages: languageUrls(path) };
}
