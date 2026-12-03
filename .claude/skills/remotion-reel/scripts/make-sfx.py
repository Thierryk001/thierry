"""Sound effects synthesised from scratch (no samples, no downloads, no licences).

Use it when the sound pack lacks a sound a motion style needs: impacts, swipes,
glitches, blips, taps, risers, snaps, chimes. Each sound is a small function
below; add one, tweak a number to make it heavier, shorter or brighter.
numpy only (run with the Python that has numpy):

    python3 scripts/make-sfx.py "public/sound pack"

Writes <name>.wav next to this script (44.1 kHz stereo, 24-bit) and an mp3
copy of each into the folder given. Every sound is level-matched (RMS -20 dB,
peak ceiling -1 dB) so it sits with a typical sound pack. Deterministic.
You cannot listen to the result: check each with a spectrogram
(ffmpeg showspectrumpic) and volumedetect, then let the creator rate them.
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(618)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def noise(n):
    return rng.standard_normal(n)


def band(x, lo, hi, soft=0.15):
    """FFT band-pass with soft edges (lo/hi in Hz)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo > 0:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** (2 / soft))
    if hi > 0:
        m *= 1 / (1 + (f / hi) ** (2 / soft))
    return np.fft.irfft(X * m, len(x))


def sweep(x, center, width, frame=1024, hop=256):
    """Time-varying band-pass: center(t) Hz, width as a fraction of center."""
    out = np.zeros(len(x) + frame)
    win = np.hanning(frame)
    f = np.fft.rfftfreq(frame, 1 / SR)
    norm = np.zeros(len(x) + frame)
    for start in range(0, len(x), hop):
        seg = np.zeros(frame)
        chunk = x[start:start + frame]
        seg[: len(chunk)] = chunk
        c = center((start + frame / 2) / SR)
        bw = max(60.0, c * width)
        m = np.exp(-0.5 * ((f - c) / bw) ** 2)
        y = np.fft.irfft(np.fft.rfft(seg * win) * m, frame)
        out[start:start + frame] += y * win
        norm[start:start + frame] += win ** 2
    return (out / np.maximum(norm, 1e-6))[: len(x)]


def damped(freq, decay, dur, phase=0.0):
    t = tt(dur)
    return np.sin(2 * np.pi * freq * t + phase) * np.exp(-t / decay)


def place(buf, x, at):
    i = int(at * SR)
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i:i + n] += x[:n]
    return buf


def fade(x, a=0.002, b=0.004):
    na, nb = int(a * SR), int(b * SR)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def finish(x, peak_db=-1.0, rms_db=-20.0):
    """Level-match: aim for a common loudness, never above the peak ceiling."""
    x = x - np.mean(x)
    active = np.abs(x) > 0.02 * np.max(np.abs(x))
    rms = np.sqrt(np.mean(x[active] ** 2)) if active.any() else 1e-9
    x = x * (10 ** (rms_db / 20) / rms)
    pk = np.max(np.abs(x))
    ceil = 10 ** (peak_db / 20)
    if pk > ceil:
        x = x * ceil / pk
    return fade(x)


# ---------------------------------------------------------------------------
# the sounds
# ---------------------------------------------------------------------------
def impact():
    """Sub hit: a pitch-dropping sub with a sharp click on top. Beat cuts, big titles."""
    t = tt(0.9)
    f = 38 + 82 * np.exp(-t / 0.09)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    click = band(noise(len(t)), 1800, 9000) * np.exp(-t / 0.003) * 0.45
    return np.tanh(1.7 * (sub + click)) / np.tanh(1.7)


def marker():
    """Marker swipe: felt-tip noise sweeping up. The gold marker, a highlight landing."""
    d = 0.36
    t = tt(d)
    rough = band(noise(len(t)), 0, 70)
    rough = 0.65 + 0.35 * rough / np.max(np.abs(rough))
    x = sweep(noise(len(t)), lambda s: 2200 + 2600 * (s / d), 0.35)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    return x * env * rough


