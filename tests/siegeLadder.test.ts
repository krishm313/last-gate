import { describe, expect, it } from "vitest";
import { CHAPTER_BY_ID } from "../src/core/chapters";
import { createCamp, REVERSE, SIEGES, siegeSetup, siegeStars, step } from "../src/camp/sim";
import { campSetupFromSave } from "../src/camp/meta";
import { newSave } from "../src/core/meta";

// Siege Lord hard ladder (owner Nov 29: "way too easy — challenging and impossible versions, more levels").
describe("Siege Lord ladder", () => {
  it("has twelve sieges ending in the Impossible Keep, each hard one stacking real handicaps", () => {
    expect(SIEGES.length).toBe(12);
    expect(SIEGES[11]!.name).toMatch(/Impossible/);
    for (const s of SIEGES.slice(6)) {
      expect(s.perm).toBe(10);
      expect(s.legacy ?? 0).toBeGreaterThan(0);
    }
    const last = SIEGES[11]!;
    expect(last.pushes!).toBeLessThan(REVERSE.pushes);
    expect(last.income!).toBeLessThan(1);
    expect(last.wall!).toBeGreaterThan(1);
  });
  it("stars scale with the pushes allowed (8 pushes: 4 / 6 / 8; 6 pushes: 3 / 4 / 6)", () => {
    expect([4, 6, 8, 9].map((p) => siegeStars(p))).toEqual([3, 2, 1, 0]);
    expect([3, 4, 6, 7].map((p) => siegeStars(p, 6))).toEqual([3, 2, 1, 0]);
  });
  it("a siege's knobs reach the camp: tougher walls, fewer pushes (the defenders win after the last), slower chest", () => {
    const s = SIEGES[11]!;
    const plain = createCamp(1, CHAPTER_BY_ID[s.chapter]!, { ...campSetupFromSave(newSave()), reverse: true });
    const c = createCamp(1, CHAPTER_BY_ID[s.chapter]!, siegeSetup(campSetupFromSave(newSave()), s, 11));
    expect(c.segments[0]!.maxHp).toBeGreaterThan(plain.segments[0]!.maxHp);
    expect(c.reverse!.pushes).toBe(s.pushes);
    expect(c.reverse!.income).toBe(s.income);
    c.phase = "wave";
    c.wave = s.pushes!;
    c.waveTime = REVERSE.push;
    c.hero.x = 40; c.hero.y = 1150;
    step(c, { move: { x: 0, y: 0 } });
    expect(c.reverse!.result).toBe("lose");
  });
});

describe("Siege Lord ladder saves", () => {
  it("every siege's record survives a save round-trip", async () => {
    const { sanitizeSave } = await import("../src/core/meta");
    const s = newSave();
    SIEGES.forEach((_, i) => { s.mini[`siege${i + 1}`] = { best: 2, stars: 2 }; });
    const back = sanitizeSave(JSON.parse(JSON.stringify(s)));
    SIEGES.forEach((_, i) => expect(back.mini[`siege${i + 1}`]?.stars, `siege${i + 1}`).toBe(2));
  });
});

describe("fortified siege castles (owner Nov 30: defenders start at higher levels)", () => {
  it("every siege gives the defenders a head start, spent on defences before the first push", () => {
    for (const s of SIEGES) expect(s.fortified ?? 0, s.name).toBeGreaterThan(0);
    const s = SIEGES[0]!;
    const plain = createCamp(1, CHAPTER_BY_ID[s.chapter]!, { ...campSetupFromSave(newSave()), reverse: true });
    const c = createCamp(1, CHAPTER_BY_ID[s.chapter]!, siegeSetup(campSetupFromSave(newSave()), s, 0));
    const levels = (k: typeof c) => k.plots.reduce((a, p) => a + p.level, 0);
    expect(levels(c)).toBeGreaterThan(levels(plain));
    expect(c.plots.filter((p) => p.kind === "tower" && p.level > 0).length).toBeGreaterThan(plain.plots.filter((p) => p.kind === "tower" && p.level > 0).length);
  });
});

describe("Daily Siege head start", () => {
  it("every chapter's daily castle starts with defences pre-built", async () => {
    const { dailySiegeFor } = await import("../src/core/dailySiege");
    for (let ch = 1; ch <= 12; ch++) expect(dailySiegeFor("2026-11-30", [ch]).fortified, `ch${ch}`).toBeGreaterThan(0);
  });
});
