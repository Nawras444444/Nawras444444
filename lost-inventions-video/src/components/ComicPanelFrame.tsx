import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { Sfx } from "./AudioLayer";
import { SafeAssetImage } from "./SafeAssetImage";

export type Box = { x: number; y: number; w: number; h: number };

// Thick black comic panel: pops in with a tilt, then slowly zooms its content (1.0 -> 1.08).
export const ComicPanelFrame: React.FC<
  Box & { rotate?: number; zoom?: boolean; bg?: string; sfx?: boolean; children: React.ReactNode }
> = ({ x, y, w, h, rotate = -2, zoom = true, bg = "#fff", sfx = true, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const inner = zoom ? interpolate(frame, [0, durationInFrames], [1, 1.08]) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `scale(${interpolate(pop, [0, 1], [0.55, 1])}) rotate(${interpolate(pop, [0, 1], [rotate * 4, rotate])}deg)`,
        opacity: interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" }),
        border: `6px solid ${C.ink}`,
        boxShadow: `8px 8px 0px ${C.ink}`,
        overflow: "hidden",
        background: bg,
        boxSizing: "border-box",
      }}
    >
      <AbsoluteFill style={{ transform: `scale(${inner})` }}>{children}</AbsoluteFill>
      {sfx && <Sfx name="pop" volume={0.35} />}
    </div>
  );
};

// Rotating comic sunburst.
export const Burst: React.FC<{ color: string; bg: string; rays?: number; speed?: number }> = ({ color, bg, rays = 20, speed = 0.25 }) => {
  const frame = useCurrentFrame();
  const step = 360 / rays;
  return (
    <svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <rect x={-100} y={-100} width={200} height={200} fill={bg} />
      <g transform={`rotate(${frame * speed})`}>
        {Array.from({ length: rays }, (_, i) => {
          const a1 = ((i * step) * Math.PI) / 180;
          const a2 = ((i * step + step / 2) * Math.PI) / 180;
          return <polygon key={i} points={`0,0 ${Math.cos(a1) * 300},${Math.sin(a1) * 300} ${Math.cos(a2) * 300},${Math.sin(a2) * 300}`} fill={color} />;
        })}
      </g>
    </svg>
  );
};

// A cut-out prop presented inside a panel on a sunburst.
export const PropStage: React.FC<Box & { src: string; color?: string; bg?: string; rotate?: number; pad?: number; children?: React.ReactNode }> = ({
  src,
  color = "#2A6377",
  bg = C.teal,
  pad = 50,
  children,
  ...box
}) => (
  <ComicPanelFrame {...box}>
    <Burst color={color} bg={bg} />
    <SafeAssetImage src={src} style={{ position: "absolute", inset: pad, width: `calc(100% - ${pad * 2}px)`, height: `calc(100% - ${pad * 2}px)`, filter: `drop-shadow(10px 10px 0 rgba(17,17,17,0.55))` }} />
    {children}
  </ComicPanelFrame>
);
