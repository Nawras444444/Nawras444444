import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { f, SECTIONS } from "../timeline";
import { C, CAIRO } from "../theme";

const NODE = 96;
const LEFT = 130;
const GAP = (1080 - LEFT * 2) / 4;

// 1..5 progress bar. Lights the current invention; in the outro all five light up.
export const TopTimelineBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const current = Math.max(0, SECTIONS.findIndex((s, i) => t >= s && t < (SECTIONS[i + 1] ?? Infinity)));
  const outro = current >= 5;
  // Fill along the line: reaches node i at the start of section i.
  const fill = outro ? 4 : current + interpolate(t, [SECTIONS[current], SECTIONS[current + 1]], [0, 1]) * 0.999;
  return (
    <div style={{ position: "absolute", top: 50, left: 0, width: 1080, height: NODE, direction: "ltr" }}>
      <div style={{ position: "absolute", left: LEFT, top: NODE / 2 - 7, width: GAP * 4, height: 14, background: C.ink, borderRadius: 7 }} />
      <div style={{ position: "absolute", left: LEFT, top: NODE / 2 - 4, width: GAP * Math.min(4, fill), height: 8, background: C.ochre, borderRadius: 4 }} />
      {[0, 1, 2, 3, 4].map((i) => {
        const active = i === current && !outro;
        const done = i < current || outro;
        const start = outro ? f(SECTIONS[5]) + i * 5 : f(SECTIONS[i]);
        const pop = active || outro ? spring({ frame: frame - start, fps, config: { damping: 9, stiffness: 200 } }) : 1;
        const scale = active ? interpolate(pop, [0, 1], [0.7, 1.22]) : outro ? interpolate(pop, [0, 1], [0.7, 1.08]) : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: LEFT + GAP * i - NODE / 2,
              top: 0,
              width: NODE,
              height: NODE,
              borderRadius: "50%",
              border: `6px solid ${C.ink}`,
              boxSizing: "border-box",
              background: active ? C.orange : done ? (outro ? C.ochre : C.teal) : "#fff",
              color: active || (done && !outro) ? "#fff" : C.ink,
              boxShadow: `5px 5px 0 ${C.ink}`,
              transform: `scale(${scale})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: CAIRO,
              fontWeight: 900,
              fontSize: 50,
              lineHeight: 1,
            }}
          >
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};
