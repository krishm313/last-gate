"""Per-boss looks from the one animated boss sheet (static/sprites/anim/boss_anim.webp).

Each boss is a gradient map of the sheet: every pixel's luminance picks a colour along that boss's
shadow → mid → highlight ramp (so the painted shading and detail survive), blended with a little of
the source colour. The loincloth / cape (strongly saturated reds — a clean mask) gets its own colour,
and the pale baked light patch at the feet is left alone. Same frames, so every walk / attack / hit /
death pose comes for free.  Usage: python3 scripts/anim/bosses.py [ids…] → anim/boss_<id>.webp
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
A = os.path.join(ROOT, "static", "sprites", "anim") + os.sep
LUM = np.array([0.299, 0.587, 0.114], np.float32)
CELL_H = 200

def hexrgb(h): return np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], np.float32) / 255

# id: (shadow, mid, highlight, cloth, keep, cloth_glow) — keep = share of the source colour kept.
LOOKS = {
    "troll":          (0x1c2414, 0x5e7a3e, 0xc8d898, 0x5a4428, 0.15, False),
    "warlord":        (0x0c0c12, 0x46424e, 0xd8ccc4, 0xc01818, 0.12, False),
    "golem":          (0x1a1c1e, 0x6e706c, 0xdcdcd0, 0x4a7a3a, 0.08, False),
    "colossus":       (0x24160a, 0x9a6a2c, 0xffe0a0, 0x203070, 0.12, False),
    "magma":          (0x0a0606, 0x40302c, 0xffa040, 0xff8a1a, 0.0, True),
    "drowned":        (0x0c1c1c, 0x4a807a, 0xc8f0e0, 0x2a6a4a, 0.08, False),
    "bloodlord":      (0x1a0c14, 0x7a6070, 0xfff0f0, 0xd0102a, 0.05, False),
    "thundergiant":   (0x101624, 0x5a6c94, 0xe0e8ff, 0xf0c030, 0.08, False),
    "jadegeneral":    (0x0a1c14, 0x3e7a5a, 0xe8e0b8, 0x30a070, 0.3, False),
    "crimsongeneral": (0x2a0808, 0xa03a30, 0xffd8b0, 0xe8b030, 0.1, False),
}
# Other sheets this tool maps: output name → (source sheet, look). The Knight / Shield elites get
# real walk / attack / death frames from the horned footman's sheet, in steel and red.
EXTRA = {
    "knight_anim": ("horde_horned", (0x101218, 0x6c7280, 0xf0f2f8, 0xc01c1c, 0.45, False)),
}

def build(bid):
    src, look, out_name = ("boss_anim", LOOKS[bid], f"boss_{bid}") if bid in LOOKS else (EXTRA[bid][0], EXTRA[bid][1], bid)
    sh, md, hi, cl, keep, cglow = look
    im = np.asarray(Image.open(A + src + ".webp").convert("RGBA"), np.float32) / 255
    rgb, a = im[..., :3], im[..., 3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1e-4)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    l = rgb @ LUM
    sm = lambda x, e0, e1: np.clip((x - e0) / (e1 - e0), 0, 1)
    solid = a > 0.02
    lo, hi_l = np.percentile(l[a > 0.6], 1), np.percentile(l[a > 0.6], 99.5)
    t = np.clip((l - lo) / (hi_l - lo), 0, 1)[..., None]
    S, M, H = hexrgb(sh), hexrgb(md), hexrgb(hi)
    ramp = np.where(t < 0.5, S + (M - S) * (t / 0.5), M + (H - M) * ((t - 0.5) / 0.5))
    new = ramp * (1 - keep) + rgb * keep
    raw = sm(sat, 0.4, 0.54) * (((hue < 14) | (hue > 336)).astype(np.float32)) * (a > 0.6)
    # Smooth the mask (blur, then a soft threshold) so stray reddish skin pixels don't speckle.
    m = Image.fromarray(((raw > 0.5) * 255).astype(np.uint8))
    # Opening (erode, then dilate wider) keeps only the big cloth areas — loincloth and cape — and
    # drops the small reddish islands in the skin; the result gates the soft mask.
    big = np.asarray(m.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.5)), np.float32) / 255
    bl = np.asarray(Image.fromarray((raw * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
    cloth = (sm(bl, 0.25, 0.5) * sm(big, 0.2, 0.6))[..., None]
    C = hexrgb(cl)
    clothc = np.clip(C * (l / 0.4)[..., None] ** 0.85, 0, 1)
    if cglow: clothc = np.clip(clothc * 1.25 + np.array([0.15, 0.05, 0]), 0, 1)
    new = new * (1 - cloth) + clothc * cloth
    # The pale light patch baked under the feet (bottom of each cell, light and unsaturated).
    yy = (np.arange(im.shape[0]) % CELL_H)[:, None] * np.ones((1, im.shape[1]))
    patch = ((yy > CELL_H * 0.86) & (l > 0.55) & (sat < 0.25))[..., None]
    out = np.where(patch | ~solid[..., None], rgb, new)
    Image.fromarray((np.dstack([np.clip(out, 0, 1), a]) * 255).astype(np.uint8), "RGBA").save(A + out_name + ".webp", quality=82, method=6)
    print(out_name)

if __name__ == "__main__":
    for bid in sys.argv[1:] or [*LOOKS, *EXTRA]: build(bid)
