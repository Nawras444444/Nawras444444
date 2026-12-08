// The joins between scenes, each drawn over both sides of its cut (local frame 0 = the Sequence's start).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, logScale, mix } from '../../kit';
import { C, easeInOut, pop, prog, Sparkle, Svg } from './lib';

/** 1 -> 2: a gust shoves a white sheet across, right to left. */
export const GustWipe: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const L = mix(easeInOut(f / len), 1120, -1460);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: -20, bottom: -20, left: L, width: 1400, background: C.white, borderLeft: `9px solid ${C.ink}`, borderRight: `9px solid ${C.ink}` }} />
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = L - 40 - (i % 2) * 70;
          const y = 380 + i * 300;
          return <path key={i} d={`M ${x} ${y} c 90 -24 180 18 260 -4 c 40 -10 50 -46 22 -54 c -22 -6 -34 16 -18 30`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" opacity={clamp(f / 3) * (1 - clamp((f - len + 4) / 4))} />;
        })}
      </Svg>
    </AbsoluteFill>
  );
};

/** 2 -> 3: the front wheel grows into a white disc that fills the frame. */
export const WheelIris: React.FC<{ len: number; x: number; y: number }> = ({ len, x, y }) => {
  const f = useCurrentFrame();
  const r = logScale(26, 2300, easeInOut(f / len));
  return (
    <Svg>
      <circle cx={x} cy={y} r={r} fill={C.white} stroke={C.ink} strokeWidth={12} />
      <g transform={`rotate(${f * 40} ${x} ${y})`} opacity={1 - clamp(f / (len * 0.6))}>
        {[0, 60, 120].map((a) => (
          <line key={a} x1={x - r * 0.8} y1={y} x2={x + r * 0.8} y2={y} stroke={C.ink} strokeWidth={8} transform={`rotate(${a} ${x} ${y})`} strokeLinecap="round" />
        ))}
      </g>
    </Svg>
  );
};

/** 3 -> 4: a white page is pulled across, left to right, its curl leading. */
export const PageWipe: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const L = mix(easeInOut(f / len), -1580, 1160);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: -40, bottom: -40, left: L, width: 1500, background: C.white, borderLeft: `8px solid ${C.ink}`, boxShadow: '30px 0 50px rgba(21,23,26,0.18)' }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 150, background: 'linear-gradient(90deg, #FFFFFF, #EFE8DA 60%, #D9D0BE)', borderLeft: `3px solid rgba(21,23,26,0.25)`, borderRight: `8px solid ${C.ink}` }} />
      </div>
    </AbsoluteFill>
  );
};

/** 4 -> 5: the cage's bars fall through the frame as white columns. */
export const BarsFall: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const n = 8;
  const w = 1080 / n;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const s = (i % 2 ? i : n - i) * 0.45;
        const y = mix(clamp((f - s) / (len - 4)), -3200, 2000);
        return <div key={i} style={{ position: 'absolute', left: i * w - 1, width: w + 2, top: y, height: 3150, background: C.white, borderLeft: `7px solid ${C.ink}`, borderRight: `7px solid ${C.ink}`, boxSizing: 'border-box' }} />;
      })}
    </AbsoluteFill>
  );
};

/** 5 -> 6: gold stars burst from the helmet, then a white dissolve. */
export const StarDissolve: React.FC<{ x: number; y: number; cover: number; len: number }> = ({ x, y, cover, len }) => {
  const f = useCurrentFrame();
  const white = clamp((f - 3) / (cover - 3)) - clamp((f - cover) / (len - cover));
  return (
    <AbsoluteFill>
      <Svg>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const q = easeInOut(clamp(f / cover));
          const d = 80 + 620 * q * (0.7 + 0.3 * ((i * 7) % 3));
          return <Sparkle key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d * 1.2} s={(18 + (i % 3) * 10) * pop(f, i * 0.4, 5)} rot={f * 6 + i * 30} />;
        })}
      </Svg>
      <AbsoluteFill style={{ background: C.white, opacity: white }} />
    </AbsoluteFill>
  );
};

/** after the mirror zoom: the white glass clears into scene 7. */
export const WhiteOut: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: C.white, opacity: 1 - clamp(f / len) }} />;
};

/** 7 -> 8: the spoon passes in front of the lens. */
export const SpoonWipe: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const p = easeInOut(f / len);
  const cx = mix(p, -1500, 2600);
  const cy = mix(p, 2900, -1000);
  return (
    <Svg>
      <defs>
        <linearGradient id="spoon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2F4F6" />
          <stop offset="0.55" stopColor="#CDD2D8" />
          <stop offset="1" stopColor="#A9B0B8" />
        </linearGradient>
      </defs>
      <g transform={`translate(${cx} ${cy}) rotate(-35)`}>
        <rect x={1300} y={-150} width={2200} height={300} rx={150} fill="url(#spoon)" stroke={C.ink} strokeWidth={16} />
        <ellipse cx={0} cy={0} rx={1500} ry={1180} fill="url(#spoon)" stroke={C.ink} strokeWidth={18} />
        <ellipse cx={-380} cy={-420} rx={520} ry={150} fill="rgba(255,255,255,0.7)" transform="rotate(-18 -380 -420)" />
      </g>
    </Svg>
  );
};

/** 8 -> 9: the wheel's turn becomes a clock wipe round its hub. */
export const RadialWipe: React.FC<{ len: number; cover: number; x: number; y: number }> = ({ len, cover, x, y }) => {
  const f = useCurrentFrame();
  const R = 2600;
  const a1 = -90 + 360 * easeInOut(clamp(f / cover));
  const a0 = -90 + 360 * easeInOut(clamp((f - cover) / (len - cover)));
  if (a1 - a0 <= 0.5) return null;
  const pt = (a: number) => [x + R * Math.cos((a * Math.PI) / 180), y + R * Math.sin((a * Math.PI) / 180)];
  const span = a1 - a0;
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  const full = span >= 359.5;
  return (
    <Svg>
      {full ? <rect x={-50} y={-50} width={1180} height={2020} fill={C.white} /> : <path d={`M ${x} ${y} L ${x0} ${y0} A ${R} ${R} 0 ${span > 180 ? 1 : 0} 1 ${x1} ${y1} Z`} fill={C.white} />}
      {!full && <line x1={x} y1={y} x2={x1} y2={y1} stroke={C.ink} strokeWidth={10} />}
      {!full && f > cover && <line x1={x} y1={y} x2={x0} y2={y0} stroke={C.ink} strokeWidth={10} />}
    </Svg>
  );
};

/** 9 -> 10: the vibration turns into sound bars that rise, fill, then drop away. */
export const SoundBars: React.FC<{ len: number; cover: number }> = ({ len, cover }) => {
  const f = useCurrentFrame();
  const n = 12;
  const w = 1080 / n;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const rise = clamp(f / cover);
        const jig = 0.18 * Math.sin(f * 1.3 + i * 1.7) * (1 - rise);
        const h = 2000 * clamp(Math.pow(rise, 1.6) + jig * rise);
        const drop = mix(easeInOut(clamp((f - cover - (i % 4) * 0.8) / (len - cover - 3))), 0, 2100);
        return (
          <div
            key={i}
            style={{ position: 'absolute', left: i * w - 1, width: w + 2, bottom: -40 - drop, height: h + 40, background: C.white, border: `6px solid ${C.ink}`, borderBottom: 'none', borderRadius: '20px 20px 0 0', boxSizing: 'border-box' }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
