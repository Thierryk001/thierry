#!/usr/bin/env python3
"""Turn a creator's texture images into background layers for the Editorial
style (components/Editorial.tsx, PaperGround `lines` and `grit`).

    python3 texture-prep.py lines <blueprint.jpg> <out.png> [--gain 2.2] [--width 1215]
    python3 texture-prep.py grit  <newsprint.jpg> <out.jpg> [--width 1215]

lines: a blueprint or schematic (light lines on a dark ground, or dark lines
  on a light one; detected) becomes white line art on a transparent ground:
  the ground is estimated from the image and dropped, the faint lines are
  crushed away (`--gain` sets how hard), so only the structure is left. The
  component colours it (ink on paper, white on dark).
grit: a newsprint or paper scan becomes a neutral grey grit layer centred on
  mid grey, so a blend adds fibres and print without darkening the frame.

Both are upscaled (Lanczos, a light unsharp) to `--width` and mirror-tiled
down to at least 1920 px, so one file covers a full 1080x1920 frame with no
visible seam. Small source files stay soft; a 2000 px source looks crisper.
Needs numpy and Pillow (the project's .venv Python).
"""
import sys
import numpy as np
from PIL import Image, ImageFilter


def arg(name, default):
    if name in sys.argv:
        return float(sys.argv[sys.argv.index(name) + 1])
    return default


def upscale(im, width):
    h = round(im.height * width / im.width)
    return im.resize((int(width), h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))


def mirror_tile(im, min_h=1920):
    rows = [im]
    flip = False
    while sum(r.height for r in rows) < min_h:
        flip = not flip
        rows.append(im.transpose(Image.FLIP_TOP_BOTTOM) if flip else im)
    out = Image.new(im.mode, (im.width, sum(r.height for r in rows)))
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def lines(src, dst, gain, width):
    g = np.asarray(Image.open(src).convert("L").filter(ImageFilter.MedianFilter(3))).astype(float) / 255  # drop JPEG speckle
    ground = np.median(g)
    light_ground = ground > 0.5
    d = (ground - g) if light_ground else (g - ground)  # how far each pixel is from the ground, towards the lines
    spread = max(1e-3, np.percentile(d, 99.5))
    a = np.clip(d / spread, 0, 1)
    a = np.clip((a - 0.18) * gain, 0, 1)  # crush the faint wash; keep the drawn structure
    alpha = Image.fromarray((a * 255).astype(np.uint8))
    alpha = upscale(alpha, width)
    rgba = Image.new("RGBA", alpha.size, (255, 255, 255, 0))
    rgba.putalpha(alpha)
    out = mirror_tile(rgba)
    out.save(dst)
    print(f"lines: ground {'light' if light_ground else 'dark'} ({ground:.2f}), {out.width}x{out.height} -> {dst}")


def grit(src, dst, width):
    g = np.asarray(Image.open(src).convert("L")).astype(float)
    g = (g - g.mean()) / max(1.0, g.std()) * 38 + 128  # neutral: mean mid grey, a fixed contrast
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    im = mirror_tile(upscale(im, width))
    im.convert("RGB").save(dst, quality=90)
    print(f"grit: {im.width}x{im.height} -> {dst}")


if __name__ == "__main__":
    if len(sys.argv) < 4 or sys.argv[1] not in ("lines", "grit"):
        print(__doc__)
        sys.exit(1)
    mode, src, dst = sys.argv[1:4]
    width = arg("--width", 1215)
    if mode == "lines":
        lines(src, dst, arg("--gain", 2.2), width)
    else:
        grit(src, dst, width)
