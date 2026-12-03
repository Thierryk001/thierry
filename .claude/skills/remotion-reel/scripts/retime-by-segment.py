#!/usr/bin/env python3
"""Re-time a cut take's words by transcribing each kept stretch on its own.

    python3 retime-by-segment.py "<take>" segments.json words.json out.json \
        --whisper "$WHISPER" --model models/ggml-small.bin \
        [--windows windows.json]

For a take cut in code (cut-segments.py: segments.json lists the kept stretches
of the original and where each lands), a single whisper pass over the cut audio
drifts, early and late, by up to half a second: the 0.1 s cut leaves no pauses
to anchor on. Each stretch, transcribed alone from the ORIGINAL take with up to
0.25 s of its own surrounding pause, lands within a frame of the voice (checked
on a real 50 s reel: "Actually" at f808.4 against an onset at f808).
retime-captions.py's sliding windows did worse there (one word 13 frames late).

Each method fails somewhere (this one missed one word by 54 frames where whisper
dropped it from a short stretch), but they fail in different places. So pass
--windows with retime-captions.py's output on the cut audio, and every word
takes the MIDDLE of three times: the input's, this one's, the windows'. Scored
against the true voice onset at all 35 stretch starts of one 50 s reel: single
pass 4.0 frames average error (worst 23 late), windows 1.7, this alone 3.2,
the middle of three 1.1 (worst 4 early).

The output keeps words.json's exact word list and text and only replaces
startMs/endMs (composition time), so a fix dictionary keyed by word INDEX keeps
working. A cut built from two takes (a re-recorded intro) lists them in
segments.json as "files" (paths under public/) with a "file" index on each
segment: pass the public folder as <take> then. Words whisper heard differently are matched in order when the
mismatch is one-for-one, otherwise interpolated between their neighbours.
"""
import argparse, difflib, json, os, re, subprocess, tempfile

norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

ap = argparse.ArgumentParser()
ap.add_argument("take"); ap.add_argument("segments"); ap.add_argument("words"); ap.add_argument("out")
ap.add_argument("--whisper", required=True); ap.add_argument("--model", required=True)
ap.add_argument("--pad", type=float, default=0.25)
ap.add_argument("--windows", help="retime-captions.py's output on the cut audio: take the middle of three")
a = ap.parse_args()

SJ = json.load(open(a.segments))
segs, files = SJ["segments"], SJ.get("files")
take_of = lambda s: os.path.join(a.take, files[s["file"]]) if files and "file" in s else a.take
same = lambda i, j: (segs[i].get("file") == segs[j].get("file"))
ref = json.load(open(a.words))
tmp = tempfile.mkdtemp()
heard = []  # (normalised word, start ms, end ms) in composition time, in order
for i, s in enumerate(segs):
    s0, s1 = s["src"]
    # pad with the stretch's own pause, never into a neighbouring kept stretch
    gap_lo = (s0 - segs[i - 1]["src"][1]) / 30 if i and same(i, i - 1) else a.pad
    gap_hi = (segs[i + 1]["src"][0] - s1) / 30 if i + 1 < len(segs) and same(i, i + 1) else a.pad
    pre, post = max(0.0, min(a.pad, gap_lo)), max(0.0, min(a.pad, gap_hi))
    wav, base = os.path.join(tmp, f"s{i}.wav"), os.path.join(tmp, f"s{i}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s0 / 30 - pre:.4f}", "-t", f"{(s1 - s0) / 30 + pre + post:.4f}",
                    "-i", take_of(s), "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav], check=True)
    subprocess.run([a.whisper, "-m", a.model, "-f", wav, "-ml", "1", "-sow", "-oj", "-of", base, "--no-prints"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    at_ms = s["at"] * 1000 / 30
    for w in json.load(open(base + ".json"))["transcription"]:
        t = norm(w["text"])
        if not t:
            continue
        st = at_ms + w["offsets"]["from"] - pre * 1000
        en = at_ms + w["offsets"]["to"] - pre * 1000
        # keep words that start inside this stretch (padding belongs to cut pauses)
        if at_ms - 70 <= st < at_ms + (s1 - s0) * 1000 / 30:
            heard.append((t, max(st, at_ms), en))

ra = [norm(w["text"]) for w in ref]
out = [dict(w) for w in ref]
have = [False] * len(ref)
sm = difflib.SequenceMatcher(None, ra, [h[0] for h in heard], autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            out[i1 + k]["startMs"], out[i1 + k]["endMs"] = round(heard[j1 + k][1]), round(heard[j1 + k][2])
            have[i1 + k] = True
i = 0
while i < len(out):  # the rest between their matched neighbours
    if have[i] or not ra[i]:
        i += 1; continue
    j = i
    while j < len(out) and not have[j] and ra[j]:
        j += 1
    lo = out[i - 1]["endMs"] if i else 0
    hi = out[j]["startMs"] if j < len(out) else lo + 300 * (j - i)
    for k in range(j - i):
        out[i + k]["startMs"] = round(lo + (hi - lo) * k / (j - i))
        out[i + k]["endMs"] = round(lo + (hi - lo) * (k + 1) / (j - i))
    i = j
if a.windows:
    win = json.load(open(a.windows))
    for i in range(len(out)):
        for key in ("startMs", "endMs"):
            out[i][key] = sorted([ref[i][key], out[i][key], win[i][key]])[1]
for i in range(1, len(out)):
    out[i]["startMs"] = max(out[i]["startMs"], out[i - 1]["startMs"])
    out[i]["endMs"] = max(out[i]["endMs"], out[i]["startMs"] + 40)
json.dump(out, open(a.out, "w"), indent=2)
words = [i for i in range(len(ref)) if ra[i]]
print(f"{len(segs)} stretches; matched {sum(have[i] for i in words)}/{len(words)} words, the rest interpolated")
moved = [(ref[i]["text"], round((out[i]["startMs"] - ref[i]["startMs"]) * 30 / 1000)) for i in words]
print("moved by 3+ frames:", sum(abs(d) >= 3 for _, d in moved), "of", len(moved), "(later:", sum(d >= 3 for _, d in moved), ", earlier:", sum(d <= -3 for _, d in moved), ")")
print(f"written {a.out}")
