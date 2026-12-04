import React from "react";
import {
  AbsoluteFill, OffthreadVideo, Audio, Sequence, staticFile,
  useCurrentFrame, interpolate, spring, useVideoConfig, Easing,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

const { fontFamily: inter } = loadInter("normal", { weights: ["600", "800"] });
const { fontFamily: playfair } = loadPlayfair("normal", { weights: ["700"] });

// Colours sampled from the creator's own cards in the posted reel.
const CREAM = "#f9f4ed";
const INK = "#1b2127";
const GOLD = "#b18d53";
const GREEN = "#28624c";

// The posted reel cuts from the hook clip to the next clip at 5.07 s (frame 152).
// Everything from there on is the original video, untouched.
const HOOK_END = 152;
const COUNT_FROM = 30;   // 1.0 s
const COUNT_TO = 132;    // 4.4 s, as he finishes "almost doubled"

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 14, stiffness: 180 } });
  const out = interpolate(f, [HOOK_END - 6, HOOK_END], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = interpolate(f, [COUNT_FROM, COUNT_TO], [498, 984], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
  });
  const chip = spring({ frame: f - COUNT_TO, fps, config: { damping: 12, stiffness: 220 } });
  const tag = spring({ frame: f - 45, fps, config: { damping: 13, stiffness: 200 } });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* covers the old "top III" sticker (x 146-934, y 330-533; up to x 118-962, y 294-533 with the zoom) */}
      <div style={{
        position: "absolute", left: 100, top: 284, width: 880, height: 262,
        background: CREAM, borderRadius: 22, boxShadow: "0 8px 22px rgba(0,0,0,.16)",
        transform: `scale(${0.88 + 0.12 * pop})`, opacity: pop,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        color: INK, textAlign: "center",
      }}>
        <div style={{ fontFamily: playfair, fontWeight: 700, fontSize: 58, lineHeight: 1.08 }}>
          These 3 Montreal areas<br />almost <span style={{ color: GOLD }}>doubled</span> in value
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 14 }}>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 50, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
            $498K<svg width="56" height="30" viewBox="0 0 56 30" style={{ margin: "0 12px", verticalAlign: "middle" }}><path d="M2 15h50M42 6l10 9-10 9" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>${Math.round(k)}K
          </span>
          <span style={{
            fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", background: GREEN,
            borderRadius: 10, padding: "2px 14px", transform: `scale(${f >= COUNT_TO ? chip : 0})`,
          }}>+96%</span>
        </div>
      </div>
      {/* open loop */}
      <div style={{
        position: "absolute", right: 122, top: 526, fontFamily: inter, fontWeight: 600, fontSize: 32,
        background: GREEN, color: "#fff", borderRadius: 999, padding: "8px 22px",
        transform: `translateY(${(1 - tag) * 18}px)`, opacity: tag,
      }}>#1 might surprise you</div>
    </AbsoluteFill>
  );
};

export const NewStart: React.FC = () => {
  const f = useCurrentFrame();
  // gentle punch-in during the hook only; resets on the existing clip change
  const zoom = f < HOOK_END ? interpolate(f, [0, HOOK_END], [1, 1.06]) : 1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "540px 850px" }}>
        <OffthreadVideo src={staticFile("recut/original.mp4")} />
      </AbsoluteFill>
      <Sequence durationInFrames={HOOK_END}>
        <Hook />
      </Sequence>
      <Audio src={staticFile("sound pack/card-flick.mp3")} volume={0.3} />
      <Sequence from={COUNT_TO}>
        <Audio src={staticFile("sound pack/soft-tap.mp3")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
