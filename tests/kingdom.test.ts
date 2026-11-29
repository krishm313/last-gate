import { describe, expect, it } from "vitest";
import { newSave } from "../src/core/meta";
import { kingdomProgress } from "../src/ui/kingdom";
import { CHAPTERS } from "../src/core/chapters";

describe("C11 kingdom view", () => {
  it("grows one landmark per chapter cleared and always names the next", () => {
    const s = newSave();
    const p0 = kingdomProgress(s);
    expect(p0.raised).toBe(1); // the starting archer towers
    expect(p0.next?.name).toBe("Lumber Camp");
    s.stars[1] = 3;
    s.stars[2] = 1;
    const p2 = kingdomProgress(s);
    expect(p2.raised).toBe(3);
    expect(p2.next?.name).toBe("Forge");
    for (const ch of CHAPTERS) s.stars[ch.id] = 3;
    const all = kingdomProgress(s);
    expect(all.raised).toBe(all.total);
    expect(all.next).toBeNull();
  });
});

describe("kingdom card layout", () => {
  it("has a horizon flag spot for every War Banner, all on the card", async () => {
    const { KINGDOM_FLAG_X, KINGDOM_W } = await import("../src/ui/kingdom");
    const { CONQUEST_BANNERS } = await import("../src/core/conquest");
    expect(KINGDOM_FLAG_X.length).toBeGreaterThanOrEqual(CONQUEST_BANNERS.length);
    for (const x of KINGDOM_FLAG_X) { expect(x).toBeGreaterThan(8); expect(x).toBeLessThan(KINGDOM_W - 8); }
    expect(new Set(KINGDOM_FLAG_X).size).toBe(KINGDOM_FLAG_X.length);
  });
  it("every campaign chapter raises a landmark", async () => {
    const { LANDMARK_CHAPTERS } = await import("../src/ui/kingdom");
    for (const ch of CHAPTERS) expect(LANDMARK_CHAPTERS, `chapter ${ch.id}`).toContain(ch.id);
  });
});
