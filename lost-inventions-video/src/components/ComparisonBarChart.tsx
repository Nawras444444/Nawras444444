import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, CAIRO, TAJAWAL } from "../theme";
import { Box } from "./ComicPanelFrame";

type Bar = { label: string; value: number; suffix: string; color: string; at: number /* local frame */ };

// Vertical bars that grow from zero with a running counter on top.
export const ComparisonBarChart: React.FC<Box & { title: string; bars: Bar[] }> = ({ x, y, w, h, title, bars }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = Math.max(...bars.map((b) => b.value));
  const plotH = h - 260;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        background: "#fff",
        border: `6px solid ${C.ink}`,
        boxShadow: `8px 8px 0 ${C.ink}`,
        boxSizing: "border-box",
        transform: `translateY(${interpolate(enter, [0, 1], [500, 0])}px) rotate(1.5deg)`,
        direction: "rtl",
      }}
    >
      <div style={{ fontFamily: CAIRO, fontWeight: 900, fontSize: 46, textAlign: "center", marginTop: 14, color: C.ink }}>{title}</div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 90, height: 6, background: C.ink }} />
      {bars.map((b, i) => {
        const grow = spring({ frame: frame - b.at, fps, config: { damping: 15, stiffness: 90 } });
        const count = interpolate(frame, [b.at, b.at + 40], [0, b.value], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const barH = Math.max(plotH * 0.05, (b.value / max) * plotH) * grow;
        const colW = (w - 60) / bars.length;
        const left = 30 + colW * (bars.length - 1 - i) + colW * 0.2;
        return (
          <div key={b.label}>
            <div style={{ position: "absolute", left, width: colW * 0.6, bottom: 96, height: barH, background: b.color, border: `5px solid ${C.ink}`, boxSizing: "border-box" }} />
            <div
              style={{
                position: "absolute",
                left: left - 40,
                width: colW * 0.6 + 80,
                bottom: 104 + barH,
                textAlign: "center",
                fontFamily: CAIRO,
                fontWeight: 900,
                fontSize: 50,
                color: b.color,
                WebkitTextStroke: `3px ${C.ink}`,
                paintOrder: "stroke fill",
                opacity: frame >= b.at ? 1 : 0,
                whiteSpace: "nowrap",
              }}
            >
              {Math.round(count)}
              {b.suffix}
            </div>
            <div style={{ position: "absolute", left: left - 40, width: colW * 0.6 + 80, bottom: 26, textAlign: "center", fontFamily: TAJAWAL, fontWeight: 700, fontSize: 36, color: C.ink }}>
              {b.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
