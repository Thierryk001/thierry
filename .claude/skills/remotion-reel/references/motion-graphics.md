# Motion graphics

How to design the graphics in a reel: what to illustrate, how, and what the
creator expects before they see anything. How many graphics, and in what
look, comes from the creator's profile (`brand/BRAND.md`) and its style
preset (`presets/`); layouts and caption positions from `layouts.md`. What
follows is craft that holds in any style; a style's own Out list adds to it.

## Two modes

- **"Illustrate it"** (or no instruction beyond the edit): pick the best idea
  per moment yourself, build it, and show it on the storyboard page
  (`storyboard.md`) where the creator leaves notes per beat. No proposal round.
- **"Pitch me"**: list 2-3 angles per moment first (frames, the words it
  hangs on, layout, style, assets), wait for their picks, then build.

The profile's Control line says which one is the default.

## Safe area (every graphic)

All motion-graphic content sits inside **x 90-990** and the Instagram 4:5 band
**y 285-1635**. Big serif type is the usual offender: a 200 px two-word serif
line runs about 1050 px wide, so size headlines to about 860 px. Thumbnail fans
and orbiting card rings drift past the sides too. After the render, measure the
real pixel extents (column scan or `drawbox` guides at x90/x990); never
eyeball it. Decorative full-bleed shapes (blobs, grounds) are exempt.

Timing: graphics enter a few frames before the spoken word and hold until the
next graphic replaces them. Camera moves inside a take are slow eased pushes,
and framing only jumps on a real cut.

## 1. Read the story, not the sentences

Find the script's shape: hook, setup, turn, payoff, CTA. Pick the moments where
a visual adds something the words can't; in a 50 s reel that is usually 3 to 6,
with talking head between them so each one lands (a style can ask for more,
or none). A graphic on every line is noise.

## 2. Give each moment a job

| Job | When | Treatment |
| --- | --- | --- |
| **Prove** | a claim, a stat, a result | the real source: paper, screenshot, metric, its actual figure or numbers |
| **Explain** | an idea or process | an analogy or diagram, drawn |
| **Show** | a product, a feature, a workflow | the creator's screen recording, or the UI redrawn |
| **Feel** | a story beat, a turn, a joke | an illustrated scene or mood |
| **Emphasize** | the line they lean on | cinematic type (below) |

Research claims always **prove** with the source's own figure, never a
metaphor (a creator picked a paper's own Figure 2 over a stylised arc). Show compared groups one at a time, each filling the frame, on one
shared scale.

## 3. Layout and style

- Layout per moment: full screen, 50/50 split pane, over the face, two-thirds
  panel, word behind the head (`layouts.md`).
- Style from the profile by default, so the channel stays consistent; the
  creator may name another look for a moment, or say "surprise me".
- **One style family within a video** so it feels designed; **a different
  family from the last video** so the channel doesn't repeat itself.
- Drawn analogies or the creator's own screenshots and recordings, decided
  per moment; never rule their assets out.
- **The house style.** When the profile or its style defines rules for full
  screens and splits, every full screen and split follows them. A reference
  creator's camera format or fonts are never copied, only what the creator
  says they took from them.
- **Real assets** (archival photos, objects, plates, footage) staged next to
  the code-made graphics: `real-assets.md` for sourcing, cut-outs and staging.

## The creator's theme

Motion graphics use the profile's look (its grounds, cards, label style,
headline type, accent colour and transitions) so every video reads as one
channel. Anything marked as an option (a second palette, another hook style)
is used only when the creator picks it for a video.

When the profile sets **colour per video** instead of one brand palette,
choose the palette from the video's idea at the storyboard stage (start from
their favourites), name it on the storyboard page, and keep it for the whole
video: one ground, one ink, one accent.

## Type, callouts and logos

- **One font per line** by default. A header, label or hook line keeps one
  face from first word to last; emphasis is colour (the accent). A designed
  type moment (section 4) may set its payoff word in another face, on a line
  of its own.
- **Step headers at one size:** "Step 1. Film it", the "Step 1." part in the
  accent colour. Never a giant number set against a small name.
- **Callouts done properly.** To point at a number on a screenshot:
  1. Outline the number itself.
  2. Drop a short, straight line of evenly spaced round dots that appear one by
     one (never half-drawn dashes).
  3. Land the label centred at the line's end. The line stops at the label's
     edge; it never crosses the screenshot, passes behind the label, or leaves
     a stray tail.
