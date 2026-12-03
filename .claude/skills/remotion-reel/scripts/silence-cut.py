#!/usr/bin/env python3
"""Tight silence cut: no pause over 0.1 s anywhere, joins included.

The tight cut (references/cutting.md; --maxgap sets the limit): every pause,
at clip joins and between phrases, keeps at most 0.1 s in total. This finds
speech by RMS about 13 dB over the room's own floor (a fixed -32 dBFS can sit
only ~5 dB over a room and count breaths and room echo as speech), keeps at most a short fricative tail after speech and a short
lead before it, gives each edge 10-45 ms of air, and cuts on frame
boundaries. A segment never crosses one of the take's clip joins, and a clip
whose head opens on camera-start hiss or a lip click can be told to start on
its first word (--start-at).

Usage:
  silence-cut.py take.mp4 cuts.json [--joins 114,245,...] [--start-at 245:257]
                 [--th -28] [--fps 30]
  --joins     clip joins (frames). Default: scene detect at 0.05.
  --start-at  JOIN:FRAME, repeatable; the first segment after JOIN starts no
              earlier than FRAME (read FRAME off the voice envelope).
  --th        speech threshold in dBFS. Default: the room floor (10th
              percentile of 10 ms RMS) + 13 dB.
Writes [[start, end), ...] in source frames, then prints the cut's report:
frames kept, any speech-level window removed (should be none, or only a click
you meant to drop) and the longest dead air left (room-tone level, no hiss;
aim for 80 ms or less).
"""
import argparse, json, re, subprocess
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("out")
ap.add_argument("--joins", default=None)
ap.add_argument("--start-at", action="append", default=[])
ap.add_argument("--th", type=float, default=None)
ap.add_argument("--fps", type=int, default=30)
ap.add_argument("--maxgap", type=float, default=0.10)
ap.add_argument("--tail", type=int, default=6, help="10 ms windows of fricative tail kept after speech")
ap.add_argument("--lead", type=int, default=3, help="10 ms windows of lead kept before speech")
ap.add_argument("--pad", type=float, default=0.03)
ap.add_argument("--margin", type=float, default=0.01)
a = ap.parse_args()
FPS, SR = a.fps, 16000

if a.joins is None:
    log = subprocess.run(["ffmpeg", "-v", "error", "-i", a.src, "-vf", "select='gt(scene,0.05)',metadata=print:file=-", "-f", "null", "-"], capture_output=True, text=True).stdout
    JOINS = sorted({round(float(t) * FPS) for t in re.findall(r"pts_time:([0-9.]+)", log)})
else:
    JOINS = [int(v) for v in a.joins.split(",") if v]
START_AT = {int(k): int(v) for k, v in (s.split(":") for s in a.start_at)}

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.src, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
win = SR // 100
n = len(x) // win
db = 20 * np.log10(np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(1)) + 1e-12)
hp = np.diff(x, prepend=x[0])
hdb = 20 * np.log10(np.sqrt((hp[: n * win].reshape(n, win) ** 2).mean(1)) + 1e-12)
floor, hfloor = np.percentile(db, 10), np.percentile(hdb, 10)
TH = a.th if a.th is not None else floor + 13  # Edit 4: floor -41.5, speech > -28 kept every word
voiced = db > TH
hf = hdb > hfloor + 12
loud = voiced.copy()
for k in range(1, n):
    if voiced[k - 1] and not voiced[k]:
        j = k
        while j < min(n, k + a.tail) and hf[j]: loud[j] = True; j += 1
    if voiced[k] and not voiced[k - 1]:
        j = k - 1
        while j >= max(0, k - a.lead) and hf[j]: loud[j] = True; j -= 1
runs, start = [], None
for k, v in enumerate(loud):
    if v and start is None: start = k / 100
    if not v and start is not None: runs.append([start, k / 100]); start = None
if start is not None: runs.append([start, n / 100])
runs = [r for r in runs if r[1] - r[0] >= 0.03]
merged = []
for r in runs:
    if merged and r[0] - merged[-1][1] <= a.maxgap: merged[-1][1] = r[1]
    else: merged.append(r)
dur = len(x) / SR
segs = []
for s0, s1 in merged:
    fa = round((s0 - a.pad) * FPS)
    if fa / FPS > s0 - a.margin: fa -= 1
    fb = round((s1 + a.pad) * FPS)
    if fb / FPS < s1 + a.margin: fb += 1
    fa, fb = max(0, fa), min(int(round(dur * FPS)), fb)
    if segs and fa <= segs[-1][1]: segs[-1][1] = max(segs[-1][1], fb)
    else: segs.append([fa, fb])
out = []
for s0, s1 in segs:
    edges = [s0, *[j for j in JOINS if s0 < j < s1], s1]
    out += [[edges[i], edges[i + 1]] for i in range(len(edges) - 1) if edges[i + 1] - edges[i] >= 2]
for j, s in START_AT.items():
    k = next(i for i, (s0, _) in enumerate(out) if s0 >= j)
    out[k][0] = max(out[k][0], s)
json.dump(out, open(a.out, "w"))

# report
kept = np.zeros(n, bool)
for s0, s1 in out: kept[int(s0 / FPS * 100): int(s1 / FPS * 100)] = True
lost = np.where(~kept & (db > floor + 20))[0]  # clear speech, whatever the threshold
seq = np.concatenate([np.arange(int(s0 / FPS * 100), int(s1 / FPS * 100)) for s0, s1 in out])
dead = (db[seq] < floor + 10) & (hdb[seq] < hfloor + 8)
best = cur = 0
for v in dead:
    cur = cur + 1 if v else 0; best = max(best, cur)
print(f"joins {JOINS} | floor {floor:.1f} dBFS, speech > {TH:.1f}")
print(f"{len(out)} segments, {sum(e - s for s, e in out)} of {int(round(dur * FPS))} frames kept ({dur - sum(e - s for s, e in out) / FPS:.2f} s cut)")
print("speech-level windows removed at source frames:", sorted({int(i * FPS / 100) for i in lost}) or "none")
print(f"longest dead air left: {best * 10} ms")
