#!/usr/bin/env python3
"""A music bed's volume curve that rides the track's own swell (references/audio.md).

    python3 music-level.py "<music>" <frames> <out.json> [--target -33] [--trim 0]

A track that builds (quiet intro, loud finish) is too quiet under the voice at
the start and clashes with it at the end at any fixed volume. This measures the
track's level from frame --trim on (1 s RMS, energy-averaged over 6 s, so loud
notes count most, as heard) and sets the volume that holds it at --target dBFS
in the mix (about 17 dB under a voice near -16 dBFS). Once the volume falls it
never rises again, so a quieter bar later on doesn't pump the bed back up (the
creator's ask: "louder while it's quiet, lower as it rises").

Writes [[frame, volume], ...] every 15 frames, clamped to 0.05..1. Use it as
    volume={(f) => interpolate(f, V.map((v) => v[0]), V.map((v) => v[1]), clamp) * fade(f)}
with <Audio trimBefore={trim}> on the original file (no leveled copies).
"""
import json, subprocess, sys
import numpy as np

args = sys.argv[1:]
opt = {"--target": -33.0, "--trim": 0}
for k in list(opt):
    if k in args:
        i = args.index(k); opt[k] = float(args[i + 1]); del args[i:i + 2]
music, total, out = args[0], int(args[1]), args[2]
SR, STEP = 22050, 15
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", music, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(float) / 32768

def level(f):  # 1 s RMS centred on composition frame f
    c = int((f + opt["--trim"]) / 30 * SR); a, b = max(0, c - SR // 2), c + SR // 2
    return 10 * np.log10((x[a:b] ** 2).mean() + 1e-12)

frames = list(range(0, total + STEP, STEP))
pw = 10 ** (np.array([level(f) for f in frames]) / 10)
k = 12
sm = np.array([10 * np.log10(pw[max(0, i - k // 2): i + k // 2 + 1].mean()) for i in range(len(pw))])
vol = np.minimum.accumulate(np.clip(10 ** ((opt["--target"] - sm) / 20), 0.05, 1.0))
json.dump([[f, round(float(v), 4)] for f, v in zip(frames, vol)], open(out, "w"))
print("track %.1f to %.1f dB; volume %.2f to %.2f" % (sm.max(), sm.min(), vol.max(), vol.min()))
