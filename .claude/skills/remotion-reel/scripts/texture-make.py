#!/usr/bin/env python3
"""Draw the Editorial style's background textures from scratch, in code, so
a creator with no texture images still gets a layered ground (and the
results are theirs to use anywhere).

    python3 texture-make.py lines <out.png> [--seed 7]
    python3 texture-make.py grit  <out.jpg> [--seed 7]

lines: architectural line art (two floor plans, one turned, rooms with
  double walls, door swings, windows, stairs, column bubbles, dimension
  lines with figures, a faint grid) as white on transparent, the same format
  as `texture-prep.py lines`.
grit: a worn newsprint scan (justified columns of print, headlines, a
  photo block, folds, fibres, blotches, grain) as neutral grey, the same
  format as `texture-prep.py grit`.

Both come out 1260 x 2040, enough for a full 1080x1920 frame plus the
ground's drift. A different --seed draws a different sheet. Needs numpy and
Pillow (the project's .venv Python).
"""
import math
import sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 1260, 2040
S = 2  # supersampling for clean anti-aliased lines


def font(px):
    for path in ("/System/Library/Fonts/Supplemental/Arial Narrow.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf",
                 "/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                 "C:/Windows/Fonts/arialn.ttf", "C:/Windows/Fonts/arial.ttf"):
        try:
            return ImageFont.truetype(path, px)
        except OSError:
            continue
    return ImageFont.load_default(size=px)


# --- line art ------------------------------------------------------------------------
def split_rooms(rng, box, depth=0, out=None):
    """Cut a rectangle into rooms (a loose BSP), like a floor plan."""
    out = [] if out is None else out
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    if depth > 5 or (w < 280 * S and h < 280 * S) or (depth > 2 and rng.random() < 0.18):
        out.append(box)
        return out
    if w > h * rng.uniform(0.8, 1.3):
        c = x0 + int(w * rng.uniform(0.32, 0.68))
        split_rooms(rng, (x0, y0, c, y1), depth + 1, out)
        split_rooms(rng, (c, y0, x1, y1), depth + 1, out)
    else:
        c = y0 + int(h * rng.uniform(0.32, 0.68))
        split_rooms(rng, (x0, y0, x1, c), depth + 1, out)
        split_rooms(rng, (x0, c, x1, y1), depth + 1, out)
    return out


def wall(d, a, b, t, v=255, wt=3):
    """A double-line wall from a to b, t apart."""
    (ax, ay), (bx, by) = a, b
    if ax == bx:
        d.line([(ax - t / 2, ay), (bx - t / 2, by)], fill=v, width=wt * S)
        d.line([(ax + t / 2, ay), (bx + t / 2, by)], fill=v, width=wt * S)
    else:
        d.line([(ax, ay - t / 2), (bx, by - t / 2)], fill=v, width=wt * S)
        d.line([(ax, ay + t / 2), (bx, by + t / 2)], fill=v, width=wt * S)


def plan(rng, size, strength=255, wt=6):
    pw, ph = size
    im = Image.new("L", size, 0)
    d = ImageDraw.Draw(im)
    m = 170 * S
    outer = (m, m, pw - m, ph - m)
    rooms = split_rooms(rng, outer)
    t = 16 * S
    fig = font(22 * S)
    # walls, with door gaps and swings
    seen = set()
    for (x0, y0, x1, y1) in rooms:
        for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x0, y1), (x1, y1)), ((x0, y0), (x0, y1))):
            key = (min(a, b), max(a, b))
            if key in seen:
                continue
            seen.add(key)
            length = abs(b[0] - a[0]) + abs(b[1] - a[1])
            if length > 260 * S and rng.random() < 0.7:
                g0 = rng.uniform(0.2, 0.6)
                gw = 80 * S / length
                horiz = a[1] == b[1]
                p = lambda u: (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
                wall(d, a, p(g0), t, strength, wt)
                wall(d, p(g0 + gw), b, t, strength, wt)
                hx, hy = p(g0)
                r = 80 * S
                if horiz:
                    d.arc([hx - r, hy - r, hx + r, hy + r], 0, 90, fill=strength, width=4 * S)
                    d.line([(hx, hy), (hx, hy + r)], fill=strength, width=4 * S)
                else:
                    d.arc([hx - r, hy - r, hx + r, hy + r], 270, 360, fill=strength, width=4 * S)
                    d.line([(hx, hy), (hx + r, hy)], fill=strength, width=4 * S)
            else:
                wall(d, a, b, t, strength, wt)
    # furniture and hatching, thin, in some rooms
    thin = int(strength * 0.75)
    for (x0, y0, x1, y1) in rooms:
        cx, cy, rw, rh = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
        r = rng.random()
        if r < 0.3 and min(rw, rh) > 200 * S:  # a round table and chairs
            tr = min(rw, rh) * 0.14
            d.ellipse([cx - tr, cy - tr, cx + tr, cy + tr], outline=thin, width=2 * S)
            for k in range(6):
                a = k * math.pi / 3
                ox, oy = cx + math.cos(a) * tr * 1.55, cy + math.sin(a) * tr * 1.55
                d.ellipse([ox - tr * 0.32, oy - tr * 0.32, ox + tr * 0.32, oy + tr * 0.32], outline=thin, width=2 * S)
        elif r < 0.5 and min(rw, rh) > 180 * S:  # a bed or desk against a wall
            bw, bh = rw * 0.45, rh * 0.35
            d.rectangle([x0 + 24 * S, y0 + 24 * S, x0 + 24 * S + bw, y0 + 24 * S + bh], outline=thin, width=2 * S)
            d.line([(x0 + 24 * S, y0 + 24 * S + bh * 0.3), (x0 + 24 * S + bw, y0 + 24 * S + bh * 0.3)], fill=thin, width=2 * S)
        elif r < 0.62:  # hatching
            step = 16 * S
            for k in range(int((rw + rh) / step)):
                o = k * step
                d.line([(x0 + max(0, o - rh), y0 + min(o, rh)), (x0 + min(o, rw), y0 + max(0, o - rw))], fill=int(strength * 0.45), width=2 * S)
    # stairs in one room, windows on the outer wall
    sx0, sy0, sx1, sy1 = rooms[int(rng.integers(len(rooms)))]
    sw = min(sx1 - sx0, 220 * S)
    for k in range(12):
        y = sy0 + 30 * S + k * 24 * S
        if y > sy1 - 30 * S:
            break
        d.line([(sx0 + 30 * S, y), (sx0 + 30 * S + sw - 60 * S, y)], fill=strength, width=4 * S)
    d.line([(sx0 + 30 * S + (sw - 60 * S) / 2, sy0 + 30 * S), (sx0 + 30 * S + (sw - 60 * S) / 2, min(sy1 - 30 * S, sy0 + 300 * S))], fill=strength, width=4 * S)
    for k in range(int(rng.integers(5, 9))):
        x = rng.uniform(outer[0] + 80 * S, outer[2] - 160 * S)
        for off in (-t / 2, 0, t / 2):
            d.line([(x, outer[1] + off), (x + 110 * S, outer[1] + off)], fill=strength, width=2 * S)
    # column bubbles and dimension lines along the top and the left
    for i, x in enumerate(np.linspace(outer[0], outer[2], int(rng.integers(5, 8)))):
        d.line([(x, outer[1] - 110 * S), (x, outer[1])], fill=int(strength * 0.7), width=2 * S)
        d.ellipse([x - 24 * S, outer[1] - 160 * S, x + 24 * S, outer[1] - 112 * S], outline=strength, width=4 * S)
        d.text((x, outer[1] - 136 * S), str(i + 1), fill=strength, font=fig, anchor="mm")
    xs = sorted({r[0] for r in rooms} | {outer[2]})
    yd = outer[1] - 60 * S
    d.line([(xs[0], yd), (xs[-1], yd)], fill=strength, width=4 * S)
    for a, b in zip(xs, xs[1:]):
        d.line([(a - 10 * S, yd + 10 * S), (a + 10 * S, yd - 10 * S)], fill=strength, width=4 * S)
        if b - a > 130 * S:  # a figure only where it fits
            d.text(((a + b) / 2, yd - 18 * S), str(int(round((b - a) / S / 10) * 100)), fill=strength, font=fig, anchor="mm")
    ys = sorted({r[1] for r in rooms} | {outer[3]})
    xd = outer[0] - 60 * S
    d.line([(xd, ys[0]), (xd, ys[-1])], fill=strength, width=4 * S)
    for a in ys:
        d.line([(xd - 10 * S, a + 10 * S), (xd + 10 * S, a - 10 * S)], fill=strength, width=4 * S)
    # a level mark in a box
    lx, ly = rng.uniform(outer[0] + 200 * S, outer[2] - 300 * S), rng.uniform(outer[1] + 200 * S, outer[3] - 200 * S)
    d.rectangle([lx, ly, lx + 150 * S, ly + 44 * S], outline=strength, width=4 * S)
    d.text((lx + 75 * S, ly + 22 * S), f"+{rng.integers(1, 9)}.{rng.integers(0, 10)}00", fill=strength, font=fig, anchor="mm")
    return im


def lines(out, seed):
    rng = np.random.default_rng(seed)
    big = (W * S, H * S)
    im = Image.new("L", big, 0)
    d = ImageDraw.Draw(im)
    for x in range(0, big[0], 64 * S):  # a faint construction grid
        d.line([(x, 0), (x, big[1])], fill=50, width=2 * S)
    for y in range(0, big[1], 64 * S):
        d.line([(0, y), (big[0], y)], fill=50, width=2 * S)
    # a second sheet, turned, lighter, as if two drawings were laid over each other
    def turned(strength, wt, ang, scale):
        sheet = plan(rng, (int(big[0] * scale), int(big[1] * scale * 0.85)), strength, wt).rotate(ang, resample=Image.BICUBIC, expand=False)
        tw, th = sheet.size
        cx, cy = (tw - big[0]) // 2, max(0, (th - big[1]) // 2)
        out = Image.new("L", big, 0)
        out.paste(sheet.crop((cx, cy, cx + big[0], cy + min(big[1], th))), (0, 0))
        return out
    a = turned(205, 6, rng.uniform(8, 14) * rng.choice([-1, 1]), 1.25)
    im = ImageChops.lighter(im, a)
    im = ImageChops.lighter(im, turned(130, 4, rng.uniform(28, 40), 1.5))
    im = ImageChops.lighter(im, turned(80, 2, rng.uniform(-22, -12), 1.7))
    # long sight lines across the sheet
    d = ImageDraw.Draw(im)
    for _ in range(5):
        y = rng.uniform(0, big[1])
        ang = math.radians(rng.uniform(-40, 40))
        d.line([(0, y), (big[0], y + math.tan(ang) * big[0])], fill=90, width=1 * S)
    alpha = im.resize((W, H), Image.LANCZOS)
    rgba = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    rgba.putalpha(alpha)
    rgba.save(out)
    print(f"lines: {W}x{H} -> {out}")


# --- newsprint ------------------------------------------------------------------------
def noise(rng, w, h, cell):
    g = rng.random((h // cell + 2, w // cell + 2))
    return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((w + cell, h + cell), Image.BICUBIC), dtype=float)[:h, :w] / 255


def grit(out, seed):
    rng = np.random.default_rng(seed)
    paper = Image.new("L", (W, H), 205)
    d = ImageDraw.Draw(paper)
    # the page: justified columns of print, a few headlines, a photo block
    cols, gutter, top = 5, 26, 40
    cw = (W - 2 * 40 - (cols - 1) * gutter) / cols
    for c in range(cols):
        x0 = 40 + c * (cw + gutter)
        y = top
        while y < H - 40:
            r = rng.random()
            if r < 0.05:  # a headline
                hh = int(rng.integers(26, 44))
                for k in range(int(rng.integers(1, 3))):
                    d.rectangle([x0, y, x0 + cw * rng.uniform(0.6, 1.0), y + hh], fill=int(rng.integers(40, 80)))
                    y += hh + 10
                y += 14
            elif r < 0.065 and y < H - 400:  # a photo block: a soft halftone-grey patch
                ph = int(rng.integers(180, 320))
                for k in range(0, ph, 5):  # halftone rows, not a flat box
                    d.line([(x0, y + k), (x0 + cw, y + k)], fill=int(rng.integers(120, 175)), width=2)
                y += ph + 18
            else:  # a paragraph of text lines made of word blocks
                for _ in range(int(rng.integers(6, 18))):
                    x = x0
                    while x < x0 + cw - 8:
                        wl = rng.uniform(10, 46)
                        d.rectangle([x, y, min(x + wl, x0 + cw), y + 6], fill=int(rng.integers(85, 140)))
                        x += wl + rng.uniform(4, 8)
                    y += 13
                y += 12
        if c < cols - 1:  # column rules
            xr = x0 + cw + gutter / 2
            d.line([(xr, top), (xr, H - 40)], fill=120, width=1)
    page = np.asarray(paper.filter(ImageFilter.GaussianBlur(1.5)), dtype=float)
    # wear: the print fades and breaks up in blotches, the paper is uneven
    wear = noise(rng, W, H, 140) * 0.6 + noise(rng, W, H, 40) * 0.4
    fade = np.clip((wear - 0.38) * 1.7, 0, 1)
    page = 205 - (205 - page) * (0.1 + 0.9 * fade)
    page += (noise(rng, W, H, 220) - 0.5) * 70 + (noise(rng, W, H, 18) - 0.5) * 18
    stain = noise(rng, W, H, 320)
    page -= np.clip((stain - 0.62) * 4, 0, 1) * 55  # water stains and dirt
    # folds: a crease across and one down, a light ridge with a shadow beside it
    yy, xx = np.mgrid[0:H, 0:W]
    for fx in (W * rng.uniform(0.45, 0.55),):
        page += 22 * np.exp(-((xx - fx) / 3) ** 2) - 16 * np.exp(-((xx - fx - 5) / 4) ** 2)
    for fy in (H * rng.uniform(0.32, 0.4), H * rng.uniform(0.66, 0.74)):
        page += 20 * np.exp(-((yy - fy) / 3) ** 2) - 14 * np.exp(-((yy - fy - 5) / 4) ** 2)
    im = Image.fromarray(np.clip(page, 0, 255).astype(np.uint8))
    # fibres and specks
    d = ImageDraw.Draw(im)
    for _ in range(900):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        a = rng.uniform(0, math.pi)
        l = rng.uniform(6, 26)
        d.line([(x, y), (x + math.cos(a) * l, y + math.sin(a) * l)], fill=int(rng.integers(150, 240)), width=1)
    for _ in range(1100):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        r = rng.uniform(0.5, 1.5)
        d.ellipse([x - r, y - r, x + r, y + r], fill=int(rng.integers(90, 170)))
    g = np.asarray(im, dtype=float)
    g += rng.normal(0, 7, g.shape)  # grain
    g = (g - g.mean()) / max(1.0, g.std()) * 38 + 128  # neutral, like texture-prep.py grit
    Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).convert("RGB").save(out, quality=90)
    print(f"grit: {W}x{H} -> {out}")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("lines", "grit"):
        print(__doc__)
        sys.exit(1)
    seed = int(sys.argv[sys.argv.index("--seed") + 1]) if "--seed" in sys.argv else 7
    (lines if sys.argv[1] == "lines" else grit)(sys.argv[2], seed)
