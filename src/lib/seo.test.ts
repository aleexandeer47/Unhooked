import { describe, expect, it, vi } from "vitest";

// seo.ts usa el idioma de la página (solo existe dentro de Next): aquí no hace falta
vi.mock("@/lib/i18n-server", () => ({ getLang: async () => "es" }));

import { PUBLIC_PAGES, sitemapEntries } from "./seo";

describe("sitemap", () => {
  it("no repite páginas", () => {
    const paths = PUBLIC_PAGES.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("pone la fecha real: la de publicación en las guías y la de hoy en las páginas diarias", () => {
    const all = sitemapEntries(undefined, "2026-12-03");
    const by = (end: string) => all.find((e) => e.url.endsWith(end)) as { lastModified?: string } | undefined;
    expect(by("/es/diaria")?.lastModified).toBe("2026-12-03");
    expect(by("/es/guias/sms-paquete-retenido")?.lastModified).toBe("2026-11-29");
    expect(by("/es/simulador")?.lastModified).toBeUndefined();
    for (const e of all) if ("lastModified" in e) expect(e.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
