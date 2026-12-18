import { describe, expect, it } from "vitest";
import { createCamp, drainEvents, spawnEnemy, step, DASH, type Camp } from "../src/camp/sim";
import { CHAPTER_BY_ID } from "../src/core/chapters";
import { STEP, WALL_Y } from "../src/camp/world";

const still = { move: { x: 0, y: 0 } };
function nightCamp(): Camp {
  const c = createCamp(3, CHAPTER_BY_ID[1]!);
  c.wave = 2;
  c.timer = 0.001;
  step(c, still);
  c.mission = null;
  c.enemies.length = 0;
  c.queue = [{ at: 999, enemy: "footman", hpMult: 1, lane: 0.5 }];
  drainEvents(c);
  return c;
}

describe("dash-strike", () => {
  it("lunges about DASH.dist the way the King walks, then recharges", () => {
    const c = nightCamp();
    c.hero.x = 200; c.hero.y = WALL_Y + 200;
    step(c, { move: { x: 1, y: 0 }, dash: true });
    for (let i = 0; i < DASH.time / STEP + 2; i++) step(c, still);
    expect(c.hero.x - 200).toBeGreaterThan(DASH.dist * 0.9);
    expect(c.hero.x - 200).toBeLessThan(DASH.dist * 1.15);
    expect(c.hero.dashCd).toBeGreaterThan(0);
    // A second press while recharging does nothing.
    const x = c.hero.x;
    step(c, { move: { x: 1, y: 0 }, dash: true });
    expect(c.hero.dashT).toBe(0);
    expect(c.hero.x - x).toBeLessThan(DASH.dist * 0.2);
  });

  it("strikes each foe on the path once, as the King's own blow", () => {
    const c = nightCamp();
    c.hero.x = 200; c.hero.y = WALL_Y + 200;
    const e = spawnEnemy(c, { at: 0, enemy: "brute", hpMult: 3, lane: 0.5 }, { x: 260, y: WALL_Y + 200 });
    const hp0 = e.hp;
    step(c, { move: { x: 1, y: 0 }, dash: true });
    for (let i = 0; i < DASH.time / STEP + 2; i++) step(c, still);
    const hits = drainEvents(c).filter((ev) => ev.type === "dashHit");
    expect(hits.length).toBe(1);
    expect(e.hp).toBeLessThan(hp0);
  });

  it("leaves the King untouchable mid-lunge", () => {
    const c = nightCamp();
    c.hero.x = 200; c.hero.y = WALL_Y + 200;
    step(c, { move: { x: 1, y: 0 }, dash: true });
    const hp = c.hero.hp;
    // (Damage arrives through the sim's own hero-damage path: a foe striking him mid-dash.)
    const e = spawnEnemy(c, { at: 0, enemy: "footman", hpMult: 50, lane: 0.5 }, { x: c.hero.x + 6, y: c.hero.y });
    e.attackTimer = 0;
    step(c, still);
    expect(c.hero.dashT).toBeGreaterThan(0);
    expect(c.hero.hp).toBe(hp);
  });
});
