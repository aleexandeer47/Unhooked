import { connection } from "next/server";
import { dayKey } from "@/lib/dayKey";
import { langSitemapResponse } from "@/lib/seo";

// Se sirve en /en/sitemap.xml (ver rewrites en next.config.ts): las páginas en inglés.
export async function GET() {
  await connection(); // la fecha de hoy en las páginas diarias
  return langSitemapResponse("en", dayKey());
}
