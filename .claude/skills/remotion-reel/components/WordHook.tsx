import React from "react";
import { Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";

// ---------------------------------------------------------------------------
// The word-by-word hook: the opening captions ARE the hook. One word at a time, big, in a tight bold
// grotesque, above the head; a word stays until the next one replaces it, so
// the hook reads like oversized captions. Key words in the `accent` colour (the
// brand sheet's emphasis colour). No typing: a word is fully there on its first
// frame, with a 3-frame settle.
//
// Font: Inter Tight 700 at -0.045em, a free Helvetica-style grotesque (one
// font for every word; emphasis is colour, never a second face). Size: every word at `size` (default 300px) unless it would run
// past `maxWidth`; then it shrinks to fit (measured in the renderer), so
// short words land big and long ones fill the safe width. A stacked phrase
// (`lines`) shares one size, set by its widest line.
//
// Sound: one keystroke per word, on the word's frame, so the hook taps out on
// the speaker's beat. Two clean single keys from
// sound pack/keyboard-short.mp3 (0.19 s and 0.46 s), trimmed in code from the
// original file, alternate with small level changes so a run of words never
// sounds like a machine gun; an accent word lands a little harder. Point
// `keysFile`/`keys` at another clean keystroke sample if the pack differs.
//
// While it plays, hide the regular captions it stands in for (only the words
// shown big drop out; references/captions.md). Copy into src/shared/.
// ---------------------------------------------------------------------------

export const { fontFamily: TIGHT } = loadInterTight("normal", { weights: ["700"] });
const TRACK = -0.045;

export type HookWord = {
  at: number; // first frame (the spoken word's start; enter 0-2 frames before it)
  text?: string; // one word...
  lines?: string[]; // ...or a stacked phrase
  accent?: boolean; // the emphasised word
};

// two single keys, levelled to the same peak (-9 dB): the 0.46 s key is 5 dB
// quieter in the file, so it gets x1.78
const KEYS = [
  { from: 0.19, frames: 3, gain: 1 }, //    decayed before the next key at 0.295 s
  { from: 0.46, frames: 2, gain: 1.78 }, // decayed before the next key at 0.545 s
];
const LEVELS = [1, 0.86, 0.94];
type Key = { from: number; frames: number; gain: number };
const Keystrokes: React.FC<{ words: HookWord[]; volume: number; file: string; keys: Key[] }> = ({ words, volume, file, keys }) => (
  <>
    {words.map((w, k) => {
      const key = keys[k % keys.length];
      return (
        <Sequence key={k} from={w.at} durationInFrames={key.frames} layout="none">
          <Audio src={staticFile(file)} trimBefore={key.from * 30} volume={volume * key.gain * (w.accent ? 1.25 : LEVELS[k % LEVELS.length])} />
        </Sequence>
      );
    })}
  </>
);

const measure = (t: string, size: number) => {
  const ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!ctx) return t.length * size * 0.52;
  ctx.font = `700 ${size}px ${TIGHT}`;
  return ctx.measureText(t).width + TRACK * size * Math.max(0, t.length - 1);
};

export const WordHook: React.FC<{
  words: HookWord[];
  out: number; // the frame the hook ends (the last word holds until then)
  baseline?: number; // the first line's baseline (y); measure the hair line, default y520
  size?: number;
  maxWidth?: number;
  lineHeight?: number;
  accentColor?: string; // the brand's emphasis colour
  sfx?: boolean; // one keystroke per word (default off: needs sound pack/keyboard-short.mp3, see text-hook.md)
  sfxVolume?: number;
  keysFile?: string;
  keys?: Key[];
}> = ({ words, out, baseline = 520, size = 300, maxWidth = 880, lineHeight = 0.9, accentColor = "#FFE873", sfx = false, sfxVolume = 0.55, keysFile = "sound pack/keyboard-short.mp3", keys = KEYS }) => {
  const f = useCurrentFrame();
  let i = -1;
  if (f < out) for (let k = 0; k < words.length; k++) if (f >= words[k].at) i = k;
  // the same tree on every frame (keystrokes first), so no Audio ever remounts
  return (
    <>
      {sfx ? <Keystrokes words={words} volume={sfxVolume} file={keysFile} keys={keys} /> : null}
      {i >= 0 ? <Word w={words[i]} f={f} baseline={baseline} size={size} maxWidth={maxWidth} lineHeight={lineHeight} accentColor={accentColor} /> : null}
    </>
  );
};

const Word: React.FC<{ w: HookWord; f: number; baseline: number; size: number; maxWidth: number; lineHeight: number; accentColor: string }> = ({ w, f, baseline, size, maxWidth, lineHeight, accentColor }) => {
  const lines = w.lines ?? [w.text ?? ""];
  const fit = Math.min(size, ...lines.map((l) => (size * maxWidth) / Math.max(1, measure(l, size))));
  const settle = interpolate(f, [w.at, w.at + 3], [1.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const top = baseline - fit * 0.78;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        textAlign: "center",
        fontFamily: TIGHT,
        fontWeight: 700,
        fontSize: fit,
        lineHeight,
        letterSpacing: `${TRACK}em`,
        color: w.accent ? accentColor : "#FFFFFF",
        textShadow: `0 ${fit * 0.015}px ${fit * 0.09}px rgba(0,0,0,.28)`,
        transform: `scale(${settle})`,
        transformOrigin: `540px ${fit * 0.5}px`,
        whiteSpace: "nowrap",
      }}
    >
      {lines.map((l, k) => (
        <div key={k}>{l}</div>
      ))}
    </div>
  );
};
