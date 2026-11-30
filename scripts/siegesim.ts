/** Siege Lord balance: a simple attacker spends the War Chest as it fills (cycling cards and lanes).
 *  `npx vite-node scripts/siegesim.ts [runs] [chapter] [perm]`, or `SIEGE=n npx vite-node scripts/siegesim.ts [runs]`
 *  to play ladder siege n exactly as the game sets it up (with every earlier siege won). */
import { CHAPTER_BY_ID } from "../src/core/chapters";
import { campBotStep } from "../src/camp/bot";
import { cardOpen, createCamp, deploy, SIEGES, siegeSetup, WAR_CARDS } from "../src/camp/sim";
import { campSetupFromSave } from "../src/camp/meta";
import { newSave, PERMS } from "../src/core/meta";

const runs = Number(process.argv[2] ?? 10);
// (Tuning: WALL / HORDE / PUSHES / INCOME / LEGACY override the ladder siege's own values.)
const env = (k: string) => (process.env[k] !== undefined ? Number(process.env[k]) : undefined);
const base = process.env.SIEGE ? SIEGES[Number(process.env.SIEGE) - 1]! : null;
const ladder = base ? { ...base, wall: env("WALL") ?? base.wall, hordeHp: env("HORDE") ?? base.hordeHp, pushes: env("PUSHES") ?? base.pushes, income: env("INCOME") ?? base.income, legacy: env("LEGACY") ?? base.legacy, fortified: env("FORT") ?? base.fortified } : null;
const chapter = CHAPTER_BY_ID[ladder ? ladder.chapter : Number(process.argv[3] ?? 1)]!;
const perm = ladder ? ladder.perm : Number(process.argv[4] ?? 0);
const won = ladder ? Number(process.env.SIEGE) - 1 : Number(process.argv[5] ?? 0);
const hero = (ladder ? ladder.hero : process.argv[6] ?? "ranger") as "ranger";
const deck = WAR_CARDS.filter((k) => cardOpen(k, won));
const save = newSave();
for (const p of PERMS) if (!p.capstone) save.perms[p.id] = Math.min(p.max, perm);
if (ladder?.legacy) save.perms.legacy = ladder.legacy;
let wins = 0;
const ended: number[] = [];
for (let r = 0; r < runs; r++) {
  const c = createCamp(900 + r, chapter, ladder ? siegeSetup(campSetupFromSave(save, hero), ladder, won) : { ...campSetupFromSave(save, hero), reverse: true, siegesWon: won, hordeHp: Number(process.argv[7] ?? 1), fortified: env("FORT") });
  let k = 0;
  for (let i = 0; i < 60 * 60 * 20 && !c.reverse!.result; i++) {
    // STRAT=focus: a stronger attacker — save a big chest, then one combined wave down the gate lane:
    // a shield screen, wall-breakers behind it, flyers and diggers to slip past.
    if (process.env.STRAT === "focus") {
      if (c.phase === "wave" && c.reverse!.chest >= 60) {
        const order = ["shield", "shield", "ram", "sapper", "brute", "knight", "imp", "bat", "tunneler", "stalker", "footman", "crossbow"];
        for (const id of order) { const card = deck.find((d) => d.id === id); if (card && c.reverse!.chest >= card.cost) deploy(c, card.id, 1); }
        while (c.reverse!.chest >= 3) { const card = deck[k++ % deck.length]!; if (!deploy(c, card.id, 1) && c.reverse!.chest < 8) break; }
      }
      campBotStep(c);
      continue;
    }
    // Save up, then dump the chest down one lane at a time (what a player tends to do).
    if (c.phase === "wave" && c.reverse!.chest >= 24) {
      const lane = k % 3;
      while (c.reverse!.chest >= 3) {
        const card = deck[k % deck.length]!;
        if (!deploy(c, card.id, lane)) { if (c.reverse!.chest < 7) break; }
        k++;
      }
    }
    campBotStep(c);
  }
  if (c.reverse!.result === "win") wins++;
  ended.push(c.reverse!.result === "win" ? c.wave : -Math.round((c.hallHp / c.hallMaxHp) * 100));
}
console.log(`${ladder ? `[${process.env.SIEGE}] ${ladder.name} · ` : ""}siege ch${chapter.id} defenders L${perm} (won ${won}, ${hero}): horde wins ${Math.round((wins / runs) * 100)}%  (win: push taken · loss: -hall%) ${ended.join(",")}`);
