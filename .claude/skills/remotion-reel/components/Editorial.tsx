import React from "react";
import { Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadNewsreader } from "@remotion/google-fonts/Newsreader";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadCondensed } from "@remotion/google-fonts/BarlowCondensed";

// ---------------------------------------------------------------------------
// The Editorial style's pieces (presets/editorial.md): a documentary-explainer
// look for real material. Screenshots and photos the creator supplies become
// prints on paper; the line they say gets a highlighter swipe; the camera
// pulls focus onto the part that matters. Copy into src/shared/ the first
// time a video uses it.
//
//   EditorialGround  the video's ground (paper or dark) and motion (smooth,
//                    or stepped "on twelves"), set once around the composition
//   PaperGround      the layered ground: paper or charcoal, line art, grit,
//                    grain that boils, a vignette (full screens, split panes)
//   Print            a screenshot, photo or recording mounted on paper: lands
//                    with a snap, optional label strip, source line, torn
//                    edge, highlighter swipes, a focus pull. Straight over
//                    footage; a small tilt only inside a full-screen graphic
//   Marker           highlighter text (a rough-edged band on paper; on dark
//                    the word sweeps white to butter)
//   SerifCaption     Newsreader captions, key word in butter
//   SerifHeader      a step header in the same serif ("1." in butter)
//   CondensedTitle   a condensed bold sans title; key words flip to full
//                    weight on their frame
//   Citation         a source line in tracked mono, at a margin
//   Sticker          a cut-out (logo or photo) with a white sticker edge
//   InkLine          a solid line drawn on, optional arrowhead
//
// Every position is in 1080x1920 frame px; boxes inside a screenshot are in
// the screenshot's own px (measure them on the file, never guess).
// ---------------------------------------------------------------------------

export const { fontFamily: SERIF } = loadNewsreader("normal", { weights: ["500", "600"] });
export const { fontFamily: MONO } = loadMono("normal", { weights: ["500"] });
export const { fontFamily: CONDENSED } = loadCondensed("normal", { weights: ["500", "800"] });

export const ED = {
  paper: "#F6F1E6",
  ink: "#1D1B17",
  muted: "#7A7264",
  charcoal: "#161616", // the dark ground
  white: "#F2EFE8", //    text on the dark ground: a muted white, not a glaring #FFF
  butter: "#F8F9B8", //   key words over footage; the highlighter on dark screenshots
  marker: "#F3E57A", //   the highlighter on paper: butter, deep enough to read on cream
};

// Timing. Motion snaps: an explosive start and a dead stop, like a hard
// analog cut, never a float or a bounce. Camera moves (focus pulls, pushes,
// the ground's drift) stay smooth.
export const ED_TIME = {
  snap: Easing.bezier(0.05, 0.9, 0.12, 1),
  sweep: Easing.bezier(0.45, 0, 0.1, 1), // the highlighter: speeds up, then stops dead at the word's end
  land: 7, //     frames a print takes to land
  boil: 12, //    the texture boil, and stepped motion "on twelves", in fps
};

export const PRINT_SHADOW = "0 22px 44px rgba(24,18,10,0.34), 0 2px 5px rgba(24,18,10,0.22)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number, e: (t: number) => number = ED_TIME.snap) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

export type Box = { x: number; y: number; w: number; h: number };

