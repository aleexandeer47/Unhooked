import { describe, expect, it } from "vitest";
import { DAILY_XP } from "./daily";
import { GUEST_DAILY_XP, GUEST_LESSONS, GUEST_XP, guestXp, lessonXp, parseGuest, type GuestData } from "./guest";
import { LESSON_BY_ID, LESSON_ORDER, XP } from "./path/content";

const base = (): GuestData => ({ v: 1, at: Date.now(), lessons: { u1l1: { answers: { a: 1 }, xp: 70 } } });

describe("progreso sin cuenta", () => {
  it("abre las primeras lecciones de la ruta, sin batallas", () => {
    expect(GUEST_LESSONS).toEqual(LESSON_ORDER.slice(0, GUEST_LESSONS.length));
    expect(GUEST_LESSONS.some((id) => LESSON_BY_ID.get(id)?.boss)).toBe(false);
  });

  it("muestra el mismo XP que da la ruta", () => {
    expect(GUEST_XP).toEqual({ correct: XP.correct, lessonBonus: XP.lessonBonus });
    expect(GUEST_DAILY_XP).toEqual(DAILY_XP);
    expect(lessonXp(5)).toBe(70);
  });

  it("descarta lo que no tiene la forma esperada", () => {
    for (const bad of ["", "{", "null", "[]", JSON.stringify({ v: 2 }), JSON.stringify({ ...base(), at: Date.now() - 31 * 864e5 }), "x".repeat(50_000)])
      expect(parseGuest(bad)).toBeNull();
    const g = parseGuest(
      JSON.stringify({
        ...base(),
        lessons: { u1l1: { answers: { a: 1, b: { $gt: 0 }, c: [1, -5] }, xp: 99999 }, u9l1: { answers: { a: 1 }, xp: 70 } },
        daily: { day: "2026-12-01", choice: "otra", xp: 15 },
        call: { day: "2026-12-01", id: "x", outcome: "gane", verdict: null, xp: 20 },
      }),
    )!;
    // Solo lecciones abiertas, solo respuestas simples y un XP razonable
    expect(Object.keys(g.lessons)).toEqual(["u1l1"]);
    expect(g.lessons.u1l1.answers).toEqual({ a: 1 });
    expect(g.lessons.u1l1.xp).toBe(150);
    expect(g.daily).toBeUndefined();
    expect(g.call).toBeUndefined();
  });

  it("la estafa y la llamada del día solo cuentan ese día", () => {
    const g: GuestData = {
      ...base(),
      daily: { day: "2026-12-01", choice: "phishing", xp: 15 },
      call: { day: "2026-12-01", id: "x", outcome: "safe", verdict: "estafa", xp: 20 },
    };
    expect(guestXp(g, "2026-12-01")).toBe(105);
    expect(guestXp(g, "2026-12-02")).toBe(70);
    expect(guestXp(null, "2026-12-02")).toBe(0);
  });
});
