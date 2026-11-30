// Tab: the world's tokens and the parts every section shares (receipt, avatars, bubbles, the mark).
import React from 'react';
import { fonts, softShadow, Icon } from '../../kit';

export const W = 1080;
export const H = 1920;

export const GROUND = '#F4F5F7';
export const CARD = '#FFFFFF';
export const INK = '#0F1222';
export const MUTED = '#646A80';
export const LINE = '#E3E6EC';
export const ACCENT = '#2B47D9'; // ballpoint blue
export const ACCENT_SOFT = '#E7EBFB';
export const ME = '#1B2036'; // Sami's own bubbles: ink, the accent stays for Tab

export const sans = fonts.inter;
export const mono = fonts.mono;

export const shadow = (lvl: number) => softShadow(lvl, GROUND);

// The six friends. Avatar fills are low-chroma tints of the accent's hue, so they never read as a second colour.
export type Who = 'Sami' | 'Inês' | 'Rui' | 'Mariana' | 'João' | 'Leo';
export const PEOPLE: Record<Who, { fill: string; ink: string }> = {
  Sami: { fill: '#D7DCEC', ink: '#28304F' },
  Inês: { fill: '#E3E1EA', ink: '#3A3550' },
  Rui: { fill: '#D5E0EA', ink: '#22394D' },
  Mariana: { fill: '#E6E3E0', ink: '#45403A' },
  João: { fill: '#DCE3E6', ink: '#2D3E44' },
  Leo: { fill: '#E1E4EE', ink: '#343A55' },
};
export const FRIENDS: Who[] = ['Inês', 'Rui', 'Mariana', 'João', 'Leo'];
export const SHARES: Record<Who, number> = { Sami: 41.35, Inês: 38.9, Rui: 46.2, Mariana: 39.65, João: 44.85, Leo: 42.85 };
export const OWED = 212.45;

export const eur = (v: number) => `€${v.toFixed(2)}`;

export const Avatar: React.FC<{ who: Who; size: number; ring?: string; ringW?: number; style?: React.CSSProperties }> = ({ who, size, ring, ringW = 4, style }) => {
  const p = PEOPLE[who];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: p.fill,
        color: p.ink,
        fontFamily: sans,
        fontWeight: 600,
        fontSize: size * 0.42,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: ring ? `0 0 0 ${ringW}px ${CARD}, 0 0 0 ${ringW * 2}px ${ring}` : `0 0 0 3px ${CARD}`,
        flexShrink: 0,
        letterSpacing: '-0.01em',
        ...style,
      }}
    >
      {who[0]}
    </div>
  );
};

// The receipt as printed: the film's one artefact.
export const ITEMS: { q: number; name: string; amt: number }[] = [
  { q: 1, name: 'Bacalhau à Brás', amt: 18.5 },
  { q: 1, name: 'Polvo à lagareiro', amt: 26.0 },
  { q: 2, name: 'Arroz de marisco', amt: 58.0 },
  { q: 2, name: 'Sardinhas assadas', amt: 29.8 },
  { q: 3, name: 'Caldo verde', amt: 13.5 },
  { q: 3, name: 'Vinho verde', amt: 54.0 },
  { q: 6, name: 'Imperial', amt: 21.0 },
  { q: 6, name: 'Pastel de nata', amt: 10.2 },
  { q: 6, name: 'Bica', amt: 7.8 },
  { q: 6, name: 'Couvert', amt: 15.0 },
];
export const TOTAL = 253.8;
export const WINE = 5;

