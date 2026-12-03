# Isometric figures (anatomy)

For educational beats: explain an idea by building it as a small, real,
working machine, drawn in isometric with many precise solid parts. A cache
becomes a pin-tumbler lock, a rate limiter a token bucket, a queue a coin
chute. The design method and the geometry kit come from the **anatomy** skill
(`~/.claude/skills/anatomy`, MIT, github.com/wheresryan22/anatomy; install it
by cloning that repo into `~/.claude/skills/anatomy`, `git pull` there to
update). **Not installed:** the kit this skill ships (`components/iso/`, its
`example-dial.tsx` and the built `figures/`) and the rules on this page are
enough to build figures; skip the steps that read anatomy's own files. This page is
how to use it inside a reel.

## When

- A full screen or the graphic half of a 50/50 split, on a beat where the creator
  explains how something works. The object is the explanation, so it suits
  the "how" moments, not the proof or the hook.
- Not for proof (their own screenshots and numbers) and not for product UI (real
  products stay real, `motion-graphics.md`).
- One figure can return: built in one beat, back with a part lit in the recap.

## Design it with the anatomy skill

Load `~/.claude/skills/anatomy/SKILL.md` and read its `references/craft.md`
before designing. Open the closest example in `examples/` first (the dial
indicator is the smallest). Follow its workflow steps 2 to 7: the truth first,
invent the object, a parts list of 40 or more, plan the world, build the
geometry once, paint back to front. A reel beat is a **Figure** (40 to 80
parts), never an Epic.

Leave out what a reel doesn't need:

- the card (Fig label, title, hint, live readout) and the legend: the voice
  and the captions carry the words;
- pointer, keyboard and idle-tour behaviour: the motion follows the creator's words;
- WebGL layers and the 3D mode: they need the kit's browser runtime and are
  not bridged. Keep reel figures pure SVG.

## Build it in Remotion

Copy `components/iso/` (the kit core `iso-kit.ts` and `IsoStage.tsx`) into
`src/shared/iso/`. `components/iso/example-dial.tsx` is the dial-indicator
example ported whole: the build script's part functions copied as they were,
the page and live script dropped.

Built figures live in `components/iso/figures/` (copied with the kit, so
`src/shared/iso/figures/`): a `Laptop` with any HTML on its screen, a
mirrorless `Camera`, the macOS `Folder` that files prints, and in `Objects` a
paint-swatch `FanDeck`, a film `Splicer` and a `Turntable`. Each takes
`colors` from the video's palette. Reuse one when it is the right object, and
put any new figure worth reusing here, never only in a video's own folder
(video folders are retired when the video is done).

```tsx
import * as k from "../shared/iso/iso-kit";
import { IsoStage, Svg, replay, followStep, springStep } from "../shared/iso/IsoStage";

const P = k.fitProjection(points, 600, 380, { pad: 30, azimuth: 42 }); // module level
const BACK = [plate(), rails(), fixture()].join("");                 // static parts, built once
const CARRIAGE = carriage();                                        // a moving part, built at rest

<IsoStage x={90} y={520} width={900} view={[600, 380]} colors={{ ground, ink, accent, theme: "dark" }}>
  <Svg markup={BACK} />
  <Svg markup={CARRIAGE} at={[x, 0, 0]} P={P} />
  <path className="iso-line" data-tone="lit" d={needleAt(turn)} />  {/* reshaped per frame */}
</IsoStage>
```

- **Colour** comes from the video's palette (the brand sheet): `ground`,
  `ink`, `accent`, and `theme` dark or light. `isoVars` derives the kit's
  tones from those three. The accent goes on the one lit part (the kit's
  `lit: true`), the part the viewer should watch.
- **Motion:** to keep the example's feel, port its tick logic and
  `replay(frame, fps, init, tick)` it, so every frame renders on its own.
  Anchor the targets to the creator's words: switch a target 4 to 8 frames before the
  word, then let the follow or spring settle. Moving parts are built once at
  rest and moved with `<Svg at>`. Only a part whose shape changes is rebuilt
  per frame.
