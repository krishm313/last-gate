// 3D-rendered creatures (hound, chicken, falcon, kite): frames from src/lookdev/creaturegen.ts,
// packed by scripts/pack_creatures.py into one atlas. Each draw places the creature's anchor (feet for
// walkers, body for flyers) on (x, y).
import { CREATURE_ATLAS } from "./creatureAtlas";

let img: HTMLImageElement | null = null;
function atlas(): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  if (!img) {
    img = new Image();
    img.src = "./sprites/anim/creatures.webp";
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/**
 * Draw `creature`'s `anim` at cycle position `u` (0..1, wraps; or pass a whole frame index via `frame`).
 * `size`: world units per scene unit (≈ 10 is true scale with the props). `flip` mirrors (walkers face
 * +x in the render); `rot` turns about the anchor (flyers seen from above face +x). Returns false
 * until the atlas has loaded, so callers can fall back to their own drawing.
 */
export function drawCreature(ctx: CanvasRenderingContext2D, creature: string, anim: string, u: number, x: number, y: number, size: number, opts: { flip?: boolean; rot?: number; frame?: number; alpha?: number } = {}): boolean {
  const a = CREATURE_ATLAS[creature];
  const row = a?.anims[anim];
  const im = atlas();
  if (!a || !row || !im) return false;
  const n = row[1];
  const f = opts.frame !== undefined ? ((opts.frame % n) + n) % n : Math.floor((((u % 1) + 1) % 1) * n) % n;
  const k = size / a.unit;
  ctx.save();
  ctx.translate(x, y);
  if (opts.rot) ctx.rotate(opts.rot);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
  ctx.drawImage(im, f * a.w, row[0], a.w, a.h, -a.fx * k, -a.fy * k, a.w * k, a.h * k);
  ctx.restore();
  return true;
}