// --- the video's ground and motion, picked once per video ----------------------------
// <EditorialGround ground="paper" | "dark" twelves?> around the composition.
// Every PaperGround and every piece set on the ground (mode="ground"
// captions and headers, InkLine, Marker, CondensedTitle, Citation) follows the
// ground, so a video never mixes the two. `twelves` steps the graphics' own
// animation to 12 fps (a jerky, filmic collage feel) while the take, the
// captions and the camera moves stay smooth.
export type Ground = "paper" | "dark";
const EdContext = React.createContext<{ ground: Ground; twelves: boolean }>({ ground: "paper", twelves: false });
export const EditorialGround: React.FC<{ ground: Ground; twelves?: boolean; children: React.ReactNode }> = ({ ground, twelves = false, children }) => (
  <EdContext.Provider value={{ ground, twelves }}>{children}</EdContext.Provider>
);
export const useGround = () => React.useContext(EdContext).ground;
// the frame a graphic animates on: stepped to 12 fps when the video is "on twelves"
const stepFrame = (f: number) => Math.floor((f * ED_TIME.boil) / 30) * (30 / ED_TIME.boil);
export const useEdFrame = () => {
  const f = useCurrentFrame();
  return React.useContext(EdContext).twelves ? stepFrame(f) : f;
};
// the boil: a counter that ticks 12 times a second, for textures that crawl
const useBoil = () => Math.floor((useCurrentFrame() * ED_TIME.boil) / 30);
export const onGround = (g: Ground) => (g === "dark" ? { ink: ED.white, muted: "rgba(242,239,232,0.58)" } : { ink: ED.ink, muted: ED.muted });

// a small deterministic random, so every render of a frame is identical
const rand = (seed: number) => {
  let s = Math.floor(Math.abs(seed)) % 2147483646 + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

// --- paper -------------------------------------------------------------------
let grainId = 0;
const Grain: React.FC<{ o?: number; blend?: "multiply" | "screen" }> = ({ o = 0.16, blend = "multiply" }) => {
  const id = React.useMemo(() => `edgrain${grainId++}`, []);
  const boil = useBoil();
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: o, mixBlendMode: blend }}>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7 + (boil % 8)} stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 1.1 -0.2" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
};

// Layered grounds (presets/editorial.md, "Backgrounds"), bottom to top:
//   the base     cream paper, or charcoal on the dark ground
//   lines        line art, white on transparent (texture-make.py or texture-prep.py "lines"):
//                ink at ~12% on paper, muted white at ~14% on dark
//   grit         newsprint as neutral grey ("grit"): brightened and multiplied at
//                ~30% on paper (fibres and print, no greying), overlay at ~10% on dark
//   a vignette   a warm edge burn on paper, crushed blacks at the edges on dark,
//                so the middle (and the text on it) pops
//   grain        that boils at 12 fps
// The lines drift down and the grit up, slowly, from `from`, and both crawl by
// a pixel on the boil, so the ground never sits still or reads as flat colour.
export const PaperGround: React.FC<{
  top?: number;
  height?: number;
  push?: number; //          a slow scale on the whole ground (1 to 1.04 over a full screen)
  variant?: Ground; //        default: the video's ground (EditorialGround)
  lines?: string; //         public/ path
  grit?: string; //          public/ path
  linesOpacity?: number;
  gritOpacity?: number;
  from?: number; //          the frame the ground appears (the drift starts there)
}> = ({ top = 0, height = 1920, push = 1, variant, lines, grit, linesOpacity, gritOpacity, from = 0 }) => {
  const f = useCurrentFrame();
  const ground = useGround();
  const boil = useBoil();
  variant = variant ?? ground;
  const t = Math.max(0, f - from);
  const dark = variant === "dark";
  const r = rand(boil * 7919 + 3);
  const jx = (r() - 0.5) * 1.6, jy = (r() - 0.5) * 1.6;
  const layer = (src: string, y: number, style: React.CSSProperties) => (
    <Img src={staticFile(src)} style={{ position: "absolute", left: -90 + jx, top: y + jy, width: 1260, height: "auto", maxWidth: "none", pointerEvents: "none", ...style }} />
  );
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height, overflow: "hidden", background: dark ? ED.charcoal : ED.paper }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        <div style={{ position: "absolute", inset: 0, background: dark ? "radial-gradient(900px 800px at 50% 42%, rgba(255,255,255,0.07), rgba(255,255,255,0) 72%)" : "radial-gradient(1200px 900px at 50% 40%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%)" }} />
        {lines ? layer(lines, -100 + Math.min(90, t * 0.25), { opacity: linesOpacity ?? (dark ? 0.14 : 0.12), filter: dark ? "brightness(0.92)" : "brightness(0)" }) : null}
        {grit ? layer(grit, -10 - Math.min(80, t * 0.12), dark ? { opacity: gritOpacity ?? 0.1, mixBlendMode: "overlay" } : { opacity: gritOpacity ?? 0.3, mixBlendMode: "multiply", filter: "brightness(1.65) contrast(1.1)" }) : null}
      </div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: dark ? "radial-gradient(130% 85% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" : "radial-gradient(130% 85% at 50% 45%, rgba(90,62,30,0) 60%, rgba(90,62,30,0.14) 100%)" }} />
      <Grain o={dark ? 0.08 : 0.16} blend={dark ? "screen" : "multiply"} />
    </div>
  );
};