- **Size:** inside the safe area (x 90-990, y 285-1635). A full-screen
  figure is about 900 px wide. Line weight stays at the default 1.6 px; the
  kit's 0.6 px web hairline shimmers in H.264.
- **Builds and reveals:** parts can rise into place in painter's order
  (opacity plus a short `at` drop), and an exploded view can open on a
  spoken word. One new part or motion per spoken idea. `IsoStage fill={0..1}` fades
  the solids' paint under their lines: at 0 the figure is a see-through
  construction sketch, at 1 it is solid (sketch it on one word, ink it on the
  next).
- **Round parts on any axis** (a lens pointing at the viewer, a knob on a
  vertical face): `components/iso/lathe.mjs` with its kit core `iso-kit.mjs`,
  both copied from anatomy, typed by `lathe.d.mts`
  (`import * as G from "../shared/iso/lathe.mjs"`; `G.frameAlong`, `G.disc`,
  `G.solidOf`, `G.ribsOf` with `fadedSvg`, `G.circleOf`, `G.arcOf`).
- **Pipes, cables, branches** (anything that bends along a 3D route):
  `components/iso/tube.mjs` (anatomy's `tubePieces` / `tubeSvg`, typed by
  `tube.d.mts`). Smooth the route first (Catmull-Rom), pass the radius as a
  function of 0..1 to taper it (a trunk), and sort the returned chunks by
  `depthOf(piece.mid)` with the other parts. Grow one on a word with
  `G.cut(route, 0, length * t)`. A shape that must read as a glyph (a
  branch curling into a question mark) is drawn in the plane facing the
  viewer: `u = cross(viewOf(P), z)`, `w = cross(u, view)`. Organic parts
  (leaves on a tree) are small planar shapes placed on a dome with the
  kit's facing tone (`G.toneOf`); a bonsai whose leaves are followers is the example to aim for.
- **Things that file into the figure** (cards into a drawer, a clip onto a
  bench): HTML on a world plane, a CSS `matrix()` built from three projected
  points, layered between two `IsoStage`s that share the view: the parts
  behind it, the element, then the parts in front.
- **On paper** (a light ground): `theme: "light"`; solids come out a shade
  lighter than the paper, lines in the ink. Prints of real screenshots get a
  white mat and a warm shadow rather than glass.

## Techniques (each proved in a sampler clip)

- **Exploded view:** keep each assembly its own string and move it with
  `<Svg at>` along the way it really comes off (a lid up and back, key rows
  up in a wave, lens rings along the lens axis). Parts keep their painter's
  order as long as each moves toward the viewer or upward.
- **Cutaway:** build the box as open walls (floor, far walls, the parts on
  them, then the near walls and top) and slide the panel the viewer faces
  off along its normal, fading it. Pick the camera so the opened side is the
  frontal one (with azimuth under 45 the +x face is frontal, over 45 the +y).
- **Live readout:** drive the motion with `replay` and print the number from
  the same state, so the needle and the digits can't disagree.
- **Physical chart:** data as objects: stacked blocks on a plate with a
  ticked post, drawers sized by value, a tank's level. Blocks drop in with
  gravity, one column at a time, bottom to top.
- **Tray of prints (bento):** prints lie on the floor plane via a CSS matrix
  from three projected points; draw landed prints between the floor and the
  walls, and a print still falling above the walls until it lands.
- **3D turn:** build the parts from a projection argument (a module-level
  `let P` swapped inside a `parts(P)` function works), and per frame make a
  projection at the new azimuth with a fixed scale, its origin solved so the
  object's centre stays put. A fixed painter's order holds while the azimuth
  stays between about 5 and 85 degrees.

## Verify

- Range-render the beat, then read the frames full size and as 2x to 4x crops
  of every joint, as anatomy asks ("zoom in first"). Check that every line
  ends on something, nothing passes through anything, and the lit part reads
  at phone size.
- For a figure with pipes, cables or round parts, run anatomy's audit on a
  standalone build of the same geometry (`node build.mjs --audit`, then
  `scripts/lines.mjs`) before porting it.
