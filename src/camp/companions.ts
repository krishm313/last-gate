// The hero's companion pet and hero-weapon projectiles (phase 9 C9/C10), split out of render.ts (phase 10 B3).
import type { Fx } from "../render/fx";
import type { Camp } from "./sim";
import { drawCreature } from "./creatures";
import { INK, softShadow } from "./art";

/** What these draws need from the renderer. */
export interface CompanionEnv {
  time: number;
  fx: Fx;
  blob(key: string, stops: [number, string][]): HTMLCanvasElement;
  drawBlob(ctx: CanvasRenderingContext2D, b: HTMLCanvasElement, x: number, y: number, rx: number, ry?: number, alpha?: number): void;
}

/** (size: world units per scene unit for the 3D-rendered sprite.) Hound: seconds standing still before it sits, draw scale. Falcon: cruising height over its ground spot (above the
 *  King's coin stack), wingbeat (rad/s), draw scale. */
const HOUND = { sitAfter: 1.2, scale: 1.25, size: 27 };
const FALCON = { alt: 72, beat: 14, scale: 1.25, size: 21 };

export class Companions {
  /** Companion pet, drawn as small vector rigs (the old baked sprites hopped about whole, shadow and all).
   *  Hound: side view with a bounding gallop (front and back legs in pairs), a wagging or streaming tail,
   *  flapping ears; sits down when the King stands still. Falcon: seen from above, heading where it flies,
   *  real wingbeats (wings fold and sweep), glides on the circle over the King, tucks in to stoop. */
  petPrev = { x: 0, y: 0, flip: false, ph: 0, bank: 0, still: 0, head: 0, fetchAt: -9 };
  drawPet(env: CompanionEnv, ctx: CanvasRenderingContext2D, p: NonNullable<Camp["pet"]>): void {
    const pv = this.petPrev;
    const dx = p.x - pv.x, dy = p.y - pv.y;
    const sp = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.15) pv.flip = dx < 0;
    pv.ph += Math.min(sp, 12) * 0.32;
    pv.still = sp > 0.15 ? 0 : pv.still + 1 / 60;
    if (sp > 0.05) pv.head += (((Math.atan2(dy, dx) - pv.head + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.18;
    pv.x = p.x;
    pv.y = p.y;
    if (p.kind === "hound") this.drawHound(env, ctx, p, sp);
    else this.drawFalcon(env, ctx, p);
  }

  private drawHound(env: CompanionEnv, ctx: CanvasRenderingContext2D, p: NonNullable<Camp["pet"]>, sp: number): void {
    const pv = this.petPrev, t = env.time;
    const running = p.moving && sp > 0.15;
    const sit = !running && pv.still > HOUND.sitAfter ? Math.min(1, (pv.still - HOUND.sitAfter) / 0.25) : 0;
    const g = pv.ph; // gait phase
    // The 3D-rendered hound (gallop / stand / sit, its shadow baked in); the vector rig below is the
    // fallback while the atlas loads.
    const anim = running ? "run" : sit > 0.5 ? "sit" : "idle";
    if (drawCreature(ctx, "hound", anim, running ? g / (Math.PI * 2) : t * 0.7, p.x, p.y + 1, HOUND.size, { flip: pv.flip })) {
      if (env.time - pv.fetchAt < 0.45) {
        ctx.fillStyle = "#ffd84a"; ctx.strokeStyle = "#8a5a10"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x + (pv.flip ? -1 : 1) * 17, p.y - 13, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (running && env.fx.particles.length < 400 && Math.abs(Math.sin(g)) < 0.12) env.fx.burst(p.x, p.y + 1, "rgba(200,184,150,0.6)", 1, 22, { max: 0.35, size: 3, gravity: -10, drag: 4 });
      return;
    }
    const bob = running ? -Math.abs(Math.sin(g)) * 2.2 : Math.sin(t * 3) * 0.3;
    softShadow(ctx, p.x, p.y + 1, 15 * HOUND.scale, 4.5 * HOUND.scale, 0.3);
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.scale(pv.flip ? -HOUND.scale : HOUND.scale, HOUND.scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const fur = "#c8894a", dark = "#8a5428", cream = "#f0dcb8";
    // One leg: hip (hx, hy), swing angle, upper colour; paws stay on the ground line.
    const leg = (hx: number, hy: number, a: number, col: string, len = 9): void => {
      const fx = hx + Math.sin(a) * len, fy = hy + Math.cos(a) * len;
      ctx.strokeStyle = INK; ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.ellipse(fx + 0.8, fy, 2.2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    };
    // Bounding gallop: fronts swing together, backs together, half a stride apart.
    const sw = running ? 0.75 : 0;
    const fA = Math.sin(g) * sw, bA = Math.sin(g + Math.PI) * sw;
    const pitch = running ? Math.cos(g) * 0.07 : -0.3 * sit;
    ctx.save();
    // Sitting tips the body up around the hips.
    ctx.translate(-8, -9);
    ctx.rotate(pitch);
    ctx.translate(8, 9);
    // Far legs (darker).
    if (sit < 0.5) leg(-7, -9, bA + 0.15, dark);
    leg(6, -9, fA - 0.12, dark, 9 + sit * 2);
    // Tail: streams back while running, wags otherwise.
    const wag = running ? Math.sin(g * 2) * 0.15 - 0.5 : Math.sin(t * (sit ? 9 : 13)) * 0.55 - 0.2;
    ctx.save();
    ctx.translate(-10, -12);
    ctx.rotate(-Math.PI * 0.75 + wag);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -4, 2, -9); ctx.stroke();
    ctx.strokeStyle = fur; ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
    // Body: tan with a darker saddle and a cream belly.
    ctx.fillStyle = fur; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, -12, 12, 6.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse(-1, -15, 7.5, 2.6, -0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(2, -8.4, 6.5, 2, 0, 0, Math.PI * 2); ctx.fill();
    // Near legs (sitting: the hind leg folds into a haunch under the hips).
    if (sit > 0.5) {
      ctx.fillStyle = fur; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(-6.5, -9.5, 4.6, 3.6, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.ellipse(-3.6, -6.6, 2.4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    } else leg(-7, -9, bA, fur);
    leg(6, -9, fA, fur, 9 + sit * 2);
    // Head: lifts a touch when it sits; ears flap with the stride.
    ctx.save();
    ctx.translate(10, -16 - sit * 2);
    ctx.rotate(-pitch * 0.8 + (running ? Math.sin(g) * 0.06 : Math.sin(t * 1.7) * 0.05));
    ctx.fillStyle = fur; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(5, 1.4, 4, 2.6, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2a1a12";
    ctx.beginPath(); ctx.arc(8.6, 0.8, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1.6, -1.4, 0.9, 0, Math.PI * 2); ctx.fill();
    const ear = running ? -0.6 + Math.sin(g + 1) * 0.35 : -0.15 + Math.sin(t * 2) * 0.05;
    ctx.save();
    ctx.translate(-1.5, -3.5);
    ctx.rotate(ear);
    ctx.fillStyle = dark; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(-1.5, 3, 2.2, 4.2, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Collar with a little gold tag.
    ctx.strokeStyle = "#c8302a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-1, 1, 5, Math.PI * 0.55, Math.PI * 1.05); ctx.stroke();
    ctx.fillStyle = "#ffd84a";
    ctx.beginPath(); ctx.arc(-3.4, 4.8, 1.2, 0, Math.PI * 2); ctx.fill();
    // Just fetched: a coin glints in its mouth for a moment.
    if (env.time - pv.fetchAt < 0.45) {
      ctx.fillStyle = "#ffd84a"; ctx.strokeStyle = "#8a5a10"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(8.2, 3.4, 2.4, 2.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    ctx.restore();
    // Kicked-up dust on each landing of the bound.
    if (running && env.fx.particles.length < 400 && Math.abs(Math.sin(this.petPrev.ph)) < 0.12) env.fx.burst(p.x, p.y + 1, "rgba(200,184,150,0.6)", 1, 22, { max: 0.35, size: 3, gravity: -10, drag: 4 });
  }

  private drawFalcon(env: CompanionEnv, ctx: CanvasRenderingContext2D, p: NonNullable<Camp["pet"]>): void {
    const pv = this.petPrev, t = env.time;
    const diving = p.state === "dive";
    const alt = diving ? 16 : FALCON.alt + Math.sin(t * 1.8) * 3;
    softShadow(ctx, p.x, p.y + 4, diving ? 9 : 7, diving ? 3.2 : 2.4, diving ? 0.3 : 0.16);
    // The 3D-rendered falcon seen from above, turned to its heading (vector fallback below).
    const flaps = !diving && (p.state !== "follow" || Math.sin(t * 0.9) > 0.55);
    if (drawCreature(ctx, "falcon", diving ? "dive" : flaps ? "flap" : "glide", diving ? 0 : flaps ? (t * FALCON.beat) / (Math.PI * 2) : t * 0.6, p.x, p.y - alt, FALCON.size, { rot: pv.head })) {
      if (diving && env.fx.particles.length < 400 && Math.floor(t * 30) % 2 === 0) env.fx.burst(p.x, p.y - alt, "rgba(255,255,255,0.7)", 1, 10, { max: 0.2, size: 2.2, gravity: 0, shape: "dot" });
      return;
    }
    ctx.save();
    ctx.translate(p.x, p.y - alt);
    ctx.rotate(pv.head);
    ctx.scale(FALCON.scale, FALCON.scale);
    // Wingbeat: steady strokes while chasing or returning, long glides with the odd flap on the circle.
    const flapping = diving ? false : p.state !== "follow" || Math.sin(t * 0.9) > 0.55;
    const stroke = flapping ? Math.sin(t * FALCON.beat) : 0.15 + Math.sin(t * 2) * 0.05;
    const span = diving ? 7 : 17 + stroke * 3; // tip reach: shortens on the upstroke (foreshortened)
    const sweep = diving ? -9 : -3 - stroke * 2.5; // tips trail back
    const slate = "#56708e", slateD = "#33445a", cream = "#f2e6cc";
    ctx.lineJoin = "round";
    // Tail fan.
    ctx.fillStyle = slateD; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-5, -1.6); ctx.lineTo(-12.5, -3.6); ctx.quadraticCurveTo(-15, 0, -12.5, 3.6); ctx.lineTo(-5, 1.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wings: broad at the shoulder, tapering to a pointed tip swept back, dark primaries at the end.
    for (const sd of [-1, 1]) {
      const tipX = sweep, tipY = sd * span;
      ctx.fillStyle = slate; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3.5, sd * 1.6);
      ctx.bezierCurveTo(5, sd * span * 0.45, tipX + 4, tipY * 0.9, tipX, tipY); // leading edge
      ctx.bezierCurveTo(tipX - 3, tipY * 0.82, -9, sd * span * 0.5, -5.5, sd * 2.4); // trailing edge
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Primaries: the outer third, darker.
      ctx.save();
      ctx.clip();
      ctx.fillStyle = slateD;
      ctx.beginPath(); ctx.ellipse(tipX, tipY * 0.92, 6, Math.abs(span) * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Body and head: slate back, pale breast, dark "moustache", yellow hooked beak.
    ctx.fillStyle = slate; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.ellipse(1.5, 0, 4, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = slateD; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.arc(7, 0, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f2c443";
    ctx.beginPath(); ctx.moveTo(9.4, -0.9); ctx.lineTo(11.6, 0.4); ctx.lineTo(9.4, 1); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (diving && env.fx.particles.length < 400 && Math.floor(t * 30) % 2 === 0) env.fx.burst(p.x, p.y - alt, "rgba(255,255,255,0.7)", 1, 10, { max: 0.2, size: 2.2, gravity: 0, shape: "dot" });
  }

  /** Hero weapons in flight: a heavy crossbow bolt with a white streak, or a crackling arcane orb. */
  drawWeaponShot(env: CompanionEnv, ctx: CanvasRenderingContext2D, a: { x: number; y: number; angle: number; id: number; weapon?: string }): void {
    ctx.save();
    ctx.translate(a.x, a.y - 8);
    ctx.rotate(a.angle);
    if (a.weapon === "crossbow") {
      // Motion streak, then a short thick bolt: dark shaft, iron head, red vanes.
      const sg = ctx.createLinearGradient(-34, 0, 0, 0);
      sg.addColorStop(0, "rgba(255,255,255,0)");
      sg.addColorStop(1, "rgba(255,255,255,0.75)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.strokeStyle = "#6a4a2a";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = "#c8ccd4";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(5, -3.6); ctx.lineTo(5, 3.6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#c8302a";
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-7, -4); ctx.lineTo(-5, 0); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill();
    } else {
      // Arcane orb: a violet comet tail, a bright core and a crackle of sparks.
      ctx.globalCompositeOperation = "lighter";
      for (let i = 4; i >= 1; i--) env.drawBlob(ctx, env.blob("orbglow", [[0, "rgba(200,150,255,0.95)"], [1, "rgba(120,60,255,0)"]]), -i * 6, 0, 9 - i, 8 - i, 0.22 * (5 - i));
      env.drawBlob(ctx, env.blob("orbglow", [[0, "rgba(200,150,255,0.95)"], [1, "rgba(120,60,255,0)"]]), 0, 0, 16, 16, 0.8);
      ctx.globalCompositeOperation = "source-over";
      // Core: a white-hot centre fading through lilac to violet (no hard outline — it's light, not a disc),
      // with two motes circling it.
      const core = ctx.createRadialGradient(-1, -1, 0.3, 0, 0, 5.4);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.45, "#e6d4ff");
      core.addColorStop(1, "rgba(140,80,255,0.15)");
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f4ecff";
      for (let k = 0; k < 2; k++) {
        const ang = env.time * 14 + a.id + k * Math.PI;
        ctx.beginPath(); ctx.arc(Math.cos(ang) * 7.5, Math.sin(ang) * 3.2, 1.1, 0, Math.PI * 2); ctx.fill();
      }
      if (env.fx.particles.length < 400 && Math.floor(env.time * 30 + a.id) % 3 === 0) {
        ctx.restore();
        env.fx.burst(a.x, a.y - 8, "#c8a0ff", 1, 40, { max: 0.3, size: 2, gravity: 0, shape: "dot" });
        return;
      }
    }
    ctx.restore();
  }
}
