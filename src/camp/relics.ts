// Relics: rare run-changing finds. Each Night Mission the King completes turns up one (a relic this run
// doesn't hold yet); every relic ever found goes into the Relic Codex (save.relics), which pays out as it fills.

export type RelicId =
  | "stormboots" | "quicksilver" | "bloodfang" | "phoenix" | "twinstring" | "echocrown"
  | "ironheart" | "huntersmark" | "midas" | "dawnbanner" | "windwalkers" | "lantern";

export interface Relic { id: RelicId; icon: string; name: string; desc: string }

export const RELICS: Relic[] = [
  { id: "stormboots", icon: "⚡", name: "Storm Boots", desc: "Each dash forks lightning into up to 3 nearby foes" },
  { id: "quicksilver", icon: "🪽", name: "Quicksilver Spurs", desc: "Dash recharges 40% faster" },
  { id: "bloodfang", icon: "🦷", name: "Bloodfang", desc: "Every foe your dash strikes heals you 6%" },
  { id: "phoenix", icon: "🪶", name: "Phoenix Feather", desc: "The first time you fall this run, you rise again at once" },
  { id: "twinstring", icon: "🏹", name: "Twin String", desc: "You loose one more arrow with every shot" },
  { id: "echocrown", icon: "👑", name: "Echo Crown", desc: "Your ability recharges 35% faster" },
  { id: "ironheart", icon: "❤️‍🔥", name: "Iron Heart", desc: "+40% health" },
  { id: "huntersmark", icon: "🎯", name: "Hunter's Mark", desc: "You deal +30% damage to elites and bosses" },
  { id: "midas", icon: "🪙", name: "Midas Touch", desc: "Night Missions pay double gold" },
  { id: "dawnbanner", icon: "🚩", name: "Banner of Dawn", desc: "Each Night Mission you complete repairs 8% of the hall" },
  { id: "windwalkers", icon: "🌬️", name: "Wind Walkers", desc: "+15% move speed" },
  { id: "lantern", icon: "🏮", name: "Seer's Lantern", desc: "A Night Mission every night it's allowed, and shrines fill twice as fast" },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r])) as Record<RelicId, Relic>;

/** Codex rewards: gold for each relic found the first time, and a bonus for the full set. */
export const CODEX = { perFind: 40, complete: 500 };

/** The relic a completed mission turns up: hashed from the run seed, night and finds so far (never the run's RNG). */
export function nextRelic(seed: number, wave: number, held: readonly string[]): RelicId | null {
  const pool = RELICS.filter((r) => !held.includes(r.id));
  if (!pool.length) return null;
  let h = (seed * 2246822519 + wave * 3266489917 + held.length * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 15), 2654435761);
  return pool[((h ^ (h >>> 13)) >>> 0) % pool.length]!.id;
}