def pencil():
    """Pencil scribble: quick back-and-forth graphite strokes. Hand-drawn styles."""
    d = 0.95
    buf = np.zeros(int(d * SR))
    at = 0.0
    k = 0
    while at < d - 0.09:
        L = rng.uniform(0.07, 0.11)
        t = tt(L)
        grain = band(noise(len(t)), 150, 600)
        grain = 0.6 + 0.4 * grain / np.max(np.abs(grain))
        stroke = band(noise(len(t)), 2500 if k % 2 else 3200, 7500) * grain
        env = np.minimum(1, t / 0.008) * np.exp(-np.maximum(0, t - 0.02) / (L * 0.5))
        place(buf, stroke * env * rng.uniform(0.6, 1.0), at)
        at += L * rng.uniform(0.75, 0.95)
        k += 1
    return buf


def glitch():
    """Glitch: chopped digital slices that stutter and drop. Flash and glitch cuts."""
    d = 0.46
    buf = np.zeros(int(d * SR))
    sl = 0.024
    prev = None
    for i in range(int((d - 0.06) / sl)):
        n = int(sl * SR)
        kind = rng.integers(0, 4)
        if kind == 0 and prev is not None and rng.random() < 0.7:
            seg = prev.copy()  # stutter: repeat the last slice
        elif kind == 1:
            t = tt(sl)
            seg = np.sign(np.sin(2 * np.pi * rng.uniform(220, 1300) * t)) * 0.6
        elif kind == 2:
            seg = np.round(noise(n) * 3) / 3 * 0.5  # crushed noise
        else:
            seg = np.zeros(n) if rng.random() < 0.35 else np.sin(2 * np.pi * rng.uniform(600, 2400) * tt(sl)) * 0.7
        prev = seg
        place(buf, fade(seg.astype(float), 0.001, 0.001), i * sl)
    tail = np.sin(2 * np.pi * np.cumsum(np.linspace(900, 120, int(0.06 * SR))) / SR) * np.linspace(1, 0, int(0.06 * SR))
    place(buf, tail * 0.7, d - 0.06)
    return band(buf, 60, 9000)


def blips():
    """Data blips: rising digital blips, accelerating. Count-ups and graphs."""
    d = 0.78
    buf = np.zeros(int(d * SR))
    n = 10
    for i in range(n):
        at = 0.66 * (1 - (1 - i / n) ** 1.6)
        f = 900 * (2100 / 900) ** (i / (n - 1))
        L = 0.05 if i < n - 1 else 0.12
        b = damped(f, 0.012 if i < n - 1 else 0.04, L) + 0.25 * damped(2 * f, 0.008, L)
        place(buf, fade(b, 0.001, 0.003) * (0.7 + 0.3 * i / n), at)
    return buf


def tap():
    """Soft tap: a small, rounded UI tap. Toggles, a word turning gold."""
    t = tt(0.14)
    body = damped(1650, 0.022, 0.14) + 0.35 * damped(2480, 0.012, 0.14)
    click = band(noise(len(t)), 0, 5000) * np.exp(-t / 0.0015) * 0.3
    return body + click


def suck():
    """Reverse suck: air pulled in, opening up, stopping dead. Into a cut, a blob melting."""
    d = 0.75
    t = tt(d)
    x = sweep(noise(len(t)), lambda s: 400 * (6000 / 400) ** (s / d), 0.6)
    env = (t / d) ** 2.6
    out = x * env
    out[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return out


def steps():
    """Block steps: six muted thunks stepping up. A block or grid wipe."""
    d = 0.42
    buf = np.zeros(int(d * SR))
    for i in range(6):
        f = 140 * 1.12 ** i
        th = damped(f, 0.03, 0.12) + 0.5 * band(noise(int(0.12 * SR)), 300, 1500) * np.exp(-tt(0.12) / 0.008)
        place(buf, fade(th, 0.001, 0.01), i * 0.048)
    return np.tanh(1.4 * buf)


def focus():
    """Lens focus: a little motor whir rising, then a lock click. Spotlight and loupe."""
    d = 0.5
    t = tt(d)
    f = 260 + 360 * (t / 0.42) + 12 * np.sin(2 * np.pi * 18 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 9))
    whir = band(saw, 350, 3200) * np.sin(np.pi * np.clip(t / 0.44, 0, 1)) ** 0.8
    buf = whir * 0.8
    place(buf, damped(3200, 0.01, 0.06) * 0.8, 0.43)
    place(buf, band(noise(int(0.004 * SR)), 1500, 8000) * 0.6, 0.43)
    return buf


