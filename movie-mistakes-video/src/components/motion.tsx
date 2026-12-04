import { CSSProperties } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, Tone, TONE } from '../theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Hand-drawn check / cross that draws itself on. */
export const Mark: React.FC<{ type: 'check' | 'cross'; size?: number; x?: number; y?: number; delay?: number; style?: CSSProperties }> = ({
  type, size = 220, x = 540, y = 960, delay = 0, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - delay;
  const draw = interpolate(f, [0, 10], [1, 0], clamp);
  const s = spring({ frame: f, fps, config: { damping: 10, stiffness: 220 } });
  const color = type === 'check' ? C.green : C.red;
  const paths = type === 'check' ? ['M18 54 L42 78 L84 26'] : ['M22 22 L78 78', 'M78 22 L22 78'];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{
      position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', opacity: f < 0 ? 0 : 1,
      transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`, filter: `drop-shadow(0 0 14px ${color}88)`, ...style,
    }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={i === 0 ? draw : interpolate(f, [5, 14], [1, 0], clamp)} />
      ))}
    </svg>
  );
};

/** Motion-graphic arrow that draws along its length, then bobs. angle 0 = pointing right. */
export const Arrow: React.FC<{ x: number; y: number; length?: number; angle?: number; tone?: Tone; delay?: number; thickness?: number }> = ({
  x, y, length = 260, angle = 0, tone = 'red', delay = 0, thickness = 22,
}) => {
  const frame = useCurrentFrame();
  const f = frame - delay;
  const p = interpolate(f, [0, 12], [0, 1], clamp);
  const bob = f > 12 ? Math.sin((f - 12) / 5) * 10 : 0;
  const color = TONE[tone].solid;
  const head = thickness * 2.4;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: length, height: head, transformOrigin: '0 50%',
      transform: `translate(0, -50%) rotate(${angle}deg) translateX(${bob}px)`, opacity: f < 0 ? 0 : 1,
      filter: `drop-shadow(0 0 12px ${TONE[tone].glow})`,
    }}>
      <div style={{ position: 'absolute', left: 0, top: (head - thickness) / 2, height: thickness, width: Math.max(0, p * length - head * 0.8), background: color, borderRadius: thickness / 2 }} />
      <div style={{
        position: 'absolute', left: p * length - head, top: 0, width: 0, height: 0, opacity: p > 0.2 ? 1 : 0,
        borderTop: `${head / 2}px solid transparent`, borderBottom: `${head / 2}px solid transparent`, borderLeft: `${head}px solid ${color}`,
      }} />
    </div>
  );
};

/** Pill badge with a check/cross icon, e.g. "ثَبِّتْهُ فِي مَكَانِهِ". */
export const Chip: React.FC<{ text: string; icon?: 'check' | 'cross' | 'none'; tone?: Tone; x?: number; y?: number; delay?: number; size?: number }> = ({
  text, icon = 'check', tone = 'green', x = 540, y = 1500, delay = 0, size = 64,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - delay;
  const s = spring({ frame: f, fps, config: { damping: 13, stiffness: 200 } });
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${interpolate(s, [0, 1], [0.3, 1])})`,
      opacity: f < 0 ? 0 : 1, display: 'flex', alignItems: 'center', gap: 22, direction: 'rtl', whiteSpace: 'nowrap',
      background: TONE[tone].grad, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.2,
      padding: `${size * 0.28}px ${size * 0.6}px ${size * 0.36}px`, borderRadius: 999, boxShadow: `0 10px 34px ${TONE[tone].glow}`,
    }}>
      {icon !== 'none' ? (
        <svg viewBox="0 0 100 100" width={size * 0.95} height={size * 0.95}>
          <circle cx={50} cy={50} r={46} fill="#fff" />
          <path d={icon === 'check' ? 'M28 52 L44 68 L74 36' : 'M32 32 L68 68 M68 32 L32 68'} fill="none" stroke={TONE[tone].solid} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
      <span>{text}</span>
    </div>
  );
};

/** Quick white flash for hard cuts. */
export const Flash: React.FC<{ at?: number; length?: number }> = ({ at = 0, length = 8 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - at, [0, 1, length], [0, 0.9, 0], clamp);
  return <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: o, pointerEvents: 'none' }} />;
};

/** Expanding warning rings behind an element. */
export const PulseRings: React.FC<{ x: number; y: number; size?: number; tone?: Tone; period?: number }> = ({ x, y, size = 600, tone = 'red', period = 30 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {[0, 0.5].map((off) => {
        const ph = ((frame / period + off) % 1);
        return (
          <div key={off} style={{
            position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%',
            border: `10px solid ${TONE[tone].solid}`, opacity: (1 - ph) * 0.35, transform: `scale(${0.6 + ph * 0.6})`,
          }} />
        );
      })}
    </>
  );
};

/** Gentle idle float for props so nothing sits dead still. */
export const useFloat = (amp = 10, speed = 28) => {
  const frame = useCurrentFrame();
  return Math.sin(frame / speed) * amp;
};