// --- the highlighter ------------------------------------------------------------------
// For numbers only: the views, followers, money or dates the creator says, as
// they say them. Never on every print, never on words (Michael's note,
// 2026-11-06: "it's too much"). A marker stroke, not a box: the band's top and bottom wobble a little and its
// ends are slanted, like a real highlighter pass (kept subtle; no scribbles).
const ROUGH = "M1.5 4.2 L14 2.9 L27 3.6 L41 2.4 L55 3.3 L69 2.2 L83 3.0 L98.2 1.8 L99.6 7 L99.2 13 L98 18.3 L83 17.4 L69 18.5 L55 17.2 L41 18.3 L27 17.1 L14 18.1 L0.6 17.6 L0 11 Z";
const ROUGH_CLIP = "polygon(1.5% 21%, 14% 14.5%, 27% 18%, 41% 12%, 55% 16.5%, 69% 11%, 83% 15%, 98.2% 9%, 99.6% 35%, 99.2% 65%, 98% 91.5%, 83% 87%, 69% 92.5%, 55% 86%, 41% 91.5%, 27% 85.5%, 14% 90.5%, 0.6% 88%, 0% 55%)";
const roughBand = (color: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 20' preserveAspectRatio='none'><path d='${ROUGH}' fill='${color}'/></svg>`)}")`;

// The swipe runs left to right over `dur` frames from `at`, behind ink text.
export const Marker: React.FC<{ at: number; dur?: number; children: React.ReactNode; color?: string; on?: Ground }> = ({ at, dur = 9, children, color = ED.marker, on }) => {
  const f = useEdFrame();
  const ground = useGround();
  const t = ease(f, at, at + dur, ED_TIME.sweep);
  // on the dark ground a band would hide the dark text it has not reached yet: the word itself
  // sweeps from white to butter instead (a print's label strip is paper, so it passes on="paper")
  if ((on ?? ground) === "dark") {
    const p = t * 100;
    return (
      <span style={{ backgroundImage: `linear-gradient(90deg, ${ED.butter} ${p}%, ${ED.white} ${p}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
        {children}
      </span>
    );
  }
  return (
    <span style={{ color: ED.ink, backgroundImage: roughBand(color), backgroundRepeat: "no-repeat", backgroundSize: `${t * 100}% 70%`, backgroundPosition: "0 82%", padding: "0 0.14em", margin: "0 -0.14em", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
      {children}
    </span>
  );
};

// --- the print ---------------------------------------------------------------
export type Swipe = { at: number; box: Box; dur?: number }; //  a highlighter over text in the screenshot
export type Focus = { at: number; box: Box; scale?: number; dur?: number }; //  pull focus onto a region
export type PrintLabel = { text: string; hi?: string; hiAt?: number; size?: number };

// a torn paper edge: jagged points along all four sides, fixed per print
const tornEdge = (W: number, H: number, seed: number, amp = 5, step = 9) => {
  const r = rand(seed);
  const pts: string[] = [];
  const p = (x: number, y: number) => pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`);
  for (let x = 0; x < W; x += step) p(x, r() * amp);
  for (let y = 0; y < H; y += step) p(W - r() * amp, y);
  for (let x = W; x > 0; x -= step) p(x, H - r() * amp);
  for (let y = H; y > 0; y -= step) p(r() * amp, y);
  return `polygon(${pts.join(",")})`;
};

export const Print: React.FC<{
  src: string; //                public/ path
  crop: [number, number, number, number]; // x0 y0 x1 y1 in the file's px (the whole file if it is already cropped)
  natural: [number, number]; //  the file's size
  x: number; //                  the print's left edge (paper included)
  y: number; //                  its top edge
  w: number; //                  the image's width (the paper adds 2 * pad)
  at: number; //                 first frame (enter 4-8 frames before the word)
  out?: number; //               last frame (hard out)
  tilt?: number; //              degrees: 0 over footage (overlays stay straight); -2 to 2 only inside a full-screen graphic
  pad?: number; //               the paper border
  label?: PrintLabel; //         a strip under the image, typed in the serif
  cite?: string; //              a source line in tracked mono along the bottom margin ("INSTAGRAM · INSIGHTS")
  edge?: "clean" | "torn"; //    torn: a clipping torn from a page (archival items, details); clean: a print
  swipes?: Swipe[]; //           dark screenshots: a butter band in difference blend, so light text reads dark on butter
  focus?: Focus;
  safe?: boolean; //             keep the zoomed print inside the safe area (x90-990, y285-1635)
  video?: { trimBefore?: number; rate?: number }; // src is a recording: it plays from `at`, muted (a focus then dims round the box instead of blurring: one decoder per file)
  children?: React.ReactNode; // overlays, in the screenshot's px
}> = ({ src, crop, natural, x, y, w, at, out = Infinity, tilt = 0, pad = 16, label, cite, edge = "clean", swipes = [], focus, safe = true, video, children }) => {
  const smooth = useCurrentFrame();
  const f = useEdFrame();
  if (smooth < at || smooth >= out) return null;
  const cw = crop[2] - crop[0], ch = crop[3] - crop[1];
  const s = w / cw, h = ch * s;
  const labelH = label ? Math.round((label.size ?? 40) * 1.55) : 0;
  const citeH = cite ? 30 : 0;
  const W = w + 2 * pad, H = h + 2 * pad + labelH + citeH;
  // lands with a snap: a touch big, then dead still (a tilted print also turns into place)
  const land = ease(f, at, at + ED_TIME.land);
  const scaleIn = 1.06 - 0.06 * land;
  const turn = tilt + (1 - land) * Math.sign(tilt) * 2.5;
  // focus pull: a camera move, so it stays smooth
  const ft = focus ? ease(smooth, focus.at, focus.at + (focus.dur ?? 16), Easing.inOut(Easing.cubic)) : 0;
  const fz = focus ? 1 + ((focus.scale ?? 1.14) - 1) * ft : 1;
  const fo = focus ? { x: pad + (focus.box.x + focus.box.w / 2) * s, y: pad + (focus.box.y + focus.box.h / 2) * s } : { x: W / 2, y: H / 2 };
  // the zoom grows round the focus; slide it back inside the safe area if it would cross an edge
  const keep = (p0: number, size: number, o: number, lo: number, hi: number) => {
    const a0 = p0 + o * (1 - fz), a1 = a0 + size * fz;
    if (a1 - a0 > hi - lo) return (lo + hi) / 2 - (a0 + a1) / 2;
    return a0 < lo ? lo - a0 : a1 > hi ? hi - a1 : 0;
  };
  const dx = safe && fz > 1 ? keep(x, W, fo.x, 90, 990) : 0;
  const dy = safe && fz > 1 ? keep(y, H, fo.y, 285, 1635) : 0;
  const place: React.CSSProperties = { position: "absolute", left: -crop[0] * s, top: -crop[1] * s, width: natural[0] * s, height: natural[1] * s, maxWidth: "none" };
  const img = (style: React.CSSProperties) => <Img src={staticFile(src)} style={{ ...place, ...style }} />;
  const fb = focus ? { l: focus.box.x * s - 10, t: focus.box.y * s - 10, r: w - (focus.box.x + focus.box.w) * s - 10, b: h - (focus.box.y + focus.box.h) * s - 10 } : null;
  const torn = edge === "torn";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, opacity: Math.min(1, (f - at + 1) / 2), transform: `rotate(${turn}deg) scale(${scaleIn})`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px) scale(${fz})`, transformOrigin: `${fo.x}px ${fo.y}px`, filter: torn ? "drop-shadow(0 14px 18px rgba(24,18,10,0.3)) drop-shadow(0 2px 3px rgba(24,18,10,0.22))" : undefined }}>
        <div style={{ position: "absolute", inset: 0, background: ED.paper, boxShadow: torn ? undefined : PRINT_SHADOW, overflow: "hidden", clipPath: torn ? tornEdge(W, H, Math.round(x * 31 + y * 17 + at)) : undefined }}>
          <Grain o={0.12} />
        </div>
        <div style={{ position: "absolute", left: pad, top: pad, width: w, height: h, overflow: "hidden", background: "#000", isolation: "isolate" }}>
          {video ? (
            <Sequence from={at} layout="none">
              <OffthreadVideo src={staticFile(src)} muted trimBefore={video.trimBefore} playbackRate={video.rate ?? 1} style={place} />
            </Sequence>
          ) : (
            img({ filter: ft > 0 ? `blur(${5 * ft}px) brightness(${1 - 0.32 * ft})` : undefined })
          )}
          {fb && ft > 0 && !video ? <div style={{ position: "absolute", inset: 0, clipPath: `inset(${fb.t}px ${fb.r}px ${fb.b}px ${fb.l}px round 10px)` }}>{img({})}</div> : null}
          {fb && ft > 0 && video ? <div style={{ position: "absolute", left: fb.l, top: fb.t, width: w - fb.l - fb.r, height: h - fb.t - fb.b, borderRadius: 10, boxShadow: `0 0 0 3000px rgba(0,0,0,${0.45 * ft})` }} /> : null}
          {swipes.map((sw, i) => {
            const t = ease(f, sw.at, sw.at + (sw.dur ?? 9), ED_TIME.sweep);
            if (t <= 0) return null;
            return <div key={i} style={{ position: "absolute", left: sw.box.x * s - 4, top: sw.box.y * s, width: (sw.box.w * s + 8) * t, height: sw.box.h * s, background: ED.butter, mixBlendMode: "difference", clipPath: ROUGH_CLIP }} />;
          })}
          <div style={{ position: "absolute", left: 0, top: 0, width: cw, height: ch, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
        </div>
        {label ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: pad + h, height: labelH + pad, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontWeight: 600, fontSize: label.size ?? 40, color: ED.ink, letterSpacing: "-0.01em" }}>
            <LabelText label={label} />
          </div>
        ) : null}
        {cite ? (
          <div style={{ position: "absolute", left: pad, right: pad, bottom: Math.max(6, pad - 8), height: citeH, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 500, fontSize: 15, letterSpacing: "0.18em", textTransform: "uppercase", color: ED.muted, whiteSpace: "nowrap", overflow: "hidden" }}>
            {cite}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const LabelText: React.FC<{ label: PrintLabel }> = ({ label }) => {
  const { text, hi, hiAt } = label;
  if (!hi || hiAt === undefined || !text.includes(hi)) return <span>{text}</span>;
  const [a, ...rest] = text.split(hi);
  return (
    <span>
      {a}
      <Marker at={hiAt} on="paper">{hi}</Marker>
      {rest.join(hi)}
    </span>
  );
};

// --- captions and headers --------------------------------------------------------
export type SerifWord = { text: string; emph?: boolean };

// light: white over footage, a dark stroke painted behind the fill and a soft
// shadow, so it reads on light walls too; key word in butter.
// ink: over paper, no stroke; a key word that is a number gets the highlighter
// (the highlighter is for numbers only), any other key word stays plain ink.
// mode "ground": over the video's paper or dark ground (ink on paper, light on dark)
export const SerifCaption: React.FC<{ words: SerifWord[]; y: number; mode?: "light" | "ink" | "ground"; size?: number; from?: number }> = ({ words, y, mode = "light", size = 84, from = 0 }) => {
  const ground = useGround();
  if (mode === "ground") mode = ground === "dark" ? "light" : "ink";
  if (mode === "ink") {
    return (
      <div style={{ position: "absolute", left: 90, right: 90, top: y - size * 0.86, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.1, color: ED.ink, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
        {words.map((w, i) => (
          <React.Fragment key={i}>
            {i > 0 ? " " : ""}
            {w.emph && /\d/.test(w.text) ? <Marker at={from} dur={6}>{w.text}</Marker> : w.text}
          </React.Fragment>
        ))}
      </div>
    );
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.42))" }}>
      <text x={540} y={y} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={size} letterSpacing={-0.5} stroke="rgba(18,15,11,0.88)" strokeWidth={size * 0.11} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
        {words.map((w, i) => (
          <tspan key={i} fill={w.emph ? ED.butter : "#FFFFFF"}>{(i > 0 ? " " : "") + w.text}</tspan>
        ))}
      </text>
    </svg>
  );
};

// "1. Test every idea first": the lead in butter, one serif, one size.
export const SerifHeader: React.FC<{ lead?: string; text: string; y: number; at: number; mode?: "light" | "ink" | "ground"; size?: number }> = ({ lead, text, y, at, mode = "light", size = 76 }) => {
  const ground = useGround();
  if (mode === "ground") mode = ground === "dark" ? "light" : "ink";
  const f = useEdFrame();
  const t = ease(f, at, at + 6);
  const dy = (1 - t) * 14;
  if (mode === "ink") {
    return (
      <div style={{ position: "absolute", left: 90, right: 90, top: y - size * 0.86 + dy, opacity: t, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: size, color: ED.ink, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
        {lead ? <span style={{ color: ED.muted }}>{lead}</span> : null}
        {lead ? " " : ""}
        {text}
      </div>
    );
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: t, transform: `translateY(${dy}px)`, filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.42))" }}>
      <text x={540} y={y} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={size} letterSpacing={-0.5} stroke="rgba(18,15,11,0.88)" strokeWidth={size * 0.11} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>
        {lead ? <tspan fill={ED.butter}>{lead + " "}</tspan> : null}
        <tspan fill="#FFFFFF">{text}</tspan>
      </text>
    </svg>
  );
};

// --- condensed titles ------------------------------------------------------------------
// Barlow Condensed, uppercase: chart titles, column heads, a full screen's
// kicker. Never a second font inside one line. Words start light and muted and
// flip to full weight on their `at` frame, instantly (no fade): the
// "word-by-word focus". A word with `accent` lands in the highlighter colour
// (butter on dark, ink with a marker band on paper).
export type TitleWord = { text: string; at?: number; accent?: boolean };
export const CondensedTitle: React.FC<{ words: TitleWord[]; y: number; at: number; cx?: number; size?: number; align?: "center" | "left" | "right" }> = ({ words, y, at, cx = 540, size = 58, align = "center" }) => {
  const f = useEdFrame();
  const ground = useGround();
  const { ink, muted } = onGround(ground);
  if (f < at) return null;
  const t = ease(f, at, at + 6);
  const left = align === "center" ? cx - 500 : align === "left" ? cx : cx - 1000;
  return (
    <div style={{ position: "absolute", left, width: 1000, top: y - size * 0.82 + (1 - t) * 10, opacity: t, textAlign: align, fontFamily: CONDENSED, fontSize: size, lineHeight: 1, letterSpacing: "0.01em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {words.map((w, i) => {
        const on = f >= (w.at ?? at);
        const style: React.CSSProperties = { fontWeight: on ? 800 : 500, color: on ? (w.accent && ground === "dark" ? ED.butter : ink) : muted };
        return (
          <React.Fragment key={i}>
            {i > 0 ? " " : ""}
            {w.accent && on && ground !== "dark" ? <span style={style}><Marker at={w.at ?? at} on="paper">{w.text}</Marker></span> : <span style={style}>{w.text}</span>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// --- source lines ----------------------------------------------------------------------
// "SOURCE: INSTAGRAM INSIGHTS": tiny tracked mono at a margin of the frame or
// a pane, never inside the caption band. On a print, use Print `cite`.
export const Citation: React.FC<{ text: string; x: number; y: number; align?: "left" | "right"; at?: number }> = ({ text, x, y, align = "left", at = 0 }) => {
  const f = useEdFrame();
  const { muted } = onGround(useGround());
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: align === "left" ? x : x - 900, width: 900, top: y - 14, textAlign: align, fontFamily: MONO, fontWeight: 500, fontSize: 16, letterSpacing: "0.18em", textTransform: "uppercase", color: muted, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

// --- sticker --------------------------------------------------------------------
// A cut-out with a white sticker edge (a logo file, or a photo cut out with
// scripts/cutout.py). Snaps on; never a slammed stamp. Straight over footage;
// a tilt only inside a full-screen graphic.
export const Sticker: React.FC<{ src: string; cx: number; cy: number; size: number; at: number; out?: number; tilt?: number; edge?: number }> = ({ src, cx, cy, size, at, out = Infinity, tilt = 0, edge = 7 }) => {
  const smooth = useCurrentFrame();
  const f = useEdFrame();
  if (smooth < at || smooth >= out) return null;
  const k = ease(f, at, at + 6);
  const e = edge;
  const ring = [[e, 0], [-e, 0], [0, e], [0, -e], [e * 0.7, e * 0.7], [-e * 0.7, e * 0.7], [e * 0.7, -e * 0.7], [-e * 0.7, -e * 0.7]]
    .map(([dx, dy]) => `drop-shadow(${dx}px ${dy}px 0 #FFFFFF)`).join(" ");
  return (
    <Img src={staticFile(src)} style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, height: size, objectFit: "contain", transform: `rotate(${tilt}deg) scale(${1.15 - 0.15 * k})`, opacity: Math.min(1, k * 3), filter: `${ring} drop-shadow(0 10px 16px rgba(24,18,10,0.35))` }} />
  );
};

// --- a solid line, drawn on ------------------------------------------------------
export const InkLine: React.FC<{ x0: number; y0: number; x1: number; y1: number; at: number; dur?: number; arrow?: boolean; w?: number; color?: string }> = ({ x0, y0, x1, y1, at, dur = 7, arrow = false, w = 5, color }) => {
  const f = useEdFrame();
  const g = useGround();
  color = color ?? onGround(g).ink;
  const t = ease(f, at, at + dur);
  if (t <= 0) return null;
  const xe = x0 + (x1 - x0) * t, ye = y0 + (y1 - y0) * t;
  const a = Math.atan2(y1 - y0, x1 - x0), L = 18;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <line x1={x0} y1={y0} x2={xe} y2={ye} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {arrow && t > 0.85 ? (
        <path d={`M${xe - L * Math.cos(a - 0.55)} ${ye - L * Math.sin(a - 0.55)} L${xe} ${ye} L${xe - L * Math.cos(a + 0.55)} ${ye - L * Math.sin(a + 0.55)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
    </svg>
  );
};
