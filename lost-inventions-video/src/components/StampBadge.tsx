import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, CAIRO } from "../theme";
import { Sfx } from "./AudioLayer";

// Heavy stamp that slams down (scale 3 -> 1). "red" = warning seal, "hazard" = yellow/black.
export const StampBadge: React.FC<{ text: string; y: number; variant?: "red" | "hazard"; fontSize?: number; rotate?: number; width?: number }> = ({
  text,
  y,
  variant = "red",
  fontSize = 92,
  rotate = -8,
  width = 900,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 11, stiffness: 240 } });
  const red = variant === "red";
  const stripes = `repeating-linear-gradient(-45deg, ${C.ink} 0 26px, ${C.ochre} 26px 52px)`;
  return (
    <div style={{ position: "absolute", top: y, left: (1080 - width) / 2, width, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `scale(${interpolate(p, [0, 1], [3, 1])}) rotate(${rotate}deg)`,
          opacity: interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" }),
          background: red ? "rgba(255,255,255,0.94)" : C.ochre,
          border: `10px solid ${red ? C.red : C.ink}`,
          outline: red ? `4px solid ${C.red}` : undefined,
          outlineOffset: -24,
          boxShadow: red ? `0 0 0 6px #fff, 10px 10px 0 6px rgba(17,17,17,0.85)` : `12px 12px 0 ${C.ink}`,
          padding: red ? "34px 56px" : "0",
          color: red ? C.red : C.ink,
          fontFamily: CAIRO,
          fontWeight: 900,
          fontSize,
          lineHeight: 1.2,
          textAlign: "center",
          direction: "rtl",
          overflow: "hidden",
        }}
      >
        {!red && <div style={{ height: 30, background: stripes }} />}
        <div style={{ padding: red ? 0 : "22px 46px", whiteSpace: "pre-line" }}>{text}</div>
        {!red && <div style={{ height: 30, background: stripes }} />}
      </div>
      <Sfx name="stamp" volume={0.8} />
    </div>
  );
};
