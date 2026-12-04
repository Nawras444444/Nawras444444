import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, Tone, TONE } from '../theme';

/** Screen shake transform for a relative frame window. Apply to a wrapper. */
export const useScreenShake = (at: number, duration = 14, intensity = 22) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > duration) return 'none';
  const k = intensity * (1 - f / duration);
  return `translate(${(random(`sx${frame}`) - 0.5) * 2 * k}px, ${(random(`sy${frame}`) - 0.5) * 2 * k}px)`;
};

/** Rubber stamp that slams down. Pair with useScreenShake(delay + 6). */
export const StampBadge: React.FC<{ text: string; tone?: Tone; delay?: number; y?: number; size?: number; rotate?: number }> = ({
  text, tone = 'red', delay = 0, y = 560, size = 112, rotate = -7,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - delay;
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 260, mass: 0.7 } });
  const color = TONE[tone].solid;
  return (
    <div style={{
      position: 'absolute', left: 40, width: 1000, top: y, display: 'flex', justifyContent: 'center',
      transform: `translateY(-50%) rotate(${rotate}deg) scale(${interpolate(s, [0, 1], [2.6, 1])})`,
      opacity: interpolate(f, [0, 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    }}>
      <div style={{
        direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, color,
        padding: '18px 40px 26px', border: `10px solid ${color}`, outline: `4px solid ${color}`, outlineOffset: 8,
        borderRadius: 18, textAlign: 'center', background: 'rgba(255,255,255,0.85)',
        filter: `drop-shadow(0 0 18px ${TONE[tone].glow})`,
      }}>{text}</div>
    </div>
  );
};
