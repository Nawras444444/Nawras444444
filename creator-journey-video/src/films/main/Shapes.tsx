// Flat editorial marks: outlined circles, dashes, rays, arrows. Few, drawn on, always drifting.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { at, ease, springAt, springs } from '../../kit';
import { FPS, type Shape } from './data';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;

type P = { sh: Shape; start: number; exit: number; scr: (x: number, y: number) => readonly [number, number] };

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible', ...style }}>
    {children}
  </svg>
);

const star = (r: number) => `M0 ${-r} C${r * 0.12} ${-r * 0.28} ${r * 0.28} ${-r * 0.12} ${r} 0 C${r * 0.28} ${r * 0.12} ${r * 0.12} ${r * 0.28} 0 ${r} C${-r * 0.12} ${r * 0.28} ${-r * 0.28} ${r * 0.12} ${-r} 0 C${-r * 0.28} ${-r * 0.12} ${-r * 0.12} ${-r * 0.28} 0 ${-r}Z`;

export const ShapeLayer: React.FC<P> = ({ sh, start, exit, scr }) => {
  const fr = useCurrentFrame();
  const t0 = start + Math.round((sh.delay ?? 0) * FPS);
  const k = fr - t0;
  const out = at(fr, exit, 10, ease.in);
  if (k < -2 || out >= 1) return null;
  const pin = at(fr, t0, 20, ease.out);
  const sp = springAt(fr, FPS, t0, springs.pop);
  const [x, y] = sh.src ? scr(sh.x, sh.y) : [sh.x, sh.y];
  const { size: S, color } = sh;
  const op = 1 - out;
  const bob = (ph = 0, a = 6) => a * Math.sin(fr / 26 + ph);
  let body: React.ReactNode = null;
  switch (sh.kind) {
    case 'ring':
      body = (
        <g transform={`translate(${x} ${y + bob()}) rotate(${fr * 0.6})`}>
          <circle r={S / 2} fill="none" stroke={color} strokeWidth={6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pin} strokeLinecap="round" />
          <circle cx={S / 2} cy={0} r={7 * sp} fill={color} />
        </g>
      );
      break;
    case 'dashArc':
      body = (
        <g transform={`translate(${x} ${y + bob(1)}) rotate(${-30 + fr * 0.4})`}>
          <path d={`M ${-S / 2} 0 A ${S / 2} ${S / 2} 0 0 1 ${S / 2} 0`} fill="none" stroke={color} strokeWidth={5} strokeDasharray="14 14" strokeDashoffset={-fr * 0.8} opacity={pin} strokeLinecap="round" />
        </g>
      );
      break;
    case 'dots': {
      const items = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const p = springAt(fr, FPS, t0 + (i + j) * 2, springs.pop);
        items.push(<circle key={`${i}${j}`} cx={x + (j - 1.5) * (S / 3.5)} cy={y + (i - 1.5) * (S / 3.5) + bob(i + j, 3)} r={6 * p} fill={color} opacity={0.7} />);
      }
      body = <g>{items}</g>;
      break;
    }
    case 'sparkle':
      body = (
        <g transform={`translate(${x} ${y + bob(2)}) rotate(${fr * 1.2}) scale(${sp * (1 + 0.12 * Math.sin(fr / 7))})`}>
          <path d={star(S / 2)} fill={color} />
          <path d={star(S / 4)} transform={`translate(${S * 0.7} ${-S * 0.5}) rotate(${-fr * 2})`} fill={color} opacity={0.7} />
        </g>
      );
      break;
    case 'plus':
      body = (
        <g>
          {[[0, 0, 1], [S * 1.2, S * 0.9, 0.6], [-S * 0.5, S * 1.6, 0.45]].map(([dx, dy, sc], i) => {
            const p = springAt(fr, FPS, t0 + i * 5, springs.pop);
            return (
              <g key={i} transform={`translate(${x + dx} ${y + dy + bob(i, 4)}) rotate(${fr * (i % 2 ? -1 : 1)}) scale(${p * sc})`}>
                <path d={`M ${-S / 2} 0 H ${S / 2} M 0 ${-S / 2} V ${S / 2}`} stroke={color} strokeWidth={8} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      );
      break;
    case 'sun': {
      const rays = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const p = at(fr, t0 + i * 1.5, 16, ease.out);
        const L = S * (0.38 + 0.1 * Math.sin(fr / 10 + i));
        rays.push(<line key={i} x1={Math.cos(a) * S * 0.36} y1={Math.sin(a) * S * 0.36} x2={Math.cos(a) * (S * 0.36 + L * p)} y2={Math.sin(a) * (S * 0.36 + L * p)} stroke={color} strokeWidth={8} strokeLinecap="round" />);
      }
      body = (
        <g transform={`translate(${x} ${y}) rotate(${fr * 0.5})`}>
          <circle r={S * 0.24 * sp} fill={color} opacity={0.9} />
          <circle r={S * 0.3} fill="none" stroke={color} strokeWidth={4} opacity={0.6 * pin} />
          {rays}
        </g>
      );
      break;
    }
    case 'trendDown': {
      const p = at(fr, t0, 40, ease.inOut);
      const pts = [[0, 0], [S * 0.3, S * 0.12], [S * 0.5, S * 0.06], [S * 0.75, S * 0.34], [S, S * 0.5]].map(([a, b]) => [x + a, y + b + p * 10]);
      const d = 'M ' + pts.map((q) => q.join(' ')).join(' L ');
      const end = pts[pts.length - 1];
      body = (
        <g>
          <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <g transform={`translate(${end[0]} ${end[1]}) rotate(32)`} opacity={clamp((p - 0.85) * 7)}>
            <path d="M -26 -18 L 4 0 L -26 18" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {pts.slice(0, -1).map((q, i) => (
            <circle key={i} cx={q[0]} cy={q[1]} r={8 * clamp((p - i * 0.22) * 6)} fill={color} />
          ))}
        </g>
      );
      break;
    }
    case 'bars': {
      const cols = ['#2F58CF', '#E2A100', '#2E9E7A', '#2E9E7A'];
      const hs = [0.32, 0.5, 0.72, 1];
      const bw = S / 5.2;
      body = (
        <g>
          {hs.map((hh, i) => {
            const p = springAt(fr, FPS, t0 + i * 6, springs.card);
            const H = S * hh * p * (1 + 0.03 * Math.sin(fr / 12 + i));
            return <rect key={i} x={x + i * bw * 1.35} y={y - H} width={bw} height={H} rx={6} fill={cols[i]} />;
          })}
          <path d={`M ${x - 6} ${y - S * 0.42} Q ${x + S * 0.4} ${y - S * 0.62} ${x + S * 0.98} ${y - S * 1.18}`} fill="none" stroke="#1E2A44" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - at(fr, t0 + 18, 22, ease.out)} />
          <g transform={`translate(${x + S * 0.98} ${y - S * 1.18}) rotate(-40)`} opacity={clamp(at(fr, t0 + 36, 6, ease.out))}>
            <path d="M -16 -12 L 4 0 L -16 12" fill="none" stroke="#1E2A44" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );
      break;
    }
    case 'confetti': {
      const items = [
        [-0.5, -0.1, 'tri', '#E5674F'], [0.48, -0.2, 'ring', '#2F58CF'], [-0.36, 0.5, 'dot', '#E2A100'],
        [0.4, 0.45, 'tri', '#17807F'], [0.02, -0.42, 'dot', '#E5674F'], [-0.06, 0.62, 'ring', '#E2A100'],
      ] as const;
      body = (
        <g>
          {items.map(([dx, dy, kind, c], i) => {
            const p = springAt(fr, FPS, t0 + i * 3, springs.card);
            const px = x + dx * S * (0.6 + 0.4 * p);
            const py = y + dy * S * 0.5 * (0.6 + 0.4 * p) + bob(i, 5);
            return (
              <g key={i} transform={`translate(${px} ${py}) rotate(${fr * (i % 2 ? 1.4 : -1.1) + i * 40}) scale(${p})`}>
                {kind === 'tri' ? <path d="M0 -16 L14 10 L-14 10Z" fill={c} /> : kind === 'ring' ? <circle r={13} fill="none" stroke={c} strokeWidth={5} /> : <circle r={9} fill={c} />}
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'focus': {
      const [cx, cy] = [x, y];
      const hunt = 1 + 0.35 * Math.exp(-k / 9) * Math.cos(k / 3.2);
      const w = (S / 2) * hunt * (0.4 + 0.6 * pin);
      const hgt = w * 1.2;
      const L = S * 0.2;
      const corner = (sx: number, sy: number) => `M ${cx + sx * w} ${cy + sy * hgt - sy * L} L ${cx + sx * w} ${cy + sy * hgt} L ${cx + sx * w - sx * L} ${cy + sy * hgt}`;
      body = (
        <g opacity={pin}>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
            <path key={i} d={corner(a, b)} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          <circle cx={cx + w - 18} cy={cy - hgt - 26} r={9} fill="#E0453A" opacity={0.5 + 0.5 * Math.sin(fr / 5)} />
        </g>
      );
      break;
    }
    case 'wave': {
      const [cx, cy] = [x, y];
      body = (
        <g transform={`translate(${cx} ${cy})`}>
          {[0, 1, 2].map((i) => {
            const ph = ((k / 30 - i * 0.22) % 1 + 1) % 1;
            const r = S * (0.25 + i * 0.28);
            return <path key={i} d={`M ${r * Math.cos(-0.7)} ${r * Math.sin(-0.7)} A ${r} ${r} 0 0 1 ${r * Math.cos(0.7)} ${r * Math.sin(0.7)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={pin * (0.35 + 0.65 * Math.sin(ph * Math.PI))} />;
          })}
        </g>
      );
      break;
    }
    case 'shards': {
      const items = [[-0.62, -0.5, 0], [0.66, -0.42, 1], [-0.7, 0.18, 2], [0.72, 0.3, 3], [-0.44, 0.72, 4], [0.5, 0.78, 5]];
      const cols = ['#B9A9C9', '#9FB8AE', '#E9B8B0', '#B9A9C9', '#9FB8AE', '#E9B8B0'];
      body = (
        <g>
          {items.map(([dx, dy, i]) => {
            const p = springAt(fr, FPS, t0 + i * 2, springs.card);
            const drift = 1 + 0.06 * (k / 30);
            return (
              <g key={i} transform={`translate(${x + dx * S * 0.5 * drift} ${y + dy * S * 0.7 * drift + bob(i, 8)}) rotate(${i * 50 + fr * (i % 2 ? 0.9 : -0.7)}) scale(${p})`}>
                <path d="M0 -28 L26 18 L-22 14Z" fill={cols[i]} opacity={0.85} />
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'rings': {
      const [cx, cy] = [x, y];
      body = (
        <g transform={`translate(${cx} ${cy})`} opacity={pin}>
          {[0, 1, 2].map((i) => {
            const ph = ((k / 54 + i / 3) % 1 + 1) % 1;
            return <circle key={i} r={S * (0.6 + ph * 1.1)} fill="none" stroke={color} strokeWidth={5} opacity={(1 - ph) * 0.9} />;
          })}
        </g>
      );
      break;
    }
    case 'lamp': {
      const [cx, cy] = [x, y];
      const g = pin * (0.8 + 0.2 * Math.sin(fr / 9));
      return (
        <div style={{ position: 'absolute', left: cx - S * 1.5, top: cy - S * 1.5, width: S * 3, height: S * 3, borderRadius: '50%', opacity: op * g, background: `radial-gradient(circle, ${color}AA 0%, ${color}55 30%, ${color}00 68%)`, mixBlendMode: 'screen' }} />
      );
    }
    case 'floaters': {
      const heart = 'M0 8 C-14 -4 -20 -14 -10 -20 C-4 -24 0 -18 0 -14 C0 -18 4 -24 10 -20 C20 -14 14 -4 0 8Z';
      const eye = 'M-18 0 Q0 -14 18 0 Q0 14 -18 0Z';
      const items = [[0, 0, heart], [-120, 60, eye], [80, 120, heart], [-40, 200, eye], [120, -80, heart]] as const;
      body = (
        <g opacity={pin}>
          {items.map(([dx, dy, d], i) => {
            const ph = ((k / 120 + i * 0.21) % 1 + 1) % 1;
            return (
              <g key={i} transform={`translate(${x + dx + 10 * Math.sin(fr / 20 + i)} ${y + dy - ph * S}) scale(${1.4})`} opacity={Math.sin(ph * Math.PI) * 0.8}>
                <path d={d} fill="none" stroke={color} strokeWidth={2.4} />
                {d === eye ? <circle r={4} fill={color} /> : null}
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'links': {
      const P = (sh.pts ?? []).map(([a, b]) => scr(a, b - 62));
      const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [6, 7], [7, 2], [2, 8], [8, 4], [0, 6], [1, 7]];
      body = (
        <g>
          {edges.map(([a, b], i) => {
            const p = at(fr, t0 + i * 3, 18, ease.out);
            const [x1, y1] = P[a];
            const [x2, y2] = P[b];
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={-fr} strokeLinecap="round" opacity={0.9} />;
          })}
          {P.map(([px, py], i) => {
            const p = springAt(fr, FPS, t0 + i * 3, springs.pop);
            return (
              <g key={i}>
                <circle cx={px} cy={py} r={13 * p * (1 + 0.15 * Math.sin(fr / 8 + i))} fill="#E5674F" stroke={color} strokeWidth={4} />
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'arrowsFly': {
      const lanes = [[690, 0, 1], [880, 0.37, 0.8], [1470, 0.68, 0.9], [560, 0.85, 0.7]];
      body = (
        <g>
          {lanes.map(([ly, off, sc], i) => {
            const ph = ((k / 46 + off) % 1 + 1) % 1;
            const ax = -260 + ph * 1600;
            const ay = ly + ph * 70;
            return (
              <g key={i} transform={`translate(${ax} ${ay}) rotate(${8}) scale(${sc})`} opacity={clamp(Math.sin(ph * Math.PI) * 1.6) * pin}>
                <line x1={-260} y1={0} x2={-60} y2={0} stroke={color} strokeWidth={3} strokeDasharray="10 12" opacity={0.5} />
                <line x1={-120} y1={0} x2={30} y2={0} stroke={color} strokeWidth={7} strokeLinecap="round" />
                <path d="M 52 0 L 22 -15 L 28 0 L 22 15Z" fill="#A3233A" />
                <path d="M -120 0 L -138 -14 M -108 0 L -126 -14 M -120 0 L -138 14 M -108 0 L -126 14" stroke="#A3233A" strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'chevrons':
      body = (
        <g transform={`translate(${x} ${y})`}>
          {[0, 1, 2].map((i) => {
            const ph = ((k / 36 - i * 0.18) % 1 + 1) % 1;
            return <path key={i} d={`M ${-S * 0.4} ${i * -S * 0.36 + 18} L 0 ${i * -S * 0.36 - S * 0.2} L ${S * 0.4} ${i * -S * 0.36 + 18}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={pin * (0.25 + 0.75 * Math.sin(ph * Math.PI))} />;
          })}
        </g>
      );
      break;
    case 'rays': {
      const [cx, cy] = [x, y];
      const items = [];
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5) + 0.04 * Math.sin(fr / 30 + i);
        const p = at(fr, t0 + i * 2, 24, ease.out);
        const r0 = 300;
        const r1 = r0 + (170 + 50 * Math.sin(fr / 14 + i * 1.3)) * p;
        const w = 0.05;
        items.push(
          <path key={i} d={`M ${cx + Math.cos(a - w) * r0} ${cy + Math.sin(a - w) * r0} L ${cx + Math.cos(a) * r1} ${cy + Math.sin(a) * r1} L ${cx + Math.cos(a + w) * r0} ${cy + Math.sin(a + w) * r0}Z`} fill={color} opacity={0.55 + 0.35 * Math.sin(fr / 11 + i)} />,
        );
      }
      body = <g style={{ filter: 'drop-shadow(0 0 14px rgba(246,196,83,0.85))' }}>{items}</g>;
      break;
    }
  }
  return <Svg style={{ opacity: op }}>{body}</Svg>;
};
