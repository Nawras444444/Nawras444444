import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

// Clean white page with a faint dot grid (4% ink).
export const DotGrid: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#FFFFFF",
      backgroundImage: "radial-gradient(rgba(17,17,17,0.04) 4px, transparent 4.5px)",
      backgroundSize: "40px 40px",
    }}
  />
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.6 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 20], [0, strength], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(17,17,17,0) 35%, rgba(17,17,17,${o}) 100%)` }} />;
};
