# The text hook

The creator's on-screen hook, the line that frames the video in the first
seconds ("How to start content / if you're shy"). It is Instagram's native
text style, not a caption: it sits still, above the head, from the first frame.
Which look and entrance is the creator's comes from their profile.

## How a hook comes in

Two entrances, both proven; a typed-on hook (letter by letter) underperformed
both in trial reels, so it is never the default. A hook is either

1. **Laid out from the first frame**, the whole line at once. The looks are
   this file's `TextHook` (text on a background, or plain white with an
   outline) or a look the style defines (for example an all-serif line).
2. **One word at a time, big** (`components/WordHook.tsx`). The hook doubles
   as the opening captions:
   - each word lands on the speaker's word and holds until the next replaces it;
   - key words go in the brand's accent colour;
   - a keystroke sound lands on every word (`sfx`), once
     `public/sound pack/keyboard-short.mp3` exists: a clean recording with
     two single keystrokes at 0.19 s and 0.46 s (or point `keysFile` and
     `keys` at yours). No file yet: leave `sfx` off, or build a stand-in from
     the synthesised tap (`presets/michaels-style/kit/README.md`, "Sounds");
   - hide the regular captions the big words stand in for.

```tsx
import { WordHook } from "../shared/WordHook";
<WordHook out={75} accentColor="#F8F9B8" /* the profile's accent */ sfx={false} words={[
  { at: 1, text: "here's" }, { at: 9, text: "exactly" }, { at: 39, text: "Claude", accent: true },
]} />
```

Whichever entrance, a line stays **one font** by default: emphasis is
colour.

## The sticker hook (`TextHook`)

The component ships with the skill (`components/TextHook.tsx`). Copy it to
`src/shared/TextHook.tsx` if the project does not have it yet, never hand-roll it:

```tsx
import { TextHook } from "../shared/TextHook";

<Sequence from={0} durationInFrames={FIRST_FULL_SCREEN} layout="none">
  <TextHook lines={["How to start content", "if you're shy"]} widths={[792, 496]} top={300} />
</Sequence>
```

## The look

- **Font:** the caption font (Inter), weight **600**, 78px, line height 1.15,
  letter spacing -1. Not 800: extra bold reads too heavy at this size.
- **Shape:** ONE outline traced round all the lines (`hookPath`). Corners are
  tight (radius 12). Where a line is narrower or wider than the one above, the
  inside corner **flares outward** (or runs straight), like Instagram's own.
  Separate rounded boxes per line pinch inward at the join and look homemade.
- **No animation.** It is on screen from frame 0, like a native text sticker.

## Three variants

| `variant` | Text | Background |
| --- | --- | --- |
| `"white"` (default) | black | white outline |
| `"black"` | white | black outline |
| `"plain"` | white with a black outline, same as the captions (10px stroke behind the fill) | none |


## Placement and timing

- Above the head, inside the IG band: `top` around y300 (two lines end ~y510).
  Measure the cap top first and keep at least ~30px clear above it, unless
  something else needs that space.
- **In a 50/50 split it goes just below the seam, over the hair:** `top`
  about 40px under the seam (y1000 with the seam at 960), so two lines end
  above the eyebrows. Never in the top pane, even when it's free. Measure the hair and eyebrow rows of the bottom pane
  first; captions stay at the seam above it.
- From frame 0 until the first full-screen graphic or a layout change, unless
  the creator says otherwise.
- If a logo or graphic also appears above the head while the hook is up, move
  that graphic down (overlapping the cap is fine), never the hook.
- **Two lines at most** by default: never three, except for words the creator
  adds in brackets. When two lines run past ~880px at 78px, pass a smaller
  `size` (the line height scales with it; about 70px is the floor) or reword
  lightly, and say which in the delivery note.
- Break lines where the creator's phrasing breaks, roughly balanced; keep each
  line under ~880px wide (measure with `scripts/measure-captions.mjs --weight
  600 --spacing -1 --stroke 10` for the plain variant).

## Widths

The outline needs each line's box width. Measure it, don't guess:

1. Render one frame of the `"measure"` variant with the real lines: register a
   one-frame composition that draws
   `<TextHook lines={...} widths={[0, 0]} top={300} variant="measure" />`,
   then `npx remotion still src/index.ts <ThatComp> "$TMPDIR/m.png"`
2. `python3 "$SKILL/scripts/measure-hook.py" "$TMPDIR/m.png" <top> <lineCount>`
3. Paste the printed widths into `widths`.

Changing the wording means re-measuring.
