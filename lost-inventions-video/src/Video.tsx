import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AudioLayer } from "./components/AudioLayer";
import { DotGrid } from "./components/Effects";
import { TopTimelineBar } from "./components/TopTimelineBar";
import { Outro } from "./sections/Outro";
import { Section1GreekFire } from "./sections/Section1GreekFire";
import { Section2Damascus } from "./sections/Section2Damascus";
import { Section3Concrete } from "./sections/Section3Concrete";
import { Section4Antikythera } from "./sections/Section4Antikythera";
import { Section5Glass } from "./sections/Section5Glass";
import { f, FPS, SECTIONS, SHAKES } from "./timeline";

const SHAKE_LEN = 14;

// Decaying screen shake after each hit in SHAKES.
const shakeAt = (frame: number) =>
  SHAKES.reduce(
    (acc, s) => {
      const d = frame - f(s);
      if (d < 0 || d >= SHAKE_LEN) return acc;
      const amp = 22 * (1 - d / SHAKE_LEN);
      return { x: acc.x + amp * Math.sin(d * 2.1), y: acc.y + amp * Math.cos(d * 2.7) };
    },
    { x: 0, y: 0 },
  );

export const LostInventions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const i = Math.max(0, SECTIONS.findIndex((s, k) => t >= s && t < (SECTIONS[k + 1] ?? Infinity)));
  // Slow camera push-in across every section.
  const zoom = interpolate(frame, [f(SECTIONS[i]), f(SECTIONS[i + 1] ?? SECTIONS[i] + 1)], [1, 1.035], { extrapolateRight: "clamp" });
  const shake = shakeAt(frame);
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <DotGrid />
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) scale(${zoom})` }}>
        <Section1GreekFire />
        <Section2Damascus />
        <Section3Concrete />
        <Section4Antikythera />
        <Section5Glass />
        <Outro />
      </AbsoluteFill>
      <TopTimelineBar />
      <AudioLayer />
    </AbsoluteFill>
  );
};
