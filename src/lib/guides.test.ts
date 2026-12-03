import { describe, expect, it } from "vitest";
import { GUIDES } from "./guides";

describe("guías", () => {
  it("cada guía tiene dirección única y todo su texto en los dos idiomas", () => {
    expect(new Set(GUIDES.map((g) => g.slug)).size).toBe(GUIDES.length);
    for (const g of GUIDES) {
      expect(g.slug).toMatch(/^[a-z0-9-]+$/);
      const texts = [g.title, g.description, g.answer, g.cta.label, g.cta.text, ...g.sections.flatMap((s) => [s.title, s.example, ...(s.paragraphs ?? []), ...(s.list ?? [])])];
      for (const x of texts) if (x) expect(x.es && x.en, `${g.slug}: falta un idioma`).toBeTruthy();
      // Google muestra ~155 caracteres de la descripción
      expect(g.description.es.length, `${g.slug}: descripción larga`).toBeLessThanOrEqual(200);
      for (const s of g.sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });
});
