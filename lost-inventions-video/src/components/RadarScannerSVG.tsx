import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";

// "radar": rotating sweep + dashed rings (scanning a detail).
// "astro": counter-rotating astronomical rings with orbiting planets.
export const RadarScannerSVG: React.FC<{ cx: number; cy: number; size: number; color?: string; variant?: "radar" | "astro" }> = ({
  cx,
  cy,
  size,
  color = C.ochre,
  variant = "radar",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const ring = (r: number, dash: string, rot: number, width = 4) => (
    <circle r={r} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} transform={`rotate(${rot})`} />
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox="-100 -100 200 200"
      style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, transform: `scale(${s})`, overflow: "visible" }}
    >
      {variant === "radar" ? (
        <>
          <defs>
            <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={color} stopOpacity="0" />
              <stop offset="1" stopColor={color} stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <g transform={`rotate(${frame * 5})`}>
            <path d="M0 0 L95 0 A95 95 0 0 0 67.2 -67.2 Z" fill="url(#sweep)" />
          </g>
          {ring(95, "6 5", frame * 0.6, 3)}
          {ring(70, "2 0", 0, 2.5)}
          {ring(45, "10 6", -frame * 1.2, 3)}
          <line x1={-100} y1={0} x2={100} y2={0} stroke={color} strokeWidth={1.5} />
          <line x1={0} y1={-100} x2={0} y2={100} stroke={color} strokeWidth={1.5} />
          {Array.from({ length: 36 }, (_, i) => (
            <line key={i} x1={0} y1={-95} x2={0} y2={i % 3 === 0 ? -86 : -90} stroke={color} strokeWidth={2} transform={`rotate(${i * 10})`} />
          ))}
          <circle r={4 + 2 * Math.sin(frame / 4)} fill={C.red} stroke={C.ink} strokeWidth={1.5} />
        </>
      ) : (
        <>
          {ring(96, "3 4", frame * 0.5, 3)}
          {ring(80, "14 6", -frame * 0.8, 3)}
          {ring(62, "1 0", 0, 2)}
          {[
            { r: 96, speed: 0.9, c: C.ochre, size: 7 },
            { r: 80, speed: -1.4, c: C.orange, size: 6 },
            { r: 62, speed: 2.1, c: C.red, size: 5 },
          ].map((p, i) => {
            const a = ((frame * p.speed + i * 120) * Math.PI) / 180;
            return <circle key={i} cx={Math.cos(a) * p.r} cy={Math.sin(a) * p.r} r={p.size} fill={p.c} stroke={C.ink} strokeWidth={2} />;
          })}
          {Array.from({ length: 12 }, (_, i) => (
            <text key={i} x={0} y={-86} fontSize={7} fill={color} textAnchor="middle" transform={`rotate(${i * 30 - frame * 0.8})`} style={{ fontWeight: 700 }}>
              {["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][i]}
            </text>
          ))}
          <circle r={interpolate(Math.sin(frame / 10), [-1, 1], [3, 5])} fill={color} />
        </>
      )}
    </svg>
  );
};
