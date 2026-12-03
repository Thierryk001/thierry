#!/usr/bin/env python3
"""Turn downloaded real images into exhibits (references/real-assets.md).

  cutout.py object in.jpg out.png [--crop x0,y0,x1,y1] [--thresh 38] [--max-h 1000] [--color]
      An object photographed on a white or light background becomes a
      transparent PNG: the background is flood-filled from the edges (so white
      INSIDE the object, like a label, stays), the matte is opened to drop
      specks and feathered by about a pixel, and the result is cropped to the
      object. Greyscale with an autocontrast boost unless --color (keep a
      brand logo's or product's own colours). Raise --thresh if background
      shadows survive, lower it if the object's light edges get eaten.

  cutout.py grid in.jpg outprefix --cols 4 --rows 3 [--top-share 0.8]
      Slice a contact sheet or sequence plate (Muybridge, film frames) into its
      cells by finding the darkest separator lines: outprefix-01.jpg, -02, ...
      --top-share limits the search to the top part (skips a caption block).

Check every result on the real ground (navy) at full size before using it.
Needs Pillow and numpy (any python3 that has them).
"""
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ap = argparse.ArgumentParser()
sub = ap.add_subparsers(dest="cmd", required=True)
o = sub.add_parser("object"); o.add_argument("src"); o.add_argument("out")
o.add_argument("--crop"); o.add_argument("--thresh", type=int, default=38); o.add_argument("--max-h", type=int, default=1000); o.add_argument("--color", action="store_true")
g = sub.add_parser("grid"); g.add_argument("src"); g.add_argument("prefix")
g.add_argument("--cols", type=int, required=True); g.add_argument("--rows", type=int, required=True); g.add_argument("--top-share", type=float, default=0.8)
a = ap.parse_args()

if a.cmd == "object":
    img = Image.open(a.src).convert("RGB")
    if a.crop: img = img.crop(tuple(int(v) for v in a.crop.split(",")))
    probe = img.copy(); w, h = probe.size
    step_x, step_y = max(1, w // 40), max(1, h // 40)
    seeds = [(x, 0) for x in range(0, w, step_x)] + [(x, h - 1) for x in range(0, w, step_x)] + [(0, y) for y in range(0, h, step_y)] + [(w - 1, y) for y in range(0, h, step_y)]
    for s in seeds:
        px = probe.getpixel(s)
        if px != (255, 0, 255) and sum(px) / 3 > 170:
            ImageDraw.floodfill(probe, s, (255, 0, 255), thresh=a.thresh)
    arr = np.array(probe)
    bg = (arr[:, :, 0] == 255) & (arr[:, :, 1] == 0) & (arr[:, :, 2] == 255)
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    if a.color:
        r, gg, b = img.split(); out = Image.merge("RGBA", (r, gg, b, alpha))
    else:
        grey = ImageOps.autocontrast(ImageOps.grayscale(img), cutoff=1); out = Image.merge("RGBA", (grey, grey, grey, alpha))
    out = out.crop(alpha.point(lambda v: 255 if v > 10 else 0).getbbox())
    if out.height > a.max_h: out = out.resize((round(out.width * a.max_h / out.height), a.max_h), Image.LANCZOS)
    out.save(a.out)
    print(a.out, out.size, f"background removed: {bg.mean():.0%}")
else:
    src = Image.open(a.src).convert("RGB")
    grey = np.array(ImageOps.grayscale(src)).astype(float)
    H, W = grey.shape
    top = grey[: int(H * a.top_share)]
    def lines(prof, n):
        picked = []
        for i in np.argsort(prof):
            if all(abs(i - p) > len(prof) / (n * 2.2) for p in picked): picked.append(int(i))
            if len(picked) == n + 1: break
        return sorted(picked)
    xs = lines(top.mean(0), a.cols)
    ys = lines(top[:, int(W * 0.05): int(W * 0.95)].mean(1), a.rows)
    k = 1
    for r in range(a.rows):
        for c in range(a.cols):
            cell = src.crop((xs[c] + 6, ys[r] + 6, xs[c + 1] - 4, ys[r + 1] - 4))
            ImageOps.autocontrast(ImageOps.grayscale(cell), cutoff=1).convert("RGB").save(f"{a.prefix}-{k:02d}.jpg", quality=92)
            k += 1
    print(f"{k - 1} cells, columns at {xs}, rows at {ys}")
