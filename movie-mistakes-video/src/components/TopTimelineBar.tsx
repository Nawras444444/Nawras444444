import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, TONE } from '../theme';

/** 1 | 2 | 3 | 4 progress bar in the top safe zone. `starts` = section start frames, last one lights everything. */
export const TopTimelineBar: React.FC<{ starts: [number, number, number, number, number] }> = ({ starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = interpolate(frame, [starts[0] - 12, starts[0]], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const allLit = frame >= starts[4];
  const D = 78, GAP = 92, W = 4 * D + 3 * GAP;

  return (
    <div style={{ position: 'absolute', top: 58, left: (1080 - W) / 2, width: W, height: D, opacity: appear, direction: 'ltr' }}>
      {[0, 1, 2].map((i) => {
        const p = interpolate(frame, [starts[i + 1] - 10, starts[i + 1] + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={i} style={{ position: 'absolute', top: D / 2 - 4, left: D + i * (D + GAP) + 10, width: GAP - 20, height: 8, borderRadius: 4, background: '#E7E7E7', overflow: 'hidden' }}>
            <div style={{ width: `${p * 100}%`, height: '100%', background: C.ink }} />
          </div>
        );
      })}
      {[0, 1, 2, 3].map((i) => {
        const started = frame >= starts[i];
        const current = started && (frame < starts[i + 1] || allLit);
        const s = spring({ frame: frame - starts[i], fps, config: { damping: 12, stiffness: 200 } });
        const allPulse = allLit ? spring({ frame: frame - starts[4] - i * 4, fps, config: { damping: 10, stiffness: 200 } }) : 0;
        const scale = current ? interpolate(s, [0, 1], [0.8, 1.14]) + allPulse * 0.04 : 1;
        return (
          <div key={i} style={{
            position: 'absolute', left: i * (D + GAP), top: 0, width: D, height: D, borderRadius: D / 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: FONT, fontWeight: 900, fontSize: 40,
            background: current ? TONE.gold.grad : started ? C.ink : '#EFEFEF',
            color: started ? '#FFFFFF' : '#B5B5B5',
            boxShadow: current ? `0 0 26px ${TONE.gold.glow}` : 'none',
            transform: `scale(${scale})`,
          }}>{i + 1}</div>
        );
      })}
    </div>
  );
};
