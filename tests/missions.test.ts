import { describe, expect, it } from "vitest";
import { createCamp, drainEvents, rollMission, spawnEnemy, step, MISSION, type Camp, type Mission } from "../src/camp/sim";
import { CHAPTER_BY_ID } from "../src/core/chapters";
import { STEP, WALL_Y } from "../src/camp/world";

const still = { move: { x: 0, y: 0 } };
/** A camp mid-night (night 3) with the given mission forced in. */
function night(kind: Mission["kind"], at = { x: 300, y: 400 }): Camp {
  const c = createCamp(7, CHAPTER_BY_ID[1]!);
  c.wave = 2;
  c.timer = 0.001;
  step(c, still);
  expect(c.phase).toBe("wave");
  c.mission = { kind, state: "active", x: at.x, y: at.y, progress: 0, foe: 0, follow: false };
  c.abilityCharge = 0;
  drainEvents(c);
  return c;
}
const run = (c: Camp, secs: number, move = still) => { for (let i = 0; i < secs / STEP; i++) step(c, move); };

describe("night missions", () => {
  it("roll deterministically on most eligible nights, never on night 1 or when not allowed", () => {
    let n = 0, total = 0;
    const kinds = new Set<string>();
    for (let seed = 1; seed < 300; seed++)
      for (let w = 2; w <= 10; w++) {
        const k = rollMission(seed, w, true);
        expect(rollMission(seed, w, true)).toBe(k);
        expect(rollMission(seed, w, false)).toBeNull();
        total++;
        if (k) { n++; kinds.add(k); }
      }
    for (let seed = 1; seed < 100; seed++) expect(rollMission(seed, 1, true)).toBeNull();
    expect(n / total).toBeGreaterThan(MISSION.chance - 0.06);
    expect(n / total).toBeLessThan(MISSION.chance + 0.06);
    expect([...kinds].sort()).toEqual(["escort", "hunt", "rescue", "shrine"]);
  });

  it("shrine: holding the ring for long enough pays out and charges the ability", () => {
    const c = night("shrine");
    c.hero.x = 300; c.hero.y = 400;
    c.enemies.length = 0; c.queue.length = 0;
    c.queue.push({ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 }); // keep the night going
    run(c, MISSION.shrineNeed + 0.5);
    expect(c.mission!.state).toBe("done");
    expect(c.abilityCharge).toBe(1);
    expect(c.missionsDone).toBe(1);
    expect(drainEvents(c).some((e) => e.type === "mission" && e.action === "done" && (e.gold ?? 0) === MISSION.gold(c.wave))).toBe(true);
  });

  it("shrine: standing beside the ring (outside its ground ellipse) does nothing", () => {
    const c = night("shrine");
    c.hero.x = 300; c.hero.y = 400 + MISSION.shrineR * 0.7; // inside a circle of radius R, outside the ellipse
    c.queue.push({ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 });
    run(c, 2);
    expect(c.mission!.progress).toBe(0);
  });

  it("hunt: a marked Champion comes out (never elite); his fall completes the hunt", () => {
    const c = night("hunt");
    c.waveTime = MISSION.huntAt;
    step(c, still);
    const e = c.enemies.find((o) => o.id === c.mission!.foe)!;
    expect(e).toBeDefined();
    expect(e.marked).toBe(true);
    expect(e.elite).toBeUndefined();
    e.hp = 0;
    step(c, still);
    expect(c.mission!.state).toBe("done");
    expect(c.abilityCharge).toBe(1);
  });

  it("hunt fails when the Champion reaches the wall (and he fights on unwarded)", () => {
    const c = night("hunt");
    c.waveTime = MISSION.huntAt;
    step(c, still);
    const e = c.enemies.find((o) => o.id === c.mission!.foe)!;
    e.attacking = true;
    step(c, still);
    expect(c.mission!.state).toBe("failed");
    expect(e.marked).toBe(false);
  });

  it("rescue: the villager follows the King and is saved once through the gate", () => {
    const c = night("rescue", { x: 360, y: WALL_Y - 120 });
    c.queue.push({ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 });
    c.enemies.length = 0;
    c.hero.x = 360; c.hero.y = WALL_Y - 120;
    step(c, still);
    expect(c.mission!.follow).toBe(true);
    // Walk back down through the gate.
    for (let i = 0; i < 6 / STEP && c.mission!.state === "active"; i++) step(c, { move: { x: 0, y: 1 } });
    expect(c.mission!.state).toBe("done");
  });

  it("rescue fails if nobody comes before the villager flees", () => {
    const c = night("rescue", { x: 100, y: 300 });
    c.queue.push({ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 });
    c.hero.x = 600; c.hero.y = WALL_Y + 200;
    run(c, MISSION.rescueFlee + 0.5);
    expect(c.mission!.state).toBe("failed");
  });
});

describe("escort mission", () => {
  it("the cart only rolls with the King beside it, and is delivered through the gate", () => {
    const c = night("escort", { x: 200, y: WALL_Y - 160 });
    c.mission!.hp = MISSION.cartHp;
    c.enemies.length = 0;
    c.queue = [{ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 }];
    c.hero.x = 600; c.hero.y = WALL_Y + 200;
    run(c, 2);
    expect(c.mission!.x).toBe(200); // left alone: it stays put
    for (let i = 0; i < 40 / STEP && c.mission!.state === "active"; i++) {
      // Walk alongside (the hero keeps to the cart's flank, through the gate when it does).
      c.hero.x = c.mission!.x + 10;
      c.hero.y = c.mission!.y;
      step(c, still);
    }
    expect(c.mission!.state).toBe("done");
  });

  it("foes beside the cart smash it", () => {
    const c = night("escort", { x: 200, y: WALL_Y - 160 });
    c.mission!.hp = 5;
    c.queue = [{ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 }];
    c.enemies.length = 0;
    spawnEnemy(c, { at: 0, enemy: "brute", hpMult: 100, lane: 0.5 }, { x: 205, y: WALL_Y - 160 });
    run(c, 3);
    expect(c.mission!.state).toBe("failed");
  });
});