def snap():
    """Voxel snap: tiny plastic clicks speeding up, then one solid thock. 3D pieces assembling."""
    d = 0.66
    buf = np.zeros(int(d * SR))
    n = 12
    for i in range(n):
        at = 0.52 * (1 - (1 - i / n) ** 1.8)
        c = damped(rng.uniform(2800, 5200), 0.006, 0.04) + 0.4 * band(noise(int(0.04 * SR)), 2000, 9000) * np.exp(-tt(0.04) / 0.001)
        place(buf, c * rng.uniform(0.5, 0.9), at)
    thock = damped(420, 0.045, 0.14) + 0.4 * damped(900, 0.02, 0.14)
    place(buf, thock * 1.2, 0.54)
    return buf


def flick():
    """Card flick: a fast pass-by, left to right. Carousel cards, a card flipping past."""
    d = 0.3
    t = tt(d)
    u = t / d

    def c(s):
        v = s / d
        return 900 + 2300 * np.sin(np.pi * min(1, v / 0.9)) if v < 0.45 else 1400 + 1800 * (1 - (v - 0.45) / 0.55)

    x = sweep(noise(len(t)), c, 0.45)
    env = np.exp(-((u - 0.45) / 0.2) ** 2)
    return x * env


def chime():
    """Done chime: a soft two-note FM bell, up a fifth. A checklist completing, a CTA."""
    d = 1.1
    buf = np.zeros(int(d * SR))
    for at, fc in [(0.0, 1318.5), (0.12, 1975.5)]:
        t = tt(d - at)
        idx = 2.6 * np.exp(-t / 0.08) + 0.3
        tone = np.sin(2 * np.pi * fc * t + idx * np.sin(2 * np.pi * 1.4 * fc * t)) * np.exp(-t / 0.42)
        place(buf, fade(tone, 0.002, 0.02) * (0.8 if at == 0 else 1.0), at)
    return buf


SOUNDS = [
    ("sub-hit", impact, 0.0),
    ("marker-swipe", marker, 0.0),
    ("pencil-scribble", pencil, 0.25),
    ("glitch", glitch, 0.3),
    ("data-blips", blips, 0.0),
    ("soft-tap", tap, 0.0),
    ("reverse-suck", suck, 0.2),
    ("block-steps", steps, 0.0),
    ("lens-focus", focus, 0.0),
    ("voxel-snap", snap, 0.2),
    ("card-flick", flick, 0.8),  # 0.8 = pans left to right
    ("done-chime", chime, 0.15),
]


def stereo(x, width, name):
    if name == "card-flick":
        pan = np.linspace(-width, width, len(x))
        return np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.41
    d = int(0.006 * SR * width)
    r = np.concatenate([np.zeros(d), x[: len(x) - d]]) if d else x
    return np.stack([x, (1 - width) * x + width * r], 1)


def write_wav(path, st):
    data = (np.clip(st, -1, 1) * (2 ** 23 - 1)).astype(np.int32)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        b = data.astype("<i4").tobytes()
        w.writeframes(b"".join(b[i:i + 3] for i in range(0, len(b), 4)))


if __name__ == "__main__":
    out_mp3 = sys.argv[1] if len(sys.argv) > 1 else None
    for name, fn, width in SOUNDS:
        x = finish(fn().astype(float))
        st = stereo(x, width, name)
        wav = os.path.join(HERE, name + ".wav")
        write_wav(wav, st)
        line = f"{name:16s} {len(x) / SR:5.2f}s peak {20 * np.log10(np.max(np.abs(st))):6.1f} dB"
        if out_mp3:
            mp3 = os.path.join(out_mp3, name + ".mp3")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", mp3], check=True)
            line += f"  -> {os.path.basename(mp3)}"
        print(line)
