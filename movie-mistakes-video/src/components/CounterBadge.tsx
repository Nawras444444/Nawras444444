import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, Tone, TONE } from '../theme';

type Props = {
  from: number;
  to: number;
  /** Frames for the count (relative to delay). */
  duration: number;
  delay?: number;
  /** Discrete values to jump between instead of a smooth count (e.g. [1,3,5]). */
  steps?: number[];
  format?: (v: number) => string;
  label?: string;
  tone?: Tone;
  size?: number;
  x?: number;
  y?: number;
  /** Heartbeat-style pulse; beats per minute follows the shown value when true. */
  pulse?: boolean;
};

/** Animated number: seconds 01s→05s, BPM 120→65, 0%→70%+. */
export const CounterBadge: React.FC<Props> = ({
  from, to, duration, delay = 0, steps, format = (v) => String(Math.round(v)), label, tone = 'red', size = 190, x = 540, y = 960, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - delay;
  const t = interpolate(f, [0, duration], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  let value = from + (to - from) * t;
  let stepPunch = 0;
  if (steps) {
    const i = Math.min(steps.length - 1, Math.floor(interpolate(f, [0, duration], [0, steps.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));
    value = steps[i];
    const stepStart = (i * duration) / steps.length;
    stepPunch = interpolate(f - stepStart, [0, 6], [0.18, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  }
  const enter = spring({ frame: f, fps, config: { damping: 13, stiffness: 190 } });
  let beat = 0;
  if (pulse && f > 0) {
    const period = (60 / Math.max(30, value)) * fps;
    const ph = (f % period) / period;
    beat = ph < 0.18 ? Math.sin((ph / 0.18) * Math.PI) * 0.07 : 0;
  }
  return (
    <div style={{
      position: 'absolute', left: x - 450, width: 900, top: y, transform: `translateY(-50%) scale(${interpolate(enter, [0, 1], [0.5, 1]) + stepPunch + beat})`,
      opacity: interpolate(f, [0, 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      textAlign: 'center', fontFamily: FONT,
    }}>
      <div style={{
        fontSize: size, fontWeight: 900, lineHeight: 1, direction: 'ltr',
        backgroundImage: TONE[tone].grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        filter: `drop-shadow(0 0 26px ${TONE[tone].glow})`, fontVariantNumeric: 'tabular-nums',
      }}>{format(value)}</div>
      {label ? <div style={{ fontSize: 50, fontWeight: 700, color: '#111', marginTop: 10, direction: 'rtl' }}>{label}</div> : null}
    </div>
  );
};
