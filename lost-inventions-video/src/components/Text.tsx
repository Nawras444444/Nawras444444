import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, CAIRO, strokeText, TAJAWAL } from "../theme";
import { Sfx } from "./AudioLayer";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Section headline under the timeline bar: red number + black name on an ochre slab.
export const BigTitle: React.FC<{ n: number; text: string }> = ({ n, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 11, stiffness: 190 } });
  return (
    <div style={{ position: "absolute", top: 205, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          direction: "rtl",
          whiteSpace: "nowrap",
          transform: `scale(${p}) rotate(${interpolate(p, [0, 1], [-8, -1.5])}deg)`,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <span style={{ ...strokeText(10), color: C.red, fontSize: 118, lineHeight: 1.3 }}>{n}.</span>
        <span
          style={{
            fontFamily: CAIRO,
            fontWeight: 900,
            fontSize: 92,
            lineHeight: 1.35,
            color: C.ink,
            background: C.ochre,
            border: `6px solid ${C.ink}`,
            boxShadow: `8px 8px 0 ${C.ink}`,
            padding: "0 30px",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

// Huge chapter numeral that slams into the empty panel area at a section start.
export const GiantNumeral: React.FC<{ n: number }> = ({ n }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 10, stiffness: 200 } });
  const rays = 18;
  return (
    <div style={{ position: "absolute", left: 90, top: 430, width: 900, height: 720, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox="-100 -100 200 200" style={{ position: "absolute", width: 760, height: 760, transform: `scale(${p}) rotate(${frame * 0.4}deg)` }}>
        <circle r={98} fill="#FFF3D6" stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: rays }, (_, i) => {
          const a1 = (i * 360) / rays;
          const r = (deg: number) => (deg * Math.PI) / 180;
          return (
            <polygon key={i} points={`0,0 ${Math.cos(r(a1)) * 98},${Math.sin(r(a1)) * 98} ${Math.cos(r(a1 + 10)) * 98},${Math.sin(r(a1 + 10)) * 98}`} fill={C.ochre} opacity={0.55} />
          );
        })}
      </svg>
      <div
        style={{
          ...strokeText(18),
          fontSize: 640,
          lineHeight: 1,
          color: C.orange,
          transform: `scale(${interpolate(p, [0, 1], [2.4, 1])}) rotate(${interpolate(frame, [0, 90], [-6, 3])}deg)`,
          filter: `drop-shadow(18px 18px 0 ${C.ink})`,
          marginTop: -60,
        }}
      >
        {n}
      </div>
    </div>
  );
};

// Data card that slides in from its side with a pop.
export const DataCard: React.FC<{
  side: "left" | "right";
  y: number;
  w?: number;
  bg?: string;
  color?: string;
  fontSize?: number;
  rotate?: number;
  dir?: "rtl" | "ltr";
  font?: "data" | "headline";
  children: React.ReactNode;
}> = ({ side, y, w = 490, bg = "#fff", color = C.ink, fontSize = 50, rotate = -2, dir = "rtl", font = "data", children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 13, stiffness: 190 } });
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        [side]: 40,
        width: w,
        transform: `translateX(${(side === "left" ? -1 : 1) * 620 * (1 - p)}px) rotate(${rotate}deg)`,
        background: bg,
        color,
        border: `5px solid ${C.ink}`,
        boxShadow: `8px 8px 0 ${C.ink}`,
        padding: "20px 26px",
        boxSizing: "border-box",
        fontFamily: font === "data" ? TAJAWAL : CAIRO,
        fontWeight: font === "data" ? 700 : 900,
        fontSize,
        lineHeight: 1.3,
        textAlign: "center",
        direction: dir,
      }}
    >
      {children}
      <Sfx name="pop" volume={0.4} />
    </div>
  );
};

// Number that counts up from `from` to `to` over `dur` frames starting at local frame `at`.
export const useCount = (from: number, to: number, at: number, dur: number) => {
  const frame = useCurrentFrame();
  return Math.round(interpolate(frame, [at, at + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
};

// Card with a big running counter and a label under it.
export const CounterCard: React.FC<{
  side: "left" | "right";
  y: number;
  from?: number;
  to: number;
  at?: number;
  dur: number;
  prefix?: string;
  suffix?: string;
  label: string;
  color?: string;
}> = ({ side, y, from = 0, to, at = 0, dur, prefix = "", suffix = "", label, color = C.red }) => {
  const n = useCount(from, to, at, dur);
  return (
    <DataCard side={side} y={y} rotate={side === "left" ? -2 : 2}>
      <div style={{ ...strokeText(6), color, fontSize: 120, lineHeight: 1.15, direction: "rtl", whiteSpace: "nowrap" }}>
        {prefix}
        {n}
        {suffix}
      </div>
      <div style={{ fontSize: 44 }}>{label}</div>
    </DataCard>
  );
};

// Big outlined caption across the frame (for dramatic lines).
export const BigCaption: React.FC<{ y: number; color?: string; fontSize?: number; children: React.ReactNode }> = ({ y, color = C.ochre, fontSize = 104, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 9, stiffness: 210 } });
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 30,
        right: 30,
        textAlign: "center",
        direction: "rtl",
        ...strokeText(10),
        color,
        fontSize,
        lineHeight: 1.25,
        transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(-3deg)`,
        filter: `drop-shadow(8px 8px 0 ${C.ink})`,
      }}
    >
      {children}
      <Sfx name="pop" volume={0.5} />
    </div>
  );
};