/** A zigzag edge path along the bottom (or top) of a w-wide box, teeth `t` px wide. */
export const zigzag = (w: number, y: number, t: number, depth: number, up = false) => {
  let d = '';
  const n = Math.round(w / t);
  const step = w / n;
  for (let i = 0; i <= n; i++) {
    const x = i * step;
    const yy = i % 2 === 0 ? y : y + (up ? -depth : depth);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${yy.toFixed(1)} `;
  }
  return d;
};

/**
 * The receipt paper, laid out at width `w` (its line height scales with it). `lineMark(i)` returns 0..1 for an item
 * line's ballpoint underline (the read state); `hideFrom`/`hideTo` blank a band (where a tear has removed it).
 */
export const RECEIPT_ROWS = 18; // header 4 + rule + 10 items + rule + total + thanks
export const receiptHeight = (w: number) => Math.round(w * 1.62);

export const Receipt: React.FC<{ w: number; lineMark?: (i: number) => number; totalMark?: number; tornTop?: boolean; tornBottom?: boolean; style?: React.CSSProperties; flat?: boolean }> = ({
  w,
  lineMark,
  totalMark = 0,
  tornTop = true,
  tornBottom = true,
  style,
  flat,
}) => {
  const h = receiptHeight(w);
  const fs = w * 0.041;
  const lh = fs * 1.62;
  const pad = w * 0.07;
  const tooth = w * 0.035;
  // the torn edges as one polygon
  const pts: string[] = [];
  const n = Math.round(w / tooth);
  const step = w / n;
  for (let i = 0; i <= n; i++) pts.push(`${(i * step).toFixed(1)}px ${tornTop ? (i % 2 === 0 ? tooth * 0.55 : 0).toFixed(1) : 0}px`);
  for (let i = n; i >= 0; i--) pts.push(`${(i * step).toFixed(1)}px ${(tornBottom ? (i % 2 === 0 ? h - tooth * 0.55 : h) : h).toFixed(1)}px`);
  const row = (y: number, left: React.ReactNode, right?: React.ReactNode, mark = 0, i = -1) => (
    <div key={`${y}-${i}`} style={{ position: 'absolute', left: pad, right: pad, top: y, height: lh, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ position: 'relative' }}>{left}</span>
      {right !== undefined && <span style={{ position: 'relative', color: mark > 0.5 ? ACCENT : undefined }}>{right}</span>}
      {mark > 0 && (
        <svg width={w - pad * 2} height={lh} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path
            d={`M0 ${lh * 0.86} C ${(w - pad * 2) * 0.3} ${lh * 0.8}, ${(w - pad * 2) * 0.6} ${lh * 0.92}, ${w - pad * 2} ${lh * 0.84}`}
            stroke={ACCENT}
            strokeWidth={Math.max(2, w * 0.0045)}
            fill="none"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - mark}
          />
        </svg>
      )}
    </div>
  );
  const top0 = tooth * 1.6;
  const y = (k: number) => top0 + k * lh;
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        background: '#FDFDFC',
        clipPath: `polygon(${pts.join(',')})`,
        fontFamily: mono,
        fontSize: fs,
        color: '#2A2D38',
        fontWeight: 450,
        letterSpacing: 0,
        ...style,
      }}
    >
      {row(y(0), <span style={{ fontWeight: 650, fontSize: fs * 1.18 }}>Tasca do Sol</span>)}
      {row(y(1), <span style={{ color: '#6E7182' }}>Rua da Rosa 132, Lisboa</span>)}
      {row(y(2), <span style={{ color: '#6E7182' }}>Mesa 7 · 6 pax · 21:48</span>)}
      <div style={{ position: 'absolute', left: pad, right: pad, top: y(3.5), borderTop: `${Math.max(1.5, w * 0.003)}px dashed #B9BCC8` }} />
      {ITEMS.map((it, i) =>
        row(
          y(4 + i),
          <span>
            <span style={{ color: '#8A8D9C' }}>{it.q} </span>
            {it.name}
          </span>,
          it.amt.toFixed(2),
          lineMark ? lineMark(i) : 0,
          i,
        ),
      )}
      <div style={{ position: 'absolute', left: pad, right: pad, top: y(14.5), borderTop: `${Math.max(1.5, w * 0.003)}px dashed #B9BCC8` }} />
      {row(y(15), <span style={{ fontWeight: 650 }}>Total</span>, <span style={{ fontWeight: 650 }}>€253.80</span>, totalMark, 99)}
      {row(y(16.4), <span style={{ color: '#8A8D9C' }}>Obrigado!</span>)}
      {!flat && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(176deg, rgba(255,255,255,0) 55%, rgba(30,34,60,0.035) 100%)' }} />}
    </div>
  );
};
/** Where an item row sits inside a receipt of width w (top of the row, px), and its height. */
export const receiptRowY = (w: number, k: number) => {
  const fs = w * 0.041;
  const lh = fs * 1.62;
  const tooth = w * 0.035;
  return { y: tooth * 1.6 + k * lh, h: lh };
};

/** Tab's mark: a receipt torn in two along a zigzag, the halves a little apart, white on a ballpoint-blue squircle. */
export const MarkGlyph: React.FC<{ size: number; split?: number; color?: string }> = ({ size, split = 1, color = '#FFFFFF' }) => {
  // receipt 0.46 x 0.62 of the tile, centred; torn on a diagonal zigzag at mid-height
  const s = size;
  const rw = s * 0.44;
  const rh = s * 0.6;
  const x0 = (s - rw) / 2;
  const y0 = (s - rh) / 2;
  const t = rw / 6; // tooth
  const mid = y0 + rh * 0.52;
  // the tear: a zigzag that climbs a little to the right
  const tear: [number, number][] = [];
  for (let i = 0; i <= 6; i++) tear.push([x0 + i * t, mid + (i % 2 === 0 ? -t * 0.38 : t * 0.38) - (i - 3) * t * 0.2]);
  const P = (pts: [number, number][]) => 'M' + pts.map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`).join(' L') + ' Z';
  const topPath = P([[x0, y0], [x0 + rw, y0], ...[...tear].reverse()]);
  const botPath = P([...tear, [x0 + rw, y0 + rh], [x0, y0 + rh]]);
  const gap = s * 0.035 * split;
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ overflow: 'visible' }}>
      <g transform={`translate(${-gap * 0.6} ${-gap}) rotate(${-4 * split} ${s / 2} ${mid})`}>
        <path d={topPath} fill={color} />
        {[0, 1].map((k) => (
          <rect key={k} x={x0 + rw * 0.18} y={y0 + rh * (0.17 + k * 0.13)} width={rw * (k ? 0.42 : 0.64)} height={s * 0.034} rx={s * 0.017} fill={ACCENT} opacity={0.55} />
        ))}
      </g>
      <g transform={`translate(${gap * 0.6} ${gap}) rotate(${3 * split} ${s / 2} ${mid})`}>
        <path d={botPath} fill={color} />
        <rect x={x0 + rw * 0.18} y={y0 + rh * 0.76} width={rw * 0.64} height={s * 0.034} rx={s * 0.017} fill={ACCENT} opacity={0.55} />
      </g>
    </svg>
  );
};

/** Tab's app icon: the mark on a squircle, a lighter and a deeper ballpoint blue. */
export const TabIcon: React.FC<{ size: number; split?: number; style?: React.CSSProperties }> = ({ size, split = 1, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.27,
      background: `linear-gradient(180deg, #3D58E6 0%, ${ACCENT} 55%, #2238BD 100%)`,
      boxShadow: `inset 0 ${Math.max(1, size * 0.012)}px 0 rgba(255,255,255,0.28), 0 ${size * 0.04}px ${size * 0.12}px rgba(34,56,189,0.28), 0 ${size * 0.01}px ${size * 0.02}px rgba(34,56,189,0.25)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      ...style,
    }}
  >
    <MarkGlyph size={size} split={split} />
  </div>
);

export const Glyph: React.FC<{ name: string; size: number; color?: string; stroke?: number }> = ({ name, size, color = INK, stroke = 2 }) => (
  <Icon name={name} size={size} color={color} stroke={stroke} />
);
