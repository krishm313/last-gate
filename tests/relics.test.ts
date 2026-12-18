import { describe, expect, it } from "vitest";
import { createCamp, drainEvents, grantRelic, rollMission, spawnEnemy, step, MISSION, type Camp } from "../src/camp/sim";
import { nextRelic, RELICS } from "../src/camp/relics";
import { CHAPTER_BY_ID } from "../src/core/chapters";
import { newSave, sanitizeSave } from "../src/core/meta";
import { STEP } from "../src/camp/world";

const still = { move: { x: 0, y: 0 } };
function nightCamp(): Camp {
  const c = createCamp(5, CHAPTER_BY_ID[1]!);
  c.wave = 2;
  c.timer = 0.001;
  step(c, still);
  c.queue = [{ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 }];
  drainEvents(c);
  return c;
}

describe("relics", () => {
  it("a run finds each relic at most once, until the set runs out", () => {
    const held: string[] = [];
    for (let i = 0; i < RELICS.length; i++) {
      const r = nextRelic(9, 3 + i, held as never);
      expect(r).not.toBeNull();
      expect(held).not.toContain(r);
      held.push(r!);
    }
    expect(nextRelic(9, 20, held as never)).toBeNull();
  });

  it("a completed mission turns up a relic", () => {
    const c = nightCamp();
    c.mission = { kind: "shrine", state: "active", x: c.hero.x, y: c.hero.y, progress: MISSION.shrineNeed - STEP / 2, foe: 0, follow: false };
    step(c, still);
    expect(c.mission!.state).toBe("done");
    expect(c.relics.length).toBe(1);
    expect(drainEvents(c).some((e) => e.type === "relic")).toBe(true);
  });

  it("stat relics apply at once (Twin String, Iron Heart, Echo Crown, Wind Walkers)", () => {
    const c = nightCamp();
    const ms = c.mods.heroMultishot, hp = c.mods.heroHp, cd = c.abilityCooldown, sp = c.mods.heroSpeed;
    for (const id of ["twinstring", "ironheart", "echocrown", "windwalkers"] as const) grantRelic(c, id);
    grantRelic(c, "twinstring"); // (a second copy does nothing)
    expect(c.mods.heroMultishot).toBe(ms + 1);
    expect(c.mods.heroHp).toBeCloseTo(hp * 1.4);
    expect(c.abilityCooldown).toBeCloseTo(cd * 0.65);
    expect(c.mods.heroSpeed).toBeCloseTo(sp * 1.15);
  });

  it("Phoenix Feather revives the King once", () => {
    const c = nightCamp();
    grantRelic(c, "phoenix");
    c.hero.x = 360; c.hero.y = 800;
    // A tough brute toe to toe with the King, who is down to his last sliver of health.
    spawnEnemy(c, { at: 0, enemy: "brute", hpMult: 200, lane: 0.5 }, { x: 368, y: 800 });
    c.hero.hp = 0.1;
    let rose = false;
    for (let i = 0; i < 6 / STEP && !rose; i++) { step(c, still); rose = drainEvents(c).some((e) => e.type === "phoenix"); }
    expect(rose).toBe(true);
    expect(c.hero.dead).toBe(false);
    expect(c.hero.hp).toBeCloseTo(c.hero.maxHp);
    expect(c.phoenixUsed).toBe(true);
    // The feather is spent: the next lethal blow lands.
    c.hero.hp = 0.1;
    for (let i = 0; i < 6 / STEP && !c.hero.dead; i++) step(c, still);
    expect(c.hero.dead).toBe(true);
  });

  it("Seer's Lantern makes every allowed night a mission night", () => {
    for (let seed = 1; seed < 60; seed++) for (let w = 2; w <= 10; w++) expect(rollMission(seed, w, true, true)).not.toBeNull();
    expect(rollMission(3, 1, true, true)).toBeNull();
    expect(rollMission(3, 4, false, true)).toBeNull();
  });

  it("the Relic Codex survives a save round-trip and drops junk", () => {
    const s = newSave();
    s.relics = ["stormboots", "phoenix", "stormboots"];
    const back = sanitizeSave(JSON.parse(JSON.stringify({ ...s, relics: [...s.relics, 42, "x".repeat(40)] })));
    expect(back.relics).toEqual(["stormboots", "phoenix"]);
  });
});

describe("elite relic drops", () => {
  it("some slain elites drop a relic, most don't", () => {
    let drops = 0;
    for (let k = 0; k < 200; k++) {
      const c = nightCamp();
      const e = spawnEnemy(c, { at: 0, enemy: "footman", hpMult: 1, lane: 0.5 }, { x: 300, y: 300 });
      e.elite = "armored";
      e.id = 1000 + k;
      e.hp = 0;
      step(c, still);
      if (c.relics.length) drops++;
    }
    expect(drops).toBeGreaterThan(4);
    expect(drops).toBeLessThan(35);
  });
});
