import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { dayKey } from "@/lib/dayKey";
import { sitemapEntries } from "@/lib/seo";

// /sitemap.xml: cada página pública en español y en inglés (el hreflang va en cada página).
// Para agregar una página, súmala a PUBLIC_PAGES en src/lib/seo.ts.
// También existen /es/sitemap.xml y /en/sitemap.xml (src/app/[lang]/sitemap.xml/route.ts).
// Se arma por petición: la estafa del día, las alertas y el ranking llevan la fecha de hoy.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  return sitemapEntries(undefined, dayKey());
}
