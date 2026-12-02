import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const C = {
  steel: "#16191D",
  copper: "#E85D04",
  marble: "#F1F3F5",
};

export const W = 1080;
export const H = 1920;

export type Box = { x: number; y: number; w: number; h: number };
export type Band = { x0: number; x1: number; y0: number; y1: number };

export const FULL: Box = { x: 0, y: 0, w: W, h: H };

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** clamped interpolate */
export const ip = (
  f: number,
  input: [number, number] | number[],
  output: [number, number] | number[],
  easing: (t: number) => number = (t) => t,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Camera: moves the whole shot (image + overlays) together. */
export const Camera: React.FC<{
  dur: number;
  s: [number, number];
  x?: [number, number];
  y?: [number, number];
  origin?: string;
  extraScale?: number;
  shake?: [number, number];
  children: React.ReactNode;
}> = ({ dur, s, x = [0, 0], y = [0, 0], origin = "50% 50%", extraScale = 1, shake = [0, 0], children }) => {
  const f = useCurrentFrame();
  const sc = ip(f, [0, dur], s, easeInOut) * extraScale;
  const tx = ip(f, [0, dur], x, easeInOut) + shake[0];
  const ty = ip(f, [0, dur], y, easeInOut) + shake[1];
  return (
    <AbsoluteFill
      style={{
        transformOrigin: origin,
        transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** The shot image filling its box. */
export const ShotImage: React.FC<{ src: string; box?: Box; style?: React.CSSProperties }> = ({
  src,
  box = FULL,
  style,
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: "absolute",
      left: box.x,
      top: box.y,
      width: box.w,
      height: box.h,
      ...style,
    }}
  />
);

const FEATHER =
  "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%), linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)";

type RevealMode = "rtl" | "ltr" | "up" | "center" | "pop" | "slideL" | "expand";

/**
 * Text is baked into the artwork. We hide a text band behind a blurred, darkened
 * patch of the same image, then reveal the sharp text with a mask / motion.
 */
export const TextReveal: React.FC<{
  src: string;
  box?: Box;
  band: Band;
  start: number;
  dur?: number;
  mode?: RevealMode;
  edge?: boolean;
}> = ({ src, box = FULL, band, start, dur = 16, mode = "rtl", edge = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = ip(f, [start, start + dur], [0, 1], easeOut);
  const left = box.x + band.x0 * box.w;
  const top = box.y + band.y0 * box.h;
  const w = (band.x1 - band.x0) * box.w;
  const h = (band.y1 - band.y0) * box.h;
  const inner: React.CSSProperties = {
    position: "absolute",
    left: -band.x0 * box.w,
    top: -band.y0 * box.h,
    width: box.w,
    height: box.h,
  };
  const P = -14 + p * 128;
  let mask: string | undefined;
  let patchOpacity = 1;
  if (mode === "rtl") mask = `linear-gradient(to left, transparent ${P}%, black ${P + 14}%)`;
  if (mode === "ltr") mask = `linear-gradient(to right, transparent ${P}%, black ${P + 14}%)`;
  if (mode === "up") mask = `linear-gradient(to top, transparent ${P}%, black ${P + 14}%)`;
  if (mode === "center") {
    const a = 50 - P / 2;
    const b = 50 + P / 2;
    mask = `linear-gradient(to right, black ${a - 8}%, transparent ${a}%, transparent ${b}%, black ${b + 8}%)`;
  }

  const pop = spring({ frame: f - start, fps, config: { damping: 11, stiffness: 170, mass: 0.7 } });
  const settled = f > start + dur + 8;
  if (mode === "pop" || mode === "slideL" || mode === "expand") {
    patchOpacity = settled ? 0 : 1;
  }
  if (f >= start + dur + 2 && (mode === "rtl" || mode === "ltr" || mode === "up" || mode === "center")) {
    patchOpacity = 0;
  }

  let cropStyle: React.CSSProperties | null = null;
  if (mode === "pop" && f >= start) {
    cropStyle = {
      transform: `scale(${0.55 + 0.45 * pop})`,
      opacity: ip(f, [start, start + 4], [0, 1]),
    };
  }
  if (mode === "slideL" && f >= start) {
    cropStyle = {
      transform: `translateX(${ip(f, [start, start + dur], [-70, 0], easeOut)}px)`,
      opacity: ip(f, [start, start + dur * 0.6], [0, 1]),
    };
  }
  if (mode === "expand" && f >= start) {
    cropStyle = {
      transform: `scaleX(${ip(f, [start, start + dur], [0.35, 1], easeOut)})`,
      opacity: ip(f, [start, start + dur * 0.5], [0, 1]),
      filter: `blur(${ip(f, [start, start + dur], [8, 0])}px)`,
    };
  }

  // light edge travelling with wipe
  let edgeEl: React.ReactNode = null;
  if (edge && (mode === "rtl" || mode === "ltr") && p > 0 && p < 1) {
    const ex = mode === "rtl" ? left + w * (1 - (P + 7) / 100) : left + w * ((P + 7) / 100);
    edgeEl = (
      <div
        style={{
          position: "absolute",
          left: ex - 3,
          top: top + h * 0.1,
          width: 6,
          height: h * 0.8,
          background: `linear-gradient(to bottom, transparent, ${C.copper}, #ffd2a8, ${C.copper}, transparent)`,
          filter: "blur(2px)",
          boxShadow: `0 0 24px 6px rgba(232,93,4,0.7)`,
          opacity: Math.sin(Math.PI * p),
          mixBlendMode: "screen",
        }}
      />
    );
  }

  return (
    <>
      {patchOpacity > 0 ? (
        <div
          style={{
            position: "absolute",
            left,
            top,
            width: w,
            height: h,
            overflow: "hidden",
            opacity: patchOpacity,
            WebkitMaskImage: FEATHER,
            maskImage: FEATHER,
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        >
          <div style={{ position: "absolute", inset: 0, WebkitMaskImage: mask, maskImage: mask }}>
            <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
              <Img src={staticFile(src)} style={{ ...inner, filter: "blur(16px) brightness(0.3)" }} />
            </div>
          </div>
        </div>
      ) : null}
      {cropStyle ? (
        <div style={{ position: "absolute", left, top, width: w, height: h, overflow: "visible", ...cropStyle }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            <Img src={staticFile(src)} style={inner} />
          </div>
        </div>
      ) : null}
      {edgeEl}
    </>
  );
};

/** SVG overlay in image pixel space, mapped onto the shot box. */
export const Overlay: React.FC<{
  iw: number;
  ih: number;
  box?: Box;
  id: string;
  children: React.ReactNode;
}> = ({ iw, ih, box = FULL, id, children }) => (
  <svg
    viewBox={`0 0 ${iw} ${ih}`}
    preserveAspectRatio="none"
    style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "visible" }}
  >
    <defs>
      <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={`${id}-soft`} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>
    {children}
  </svg>
);

/** Glow blob in box pixel space (screen blend). */
export const Glow: React.FC<{
  x: number;
  y: number;
  rx: number;
  ry: number;
  color?: string;
  opacity: number;
  box?: Box;
  iw: number;
  ih: number;
}> = ({ x, y, rx, ry, color = "rgba(232,93,4,0.9)", opacity, box = FULL, iw, ih }) => {
  const sx = box.w / iw;
  const sy = box.h / ih;
  return (
    <div
      style={{
        position: "absolute",
        left: box.x + (x - rx) * sx,
        top: box.y + (y - ry) * sy,
        width: rx * 2 * sx,
        height: ry * 2 * sy,
        background: `radial-gradient(ellipse at 50% 50%, ${color} 0%, transparent 70%)`,
        mixBlendMode: "screen",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

/** Animated print grain (4%) + vignette, on top of everything. */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 2) % 8;
  return (
    <>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 80% 70% at 50% 46%, transparent 55%, rgba(5,6,8,0.55) 100%)",
        }}
      />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.32 }}>
        <Img src={staticFile(`grain/g${k}.png`)} style={{ width: W, height: H }} />
      </AbsoluteFill>
    </>
  );
};

/** draw-on progress of a path of given length */
export const dash = (len: number, p: number) => ({
  strokeDasharray: `${len} ${len}`,
  strokeDashoffset: len * (1 - p),
});
