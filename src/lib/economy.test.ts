import { describe, expect, it } from "vitest";
import { PLANS } from "./plans";
import { bumpStreak, chestReward, currentPathStreak, GOLD_PACKS, lessonGold, SHOP, SHOP_BY_ID, simulatorGold } from "./economy";

describe("oro", () => {
  it("las lecciones pagan oro solo con más de 4 aciertos", () => {
    expect(lessonGold(4, true)).toBe(0);
    expect(lessonGold(5, true)).toBe(10);
    expect(lessonGold(5, false)).toBe(3);
  });
  it("el simulador paga oro desde 70 de puntaje", () => {
    expect(simulatorGold(69)).toBe(0);
    expect(simulatorGold(70)).toBe(15);
  });
  it("ningún paquete cuesta más de $15", () => {
    for (const p of GOLD_PACKS) expect(p.price).toBeLessThanOrEqual(15);
  });
  it("los paquetes rinden más mientras más grandes", () => {
    const rate = GOLD_PACKS.map((p) => p.gold / p.price);
    for (let i = 1; i < rate.length; i++) expect(rate[i]).toBeGreaterThan(rate[i - 1]);
  });
  it("comprar Pro con oro pagado nunca sale más barato que pagar Pro directo", () => {
    const best = Math.max(...GOLD_PACKS.map((p) => p.gold / p.price));
    const dailyPro = PLANS["pro-mensual"].price / PLANS["pro-mensual"].days;
    for (const item of SHOP) {
      if (item.effect.kind !== "pro") continue;
      expect(item.gold / best).toBeGreaterThan(item.effect.days * dailyPro);
    }
  });
  it("el premio máximo son 3 meses de Pro", () => {
    const top = SHOP.filter((x) => x.top);
    expect(top).toHaveLength(1);
    expect(top[0].effect).toEqual({ kind: "pro", days: 90 });
    expect(Math.max(...SHOP.map((x) => x.gold))).toBe(top[0].gold);
    expect(SHOP_BY_ID.size).toBe(SHOP.length);
  });
});

describe("cofres", () => {
  it("dan siempre el mismo premio y los finales pagan doble", () => {
    expect(chestReward("u3")).toEqual(chestReward("u3"));
    const r = chestReward("u3");
    expect(chestReward("u3", true)).toEqual({ xp: r.xp * 2, gold: r.gold * 2 });
    expect(r.xp).toBeGreaterThanOrEqual(30);
    expect(r.gold).toBeGreaterThanOrEqual(25);
  });
});

describe("racha de inmersión", () => {
  it("empieza en 1, sigue al día siguiente y se reinicia si se salta un día", () => {
    const a = bumpStreak(null, "2026-12-01", "2026-11-30");
    expect(a).toMatchObject({ extended: true, streak: { count: 1, best: 1 } });
    const same = bumpStreak(a.streak, "2026-12-01", "2026-11-30");
    expect(same.extended).toBe(false);
    const b = bumpStreak(a.streak, "2026-12-02", "2026-12-01");
    expect(b.streak).toMatchObject({ count: 2, best: 2, days: ["2026-12-01", "2026-12-02"] });
    const c = bumpStreak(b.streak, "2026-12-05", "2026-12-04");
    expect(c.streak).toMatchObject({ count: 1, best: 2 });
  });
  it("la racha vigente se pierde si ayer y hoy no hubo lección", () => {
    const s = bumpStreak(null, "2026-12-01", "2026-11-30").streak;
    expect(currentPathStreak(s, "2026-12-02", "2026-12-01")).toBe(1);
    expect(currentPathStreak(s, "2026-12-03", "2026-12-02")).toBe(0);
  });
});
