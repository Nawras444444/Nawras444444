import { getStaticFiles } from '@remotion/studio';
import { CSSProperties } from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT } from '../theme';

export type Enter = 'pop' | 'slide-up' | 'slide-right' | 'slide-left' | 'cut' | 'fade' | 'none';

export type FramelessAssetProps = {
  /** Path inside public/, e.g. "assets/props/prop_stopwatch.png" */
  src: string;
  /** Box width in px (height follows the image unless `height` is given). */
  width: number;
  height?: number;
  /** Center position in px. */
  x?: number;
  y?: number;
  scale?: number;
  zoomFrom?: number;
  zoomTo?: number;
  /** Frames the zoom takes (default 150). */
  zoomDuration?: number;
  /** Fade the image into the white page: true = top+bottom 14%, or custom % per edge. */
  softEdgeMask?: boolean | { top?: number; bottom?: number; left?: number; right?: number };
  /** object-fit when both width and height are given. */
  fit?: 'contain' | 'cover';
  enter?: Enter;
  delay?: number;
  rotate?: number;
  style?: CSSProperties;
};

/** True when the file is in public/ (or when the file list is unavailable). */
export const hasStaticFile = (path: string) => {
  const files = getStaticFiles();
  return files.length === 0 || files.some((f) => f.name === path);
};

const maskFor = (m: FramelessAssetProps['softEdgeMask']): CSSProperties => {
  if (!m) return {};
  const e = m === true ? { top: 14, bottom: 14 } : m;
  const v = `linear-gradient(to bottom, transparent 0%, #000 ${e.top ?? 0}%, #000 ${100 - (e.bottom ?? 0)}%, transparent 100%)`;
  const h = `linear-gradient(to right, transparent 0%, #000 ${e.left ?? 0}%, #000 ${100 - (e.right ?? 0)}%, transparent 100%)`;
  const image = e.left || e.right ? `${v}, ${h}` : v;
  return { WebkitMaskImage: image, maskImage: image, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' };
};

/** Shared entrance: returns transform pieces + opacity for a relative frame. */
export const useEnter = (enter: Enter, delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - delay;
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 180 } });
  switch (enter) {
    case 'pop':
      return { tx: 0, ty: 0, s: interpolate(s, [0, 1], [0.6, 1]), o: interpolate(f, [0, 5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) };
    case 'slide-up':
      return { tx: 0, ty: interpolate(s, [0, 1], [900, 0]), s: 1, o: f < 0 ? 0 : 1 };
    case 'slide-right':
      return { tx: interpolate(s, [0, 1], [-1100, 0]), ty: 0, s: 1, o: f < 0 ? 0 : 1 };
    case 'slide-left':
      return { tx: interpolate(s, [0, 1], [1100, 0]), ty: 0, s: 1, o: f < 0 ? 0 : 1 };
    case 'cut': // direct cut + 4-frame size punch
      return { tx: 0, ty: 0, s: interpolate(f, [0, 4], [1.05, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), o: f < 0 ? 0 : 1 };
    case 'fade':
      return { tx: 0, ty: 0, s: 1, o: interpolate(f, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) };
    default:
      return { tx: 0, ty: 0, s: 1, o: 1 };
  }
};

export const FramelessAsset: React.FC<FramelessAssetProps> = ({
  src, width, height, x = 540, y = 960, scale = 1, zoomFrom, zoomTo, zoomDuration = 150,
  softEdgeMask, fit = 'contain', enter = 'pop', delay = 0, rotate = 0, style,
}) => {
  const frame = useCurrentFrame();
  const e = useEnter(enter, delay);
  const zoom = zoomFrom !== undefined && zoomTo !== undefined
    ? interpolate(frame - delay, [0, zoomDuration], [zoomFrom, zoomTo], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 1;

  const box: CSSProperties = {
    position: 'absolute',
    left: x - width / 2,
    top: height ? y - height / 2 : undefined,
    width,
    height,
    transform: `translate(${e.tx}px, ${e.ty}px) ${height ? '' : 'translateY(-50%)'} scale(${scale * zoom * e.s}) rotate(${rotate}deg)`,
    opacity: e.o,
    ...(height ? {} : { top: y }),
    ...maskFor(softEdgeMask),
    ...style,
  };

  if (!hasStaticFile(src)) {
    return (
      <div style={{ ...box, height: height ?? width * 0.8, background: '#F2F2F2', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9A9A9A', fontFamily: FONT, fontSize: 30, fontWeight: 700, direction: 'ltr' }}>
        {src.split('/').pop()}
      </div>
    );
  }
  return (
    <div style={box}>
      <Img src={staticFile(src)} style={{ display: 'block', width: '100%', height: height ? '100%' : 'auto', objectFit: fit }} />
    </div>
  );
};

/** Narrator: whoosh slide at the start of a section, direct cut for pose changes. */
export const Ronin: React.FC<{ pose: number; enter?: 'slide-up' | 'slide-left' | 'slide-right' | 'cut'; width?: number; x?: number; y?: number; delay?: number; flip?: boolean }> = ({
  pose, enter = 'cut', width = 560, x = 540, y = 1300, delay = 0, flip,
}) => (
  <FramelessAsset
    src={`assets/ronin/ronin_${String(pose).padStart(2, '0')}.png`}
    width={width} x={x} y={y} enter={enter} delay={delay}
    style={flip ? { scale: '-1 1' } : undefined}
  />
);
