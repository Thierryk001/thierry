# Style: Editorial

A documentary-explainer look built on the creator's real material. Their
screenshots, photos and screen recordings become prints on paper; the line
they say gets a highlighter; the camera pulls focus onto the part that
matters. Captions and headers in an editorial serif with key words in
butter, and a hook made of their own opening words, one big word at a time.

Pick it when the video leans on proof: numbers, posts, dashboards, articles,
results, research. It needs real images to shine; with none to show, Clean
is the better fit.

The creator's profile beats anything here.

## Code

`components/Editorial.tsx` (the ground, prints, highlighter, captions,
headers, condensed titles, source lines, stickers, ink lines, timing) and
`components/WordHook.tsx` (the hook). Copy
both into `src/shared/` the first time the style is used. Every box inside a
screenshot is measured on the file (a row and column scan of the text, in
the file's own px), never guessed.

## Pace

- **Tight cut: no pause over 0.1 s anywhere** (`silence-cut.py`, default).
  Read its report: no clear speech removed, longest dead air 80 ms or less.

## Hook

- **`WordHook`: their opening line, one big word at a time** above the
  head (Inter Tight 700, baseline about y500, `size` 250), the words that
  carry it in butter (`accentColor={ED.butter}`). Join a word that would show
  for under 4 frames to the next ("if you"). Hide the captions it stands in
  for.
- On a light wall, wrap it in a shadow so white and butter still read:
  `filter: drop-shadow(0 6px 22px rgba(0,0,0,.5)) drop-shadow(0 1px 2px rgba(0,0,0,.45))`.
- A keystroke per word when the sound pack has `keyboard-short.mp3`
  (`text-hook.md`); otherwise leave `sfx` off.
- **A real image within about 4 seconds:** the first print, showing the
  hook's claim.

## Captions

- **`SerifCaption`:** Newsreader 600 at 84 px, 2-3 words per chunk, white
  with a dark edge painted behind the fill and a soft shadow, so it reads on
  light walls and tees too. Baseline under the chin or on the mic
  (measured per take), at most 680 px wide (`captions.md`).
- **One key word in butter (`#F8F9B8`)** on about every third line, never
  more than one per line: the number, the verdict, the word the line turns
  on.
- **Over the ground** (full screens, the split's top pane): `mode="ground"`:
  dark ink on paper (a key word that is a number gets the highlighter, any
  other stays plain), white with a butter key word on dark.

## Headers

- Step headers in the same serif, one size: `SerifHeader lead="1."
  text="Test every idea first"`, the lead in butter, above the head
  (baseline about y372, inside the safe band). In ink over paper.

## Real images and screenshots

This is the heart of the style. Every image the creator gives becomes a
`Print`:

1. **Paper mount.** A cream paper border with a fine grain and a soft
   shadow; it lands with a snap (a touch big, then dead still in 7 frames).
   **Straight over footage, never tilted** (Michael's note, 2026-11-06).
   Only inside a full-screen graphic may a print sit at a 1-2 degree tilt.
   A clipping (a detail cut from a screenshot, an archival page, an article)
   gets `edge="torn"`: torn paper edges, the shadow following the tear.
   Screenshots and photos stay clean prints.
2. **Highlighter on the numbers they say, and only those.** Views,
   followers, money, dates: the number in a screenshot or label gets the
   highlighter on the frame they say it. Never a line of words, a heading or
   a caption word, and never on every print: a print without a spoken number
   gets none (Michael's note, 2026-11-06: "it's too much"). On a dark
   screenshot, `swipes`: a butter band in difference blend over just the
   number, so the light text turns dark on butter. On text the style types
   itself (labels, charts), `Marker`. It sweeps left to right, speeding up and
   stopping dead at the number's end, a marker stroke (slightly uneven edges,
   slanted ends), never a perfect rectangle.
3. **Focus pull.** `focus` on the card or line that matters: it eases in,
   the rest blurs and dims, scale about 1.1-1.16; the print slides itself
   back inside the safe area.
4. **Cut-out photos.** A person or object the creator supplies, cut out
   (`scripts/cutout.py`), as a `Sticker` with a white edge. A real logo can
   be a sticker too. Real files only, never from the web (`real-assets.md`).

Around those four:

- **Labels.** A typed strip under a print (`label`) names the number in it
  ("10.6K views"); the number gets the highlighter only if they say it.
- **Source lines.** A screenshot of a platform, a dashboard or an article
  carries a tiny source line in tracked mono along its bottom margin
  (`cite="Instagram · insights"`); a chart or pane gets a `Citation` at a
  margin (`SOURCE: ...`), never inside the caption band. Only facts the
  creator gave or the image shows; never invent a date or a source.
- **Sequences.** Before and after, or several versions: deal the next print
  on top of the last.
- **Details.** A small detail they point at (a clock, a setting): ring it
  in butter on the print and put an enlarged clipping of it (a second
  `Print` of that sub-crop) under the print.
- **Placement.** Big and centred inside x 90-990, the bottom edge above the
  caption band; one print or one row of prints at a time. Enter 4-8 frames
  before the word, leave on the next beat, never bring the same print back.

## Screen recordings

- In the same paper mount: `Print` with `video`, muted. A focus on a
  recording dims round the box instead of blurring (one decoder per file).
- Camera moves and their traps: `screen-recordings.md`. Never slow a moving
  cursor down; hold a still frame instead.

## Backgrounds

**Paper or dark, picked once per video.** Each video uses one ground for all
of its full screens and splits, never a mix: ask at the storyboard (or use
the profile's default) and wrap the composition in
`<EditorialGround ground="paper">` or `"dark"`. Everything set on the ground
follows it: `PaperGround`, captions and headers with `mode="ground"` (ink on
paper, white on dark), `InkLine`, and `Marker` (a yellow band on paper; on
dark the word itself sweeps from white to butter). A print's label strip is
paper on either ground.

Every ground is layered, so it never reads as a flat digital colour.
`PaperGround` stacks, bottom to top:

1. **The base:** cream paper (`variant="paper"`, the default), or charcoal
   `#161616` (`variant="dark"`; text on it in light mode: muted white, butter).
2. **Line art** (`lines`): a blueprint or schematic, its faint wash crushed
   away so only the structure is left, at about 12% in ink on paper or 14%
   in white on dark.
3. **Grit** (`grit`): a newsprint or paper scan, brightened and multiplied
   at about 30% on paper (fibres and print, no greying), in overlay at
   about 10% on dark.
4. **A vignette:** a warm edge burn on paper, crushed blacks at the edges on
   dark, so the middle and the type on it pop.
5. **Grain** over everything.

The lines drift down and the grit drifts up, slowly, from the ground's first
frame, and the grain and both layers boil at 12 fps (they crawl by a pixel),
so the ground never sits still or reads as flat colour.

**The textures, by default, are drawn in code** the first time the style is
used, with a seed of the creator's own so their ground is not anyone else's:

```bash
python3 "$SKILL/scripts/texture-make.py" lines public/images/textures/blueprint-lines.png --seed <n>
python3 "$SKILL/scripts/texture-make.py" grit public/images/textures/newsprint-grit.jpg --seed <n>
```

Pass `lines="images/textures/blueprint-lines.png"
grit="images/textures/newsprint-grit.jpg"` on every `PaperGround`. Another
seed draws another sheet if they want a different one.

**Their own scans instead:** a blueprint or schematic image and a newsprint
or old-paper scan they own or licensed, in `public/images/textures/`,
prepared once into the same two files:

```bash
python3 "$SKILL/scripts/texture-prep.py" lines "public/images/textures/<blueprint>.jpg" public/images/textures/blueprint-lines.png
python3 "$SKILL/scripts/texture-prep.py" grit "public/images/textures/<newsprint>.jpg" public/images/textures/newsprint-grit.jpg
```

Check a scan for a stock watermark first (a faint one survives the crush);
a 2000 px source stays crisper than a small preview.

## Full screens and motion graphics

- **Full screen:** at most two per 60 s. One print (or a small group) on
  the layered `PaperGround` with a slow push (1 to 1.04), the step header in
  ink above, ink captions below. Hard cut in and out, on their cuts where possible.
- **Motion graphics are paper and type:** charts and comparisons on paper,
  numbers in Newsreader, titles and column heads in `CondensedTitle` (Barlow
  Condensed, uppercase), solid ink lines and arrows (`InkLine`), the
  highlighter on the result's numbers. A strike-through for what failed,
  once per video at most.
- **Word-by-word focus:** a `CondensedTitle` can stand in full from the
  start, light and muted, with each word flipping to full weight on the
  frame its part of the graphic lands. The flip is instant, never a fade.
  (`accent` puts a word in the highlighter; keep it for a number.)
- **Layout:** the 50/50 split with the take in the bottom half and the paper
  pane on top (graphics inside y 285-840, the caption in ink just above the
  seam), or a full screen. Talking head everywhere else; framing changes
  only on a real cut.

## Colour and type

- Paper `#F6F1E6`, ink `#1D1B17`, butter `#F8F9B8` (over footage and on dark
  screenshots), and a deeper butter `#F3E57A` as the highlighter on paper,
  because plain butter disappears on cream. Butter is the only accent.
- Newsreader for captions, headers, labels and chart numbers; Barlow
  Condensed for graphic titles and column heads; Inter Tight for the hook;
  JetBrains Mono for source lines. One font per line.
- Text on the dark ground is a muted white `#F2EFE8`, not pure white.
- The profile can swap the accent (a punchier highlighter yellow such as
  `#FFF200`, or gold `#FFCC00` on dark); keep the paper highlighter a step
  deeper than the paper.

## Motion

- **Graphics snap** (`ED_TIME.snap`): an explosive start and a dead stop, like
  a hard analog cut; never a float or a bounce. Prints land in 7 frames,
  lines draw in about 7, headers and titles rise in 6, highlighter sweeps
  in about 9.
- **Camera moves stay smooth:** focus pulls, the ground's push and drift.
- **On twelves (optional, per video):** `<EditorialGround twelves>` steps the
  graphics' own animation to 12 fps, a jerky, filmic collage feel, while the
  take, the captions and the camera moves stay smooth. It is the creator's
  call: offer it at the storyboard, and leave it off if it reads as lag.

## Music and sound

- A bed about 17 dB under the voice, riding the track's swell
  (`music-level.py`).
- Quiet paper sounds (about 0.07-0.14): a swish when a print lands, a soft
  marker stroke on each highlight, a focus sound on a focus pull, a
  keystroke per hook word. Missing from the pack: `scripts/make-sfx.py`
  makes `card-flick`, `marker-swipe`, `lens-focus` and `soft-tap`.

## Workflow

- Storyboard on by default: one beat per print or row of prints, plus the
  hook, each full screen and the split.

## Out

Tilted overlays over footage; italic serif accent words; slammed stamps;
hand-drawn circles or scribbles; see-through cards; redrawn logos; images
from the web; isometric objects; glow; emojis; purple "AI" gradients;
punch-ins inside a take.

## Preview (onboarding)

Hook: `WordHook` on their first words. Caption: one Newsreader chunk with
its key word in butter. Graphic: one of their screenshots as a `Print` with
a highlighter swipe on a line (or a placeholder print reading "your
screenshot here", the swipe on it).
