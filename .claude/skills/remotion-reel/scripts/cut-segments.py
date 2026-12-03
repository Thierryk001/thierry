#!/usr/bin/env python3
"""Turn the silence cut into the segment list a composition plays.

    python3 cut-segments.py "<take>" <cuts.json> <segments.json> [--wav cut.wav]

The take is never re-encoded: the composition cuts it in code, playing each
kept stretch of the original with <Sequence from={at}> and
<OffthreadVideo trimBefore={src[0]}> (and the same for its audio). This writes
segments.json, {"segments": [{"src": [a, b], "at": n}], "total": frames},
from silence-cut.py's cuts, dropping the breath and click fragments it keeps at
clip joins (peak under -28 dBFS).

--wav writes the cut's audio (8 ms fades at every join) to a TEMPORARY file
for whisper and for measuring the voice envelope; put it in the scratch
folder, never in the project. Its frames are the composition's frames.
"""
import json, subprocess, sys
import numpy as np

args = sys.argv[1:]
wav = None
if "--wav" in args:
    i = args.index("--wav"); wav = args[i + 1]; del args[i:i + 2]
take, cuts_path, out_path = args
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(float) / 32768
at = lambda frame: round(frame * SR / 30)  # exact sample position of a frame
peak = lambda a, b: max(20 * np.log10(np.sqrt((x[at(f):at(f + 1)] ** 2).mean()) + 1e-9) for f in range(a, b))
cuts = json.load(open(cuts_path))
cuts = cuts if isinstance(cuts, list) else cuts["segments"]
segs = [(s[0], s[1]) for s in cuts if peak(s[0], s[1]) > -28]
n, out = 0, []
for a, b in segs:
    out.append({"src": [a, b], "at": n})
    n += b - a
json.dump({"segments": out, "total": n}, open(out_path, "w"), indent=1)
print(f"{len(segs)} segments ({len(cuts) - len(segs)} quiet fragments dropped), {n} frames")
if wav:
    fade = int(0.008 * SR)
    parts = []
    for a, b in segs:
        p = x[at(a):at(b)].copy()
        ramp = np.linspace(0, 1, fade)
        p[:fade] *= ramp; p[-fade:] *= ramp[::-1]
        parts.append(p)
    y = (np.concatenate(parts) * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", wav], input=y.tobytes(), check=True)
    print("wrote", wav)
