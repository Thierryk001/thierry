import React from "react";
import {
  AbsoluteFill, OffthreadVideo, Audio, Sequence, staticFile,
  useCurrentFrame, interpolate, spring, useVideoConfig, Easing,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"] });

// Montreal palette for this reel: white card, near-black ink, flag blue and red.
const INK = "#111418";
const BLUE = "#1f4fd1";
const RED = "#d52b1e";

// Hook runs over the first segment (0 - 5.10 s) of base.mp4.
const HOOK_END = 150; // soft join into "here are the top three" at 4.93-5.03 s

const money = (k: number) => `$${Math.round(k)}K`;

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 14, stiffness: 180 } });
  const out = interpolate(f, [HOOK_END - 5, HOOK_END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // counter ticks 498 -> 984 while he says "almost doubled" (~3.7 - 4.6 s), starting at 1.0 s
  const k = interpolate(f, [30, 132], [498, 984], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
  });
  const done = f >= 132;
  const chip = spring({ frame: f - 132, fps, config: { damping: 12, stiffness: 220 } });
  const tag = spring({ frame: f - 45, fps, config: { damping: 13, stiffness: 200 } });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* solid card, sized to cover the old burned-in sticker (x 118-962, y 294-533 at full zoom) */}
      <div style={{
        position: "absolute", left: 100, top: 282, width: 880, height: 262,
        background: "#fff", borderRadius: 22, boxShadow: "0 6px 18px rgba(0,0,0,.18)",
        transform: `scale(${0.85 + 0.15 * pop})`, opacity: pop,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        fontFamily, color: INK, textAlign: "center",
      }}>
        <div style={{ fontWeight: 800, fontSize: 58, lineHeight: 1.06, letterSpacing: "-0.02em" }}>
          These 3 Montreal areas<br />almost <span style={{ color: RED }}>DOUBLED</span> in value
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 14 }}>
          <span style={{ fontWeight: 800, fontSize: 46, color: BLUE, fontVariantNumeric: "tabular-nums" }}>
            $498K<svg width="44" height="30" viewBox="0 0 44 30" style={{ margin: "0 10px", verticalAlign: "middle" }}><path d="M2 15h36M26 4l12 11-12 11" stroke={BLUE} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{money(k)}
          </span>
          <span style={{
            fontWeight: 800, fontSize: 36, color: "#fff", background: RED, borderRadius: 10,
            padding: "4px 12px", transform: `scale(${done ? chip : 0})`,
          }}>+96%</span>
        </div>
      </div>
      {/* open loop, hanging off the card's bottom-right */}
      <div style={{
        position: "absolute", right: 120, top: 524, fontFamily, fontWeight: 600, fontSize: 34,
        background: INK, color: "#fff", borderRadius: 999, padding: "8px 22px",
        transform: `translateY(${(1 - tag) * 20}px)`, opacity: tag,
      }}>#1 might surprise you</div>
    </AbsoluteFill>
  );
};

export const Recut: React.FC = () => {
  const f = useCurrentFrame();
  // slow punch-in on the face during the hook, then a hard reset on the cut
  const zoom = f < HOOK_END ? interpolate(f, [0, HOOK_END], [1, 1.07]) : 1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "540px 850px" }}>
        <OffthreadVideo src={staticFile("recut/base.mp4")} />
      </AbsoluteFill>
      <Sequence durationInFrames={HOOK_END}>
        <Hook />
      </Sequence>
      <Audio src={staticFile("sound pack/card-flick.mp3")} volume={0.35} />
      <Sequence from={132}>
        <Audio src={staticFile("sound pack/soft-tap.mp3")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
