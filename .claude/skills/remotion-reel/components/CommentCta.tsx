import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

// The "comment X" call to action over the head: an Instagram-style comment
// field that pops in, types the keyword two frames a letter, then the send
// button lights in the video's accent. Copy it into src/shared/ the first
// time a video uses it.
const pop = (f: number, a: number, b: number, k = 1.7) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(k)) });
const { fontFamily } = loadFont("normal", { weights: ["700"] });

export const CommentCta: React.FC<{ at: number; typeAt: number; out: number; word: string; accent: string; top?: number }> = ({ at, typeAt, out, word, accent, top = 330 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const k = pop(f, at, at + 10, 1.5);
  const n = Math.max(0, Math.min(word.length, Math.floor((f - typeAt) / 2)));
  const done = typeAt + word.length * 2;
  const sent = pop(f, done + 4, done + 12, 1.8);
  return (
    <div style={{ position: "absolute", left: 120, top, width: 840, height: 110, borderRadius: 999, background: "#fff", boxShadow: "0 24px 50px rgba(0,0,0,.3)", display: "flex", alignItems: "center", padding: "0 18px 0 34px", boxSizing: "border-box", gap: 18, transform: `translateY(${40 * (1 - k)}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.6), fontFamily }}>
      <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: "-0.01em", color: n > 0 ? "#111" : "rgba(17,17,17,.4)", whiteSpace: "nowrap" }}>
        {n > 0 ? word.slice(0, n) : "Add a comment..."}
        {n < word.length && Math.floor(f / 8) % 2 === 0 ? <span style={{ color: "#111" }}>|</span> : null}
      </div>
      <div style={{ marginLeft: "auto", width: 82, height: 82, flex: "none", borderRadius: 41, background: n >= word.length ? accent : "rgba(17,17,17,.15)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.15 * sent * (1 - sent)})` }}>
        <svg width={40} height={40} viewBox="0 0 24 24"><path d="M4 12h14M12 5l7 7-7 7" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};