- **Real logos only**, never redrawn (`real-assets.md`).
- **No credit or reference text on exhibits** unless the creator asks.

## 4. Cinematic type

Designed words are allowed, including the exact words they are saying, when
the typography itself is the visual: a giant serif word filling the frame, a
word half behind the head, their video playing inside the letters, a full-screen
"script page" line with an italic payoff word, a title card with a timecode.

- **Words appear once.** While a graphic shows the words they are saying,
  hide the caption chunk carrying those words (only that chunk; the rest keep
  playing, `captions.md`).
- Use it for the line they lean on, sparingly: a few per video, mostly the hook
  and the turns. Plain restating of caption text in a box is still out.
- Type from the profile: its headline face for the big word, a heavy sans
  for weight contrast, its italic or accent face for the payoff word.
- Behind-the-head words need the person matte (`background-removal.md`).

## 5. Anchor to their words

- Every graphic starts on a word's frame or a cut, already moving (no fade-ins).
- Its key hits (a number landing, a piece snapping in, a card flipping) land on
  the words they illustrate. Map them to frames before building.
- Overlay images (screenshots, reel tiles) go big and centred, by default
  with the bottom edge above the eye line so the eyes stay visible; small
  tiles pushed to the edges are hard to read and get cut off on Instagram.
  Straight, square, no border, a soft shadow (`CARD_SHADOW`), fully opaque;
  rounded corners or a fade-in only when asked. Blur or crop other people's names and handles
  out of DM and comment screenshots.
- Anything that matters stays inside the IG 4:5 band (about y285 to y1635).
- Captions never sit hidden under a full-screen graphic or on the chin; move
  them.
- Sound: pops on lands, whooshes on moves, at the profile's level. Offer a
  plan the creator can prune.

## 6. The bar, and what is out

**Quality, not a house style.** It must look impressively made. Craft is in
the details: texture (grain, paper fibre, halftone), real light and shadow
(soft, low, on the object), weight in the motion (overshoot, squash, stepped
stop-motion when it suits), layered depth.

Out in every style: busy animated backgrounds behind a cut-out (they expose
matte errors; keep them plain, dark hides remnants best); skin smoothing;
see-through cards over the face; clip-art; image-generator art unless the
creator asks; anything the profile's Rules or Retired list names. Each style
preset adds its own Out list.

**Check before the creator sees it:** render a contact sheet of each
graphic's key frames and look at it full size. Does each one do its job
without the captions? Is anything flat, cramped, clipped by the safe area, or
covering the chin? Does every hit land on its word? Does any beat break a
saved Rule?

## 7. Capabilities worth having

A menu, not a checklist. All doable in Remotion in the profile's look unless noted:

- Cinematic type: frame-filling serif words, word behind head, video inside
  letters (text mask), script-page cards, title cards with timecodes.
- Proof: real screenshots that pop, zoom to the key line and get highlighted;
  metric cards; a wall of the creator's past reels.
- Product: redrawn UI that types and reacts; phone mockups playing a flow;
  instruction or ticket cards; keyboard keycaps for shortcuts; app icons
  popping in and getting struck out.
- Editing showcase: film strips of raw footage with cuts marked; before and
  after colour grades on the live footage; a storyboard of frames assembling;
  the edit's own review page shown as an insert.
- Illustration: storybook scenes, drawn portraits with callouts, hero objects,
  data fields from real figures, a mascot or object rebuilt in 3D voxels, flat
  2D and pencil.
- Transitions: whip blur, match cut into a colour field, iris.
- Isometric figures (`isometric-figures.md`): the idea built as a small
  working machine (a lock, a gauge, a chute), many precise parts, one lit
  part moving on the creator's words (with the anatomy skill, if installed).
- Via HyperFrames, one asset at a time (`hyperframes-hybrid.md`): shader
  gradients and transitions, Three.js 3D, liquid glass.

## Tools

- The anatomy skill, if installed: isometric explainer figures (method, parts
  vocabulary, geometry kit, examples). Bridged into Remotion by
  `components/iso/` (`isometric-figures.md`), which works without it.
- The video-shotcraft skill, if installed: shot recipes with Remotion demos
  (camera, data, effects, transitions, typography, UI entrances). Browse the
  matching category when designing a move.
- Halftone cutouts: background-remove a still (`npx hyperframes
  remove-background img.png -o cut.png`), cut a clean scissor line, halftone
  it in Python with a 45° dot screen and a cream outline.
