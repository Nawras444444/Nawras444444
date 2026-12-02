import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Finish, ip } from "./kit";
import {
  Shot1A, Shot1B, Shot2A, Shot2B, Shot3A, Shot3B,
  Shot4A, Shot4B, Shot5A, Shot5B, Shot6A, Shot6B,
} from "./shots";
import { OVER, SCENE_STARTS, STARTS, TOTAL } from "./timeline";

const SHOTS = [Shot1A, Shot1B, Shot2A, Shot2B, Shot3A, Shot3B, Shot4A, Shot4B, Shot5A, Shot5B, Shot6A, Shot6B];

const FadeIn: React.FC<{ len: number; first: boolean; children: React.ReactNode }> = ({ len, first, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: first ? 1 : ip(f, [0, len], [0, 1]) }}>{children}</AbsoluteFill>;
};

/** copper scan-line + flash bridging the six big scenes */
const SceneFlash: React.FC = () => {
  const f = useCurrentFrame();
  const p = ip(f, [0, 12], [0, 1]);
  return (
    <>
      <AbsoluteFill style={{ background: "#ff9a4d", mixBlendMode: "screen", opacity: ip(f, [0, 2, 10], [0, 0.22, 0]) }} />
      <div
        style={{
          position: "absolute", left: 0, width: 1080, top: -40 + p * 2000, height: 6,
          background: `linear-gradient(90deg, transparent, ${C.copper}, #ffe2c8, ${C.copper}, transparent)`,
          boxShadow: "0 0 40px 12px rgba(232,93,4,0.55)", opacity: Math.sin(Math.PI * p),
        }}
      />
    </>
  );
};

export const Procrustes: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      {SHOTS.map((Shot, i) => {
        const from = STARTS[i];
        const next = i + 1 < STARTS.length ? STARTS[i + 1] : TOTAL;
        const dur = next - from;
        const scene = SCENE_STARTS.includes(from);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.min(dur + OVER, TOTAL - from)} name={`Shot ${i + 1}`}>
            <FadeIn len={scene ? 6 : OVER} first={i === 0}>
              <Shot dur={dur} />
            </FadeIn>
          </Sequence>
        );
      })}
      {SCENE_STARTS.map((s) => (
        <Sequence key={s} from={s - 2} durationInFrames={14} name="Scene flash">
          <SceneFlash />
        </Sequence>
      ))}
      <Finish />
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
};
