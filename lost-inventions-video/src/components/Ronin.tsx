import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { f } from "../timeline";
import { Sfx } from "./AudioLayer";
import { SafeAssetImage } from "./SafeAssetImage";

// Display height and how far the pose is pushed below the frame edge (knee-cut poses bleed off).
const POSE: Record<number, { h: number; bleed: number; ground: boolean }> = {
  1: { h: 780, bleed: 70, ground: false },
  2: { h: 780, bleed: 70, ground: false },
  3: { h: 640, bleed: -24, ground: true },
  4: { h: 600, bleed: -24, ground: true },
  5: { h: 780, bleed: 70, ground: false },
  6: { h: 780, bleed: 70, ground: false },
  7: { h: 860, bleed: -24, ground: true },
  8: { h: 840, bleed: -24, ground: true },
  9: { h: 740, bleed: -24, ground: true },
  10: { h: 860, bleed: -24, ground: true },
};

export const roninSrc = (id: number) => `assets/ronin/ronin_${String(id).padStart(2, "0")}.png`;

/**
 * The narrator. Enters with a Whoosh Slide (spring damping 14 / stiffness 180) at the start of its
 * Sequence, then switches poses with a Direct Cut + 4-frame scale pulse (1.03 -> 1.0).
 * `start` = the Sequence start in seconds; pose times are absolute voiceover seconds.
 */
export const Ronin: React.FC<{
  start: number;
  poses: { s: number; id: number }[];
  side: "left" | "right" | "center";
  enter?: "bottom" | "side";
}> = ({ start, poses, side, enter = "bottom" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = poses.map((p) => ({ ...p, at: f(p.s) - f(start) }));
  const idx = local.reduce((acc, p, i) => (frame >= p.at ? i : acc), 0);
  const pose = local[idx];
  const cfg = POSE[pose.id];

  const slide = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const dx = enter === "side" ? (side === "left" ? -400 : 400) * (1 - slide) : 0;
  const dy = enter === "bottom" ? 450 * (1 - slide) : 0;
  const sinceCut = frame - pose.at;
  const pulse = idx > 0 && sinceCut < 4 ? interpolate(sinceCut, [0, 4], [1.03, 1]) : 1;
  const breathe = 1 + 0.006 * Math.sin(frame / 14);

  const pos: React.CSSProperties =
    side === "left" ? { left: 0 } : side === "right" ? { right: 0 } : { left: 0, right: 0, marginInline: "auto" };

  return (
    <div
      style={{
        position: "absolute",
        bottom: -cfg.bleed,
        ...pos,
        width: side === "center" ? "fit-content" : undefined,
        padding: "0 20px",
        transform: `translate(${dx}px, ${dy}px) scale(${pulse * breathe})`,
        transformOrigin: "50% 100%",
      }}
    >
      {cfg.ground && (
        <div style={{ position: "absolute", left: "12%", right: "12%", bottom: -10, height: 34, borderRadius: "50%", background: "rgba(17,17,17,0.16)" }} />
      )}
      <SafeAssetImage src={roninSrc(pose.id)} style={{ height: cfg.h, position: "relative" }} />
      <Sfx name="whoosh" volume={0.55} />
    </div>
  );
};
