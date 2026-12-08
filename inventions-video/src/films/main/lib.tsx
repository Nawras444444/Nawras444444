// Shared pieces of the film: palette, Arabic type, cutout layers and the comic overlay vocabulary.
import '@fontsource/cairo/arabic-600.css';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-800.css';
import '@fontsource/cairo/arabic-900.css';
import '@fontsource/cairo/latin-600.css';
import '@fontsource/cairo/latin-800.css';
import '@fontsource/cairo/latin-900.css';
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, Img, staticFile, useCurrentFrame } from 'remotion';
import { clamp, mix } from '../../kit';
import META from '../../../public/img/meta.json';

export const C = { ink: '#15171A', white: '#FFFFFF', coral: '#F2643D', gold: '#F5C518', teal: '#008C95', coralDeep: '#B8432A', grey: '#C9CDD3' };
export const CAIRO = 'Cairo, sans-serif';
export const W = 1080;
export const H = 1920;

/** Block rendering until every Cairo weight the film uses is loaded. */
export const useFonts = () => {
  const [handle] = useState(() => delayRender('cairo'));
  useEffect(() => {
    Promise.all(['600', '700', '800', '900'].map((w) => document.fonts.load(`${w} 80px Cairo`, 'أبجد 10 AUTO'))).then(() => continueRender(handle));
  }, [handle]);
};

/** Damped spring 0 -> 1: peak at `peak` frames, ~6 % overshoot, settled by ~2.5x peak. */
export const pop = (f: number, start: number, peak = 8, zeta = 0.66) => {
  const t = f - start;
  if (t <= 0) return 0;
  const wd = Math.PI / peak;
  const k = zeta / Math.sqrt(1 - zeta * zeta);
  const w = wd / Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + k * Math.sin(wd * t));
};

/** Smoothstep-ish ease used for draw-ons (no kit dependency inside SVG maths). */
export const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
export const easeInOut = (p: number) => {
  const x = clamp(p);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const prog = (f: number, start: number, dur: number) => clamp((f - start) / dur);

// ---------- type ----------

type Tok = { t: string; tone: 'ink' | 'coral' | 'gold' | 'teal' };
const parse = (text: string): Tok[] =>
  text.split(' ').map((raw) => {
    if (raw.startsWith('*') && raw.endsWith('*')) return { t: raw.slice(1, -1), tone: 'coral' };
    if (raw.startsWith('^') && raw.endsWith('^')) return { t: raw.slice(1, -1), tone: 'gold' };
    if (raw.startsWith('~') && raw.endsWith('~')) return { t: raw.slice(1, -1), tone: 'teal' };
    return { t: raw, tone: 'ink' };
  });

const TONE = { ink: C.ink, coral: C.coral, gold: C.gold, teal: C.teal };
const extrusion = (tone: Tok['tone'], depth: number) => {
  if (!depth) return undefined;
  const col = tone === 'coral' ? C.coralDeep : tone === 'gold' ? '#B88F00' : tone === 'teal' ? '#005C62' : C.grey;
  return Array.from({ length: depth }, (_, i) => `${(i + 1) * 0.7}px ${i + 1}px 0 ${col}`).join(', ');
};

export type Align = 'right' | 'center' | 'left';
const justify = (a: Align) => (a === 'right' ? 'flex-start' : a === 'left' ? 'flex-end' : 'center');

/**
 * A line of Arabic built word by word (never letter by letter: the letters stay joined).
 * Marked words (*coral* ^gold^ ~teal~) start ink and take their colour at `accentAt` (or at once when absent).
 */
export const Words: React.FC<{
  text: string;
  start: number;
  gap?: number;
  size: number;
  weight?: number;
  align?: Align;
  width?: number;
  depth?: number;
  accentAt?: number;
  mode?: 'pop' | 'type';
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, start, gap = 3, size, weight = 900, align = 'right', width, depth = 0, accentAt, mode = 'pop', color, style }) => {
  const f = useCurrentFrame();
  const toks = parse(text);
  const chars = toks.map((t) => [...t.t].length);
  return (
    <div
      style={{
        direction: 'rtl',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: justify(align),
        columnGap: size * 0.26,
        rowGap: 0,
        width,
        fontFamily: CAIRO,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.32,
        color: color ?? C.ink,
        ...style,
      }}
    >
      {toks.map((tok, i) => {
        if (tok.t === '|') return <span key={i} style={{ flexBasis: '100%', height: 0 }} />;
        const marked = tok.tone !== 'ink';
        const lit = marked && (accentAt === undefined || f >= accentAt);
        const tone = lit ? tok.tone : 'ink';
        const lift = marked && accentAt !== undefined ? pop(f, accentAt, 6) : 1;
        const accentScale = marked && accentAt !== undefined && f >= accentAt ? 1 + 0.12 * (1 - clamp(lift)) + 0.0 : 1;
        if (mode === 'type') {
          // type-on: each word's letters appear in order; the full word reserves its space so nothing reflows
          const before = chars.slice(0, i).reduce((a, b) => a + b, 0);
          const n = clamp(Math.floor((f - start) / 1.2) - before, 0, chars[i]);
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-block', color: color ?? TONE[tone], textShadow: extrusion(tone, depth) }}>
              <span style={{ visibility: 'hidden' }}>{tok.t}</span>
              <span style={{ position: 'absolute', right: 0, top: 0, whiteSpace: 'nowrap' }}>{[...tok.t].slice(0, n).join('')}</span>
            </span>
          );
        }
        const s = start + i * gap;
        const p = pop(f, s);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              transformOrigin: '50% 85%',
              transform: `translateY(${(1 - p) * size * 0.4}px) scale(${mix(p, 0.3, 1) * accentScale})`,
              opacity: clamp((f - s) / 3),
              color: color ?? TONE[tone],
              textShadow: extrusion(tone, depth),
            }}
          >
            {tok.t}
          </span>
        );
      })}
    </div>
  );
};

/** The scene number in a coral disc. */
export const Badge: React.FC<{ n: number; start: number; size?: number; style?: React.CSSProperties }> = ({ n, start, size = 116, style }) => {
  const f = useCurrentFrame();
  const p = pop(f, start, 7);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: C.coral,
        border: `7px solid ${C.ink}`,
        boxShadow: `5px 7px 0 ${C.ink}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${p}) rotate(${(1 - p) * -40}deg)`,
        opacity: clamp((f - start) / 2),
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: size * (n > 9 ? 0.5 : 0.6),
        color: C.white,
        lineHeight: 1,
        paddingTop: size * 0.04,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {n}
    </div>
  );
};

/** Giant background number at 9 % ink. */
export const BigNum: React.FC<{ n: number | string; start: number; x: number; y: number; size?: number; dx?: number; dy?: number }> = ({ n, start, x, y, size = 1150, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start, 10, 0.8);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(${x + dx}px, ${y + dy}px) scale(${mix(p, 1.6, 1)})`,
        transformOrigin: '30% 50%',
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1,
        color: C.ink,
        opacity: 0.09 * clamp((f - start) / 4),
        letterSpacing: '-0.04em',
      }}
    >
      {n}
    </div>
  );
};

/** The text block: badge + title + secondary line, laid out per `align`. */
export const TextBlock: React.FC<{
  n: number;
  t: { ord: number; title: number; sub: number; accent: number };
  title: string;
  sub: string;
  align: Align;
  top?: number;
  titleSize?: number;
  subSize?: number;
  typeOn?: boolean;
  style?: React.CSSProperties;
}> = ({ n, t, title, sub, align, top = 236, titleSize = 112, subSize = 64, typeOn, style }) => {
  const items = align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start';
  return (
    <div style={{ position: 'absolute', top, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: items, gap: 6, ...style }}>
      <Badge n={n} start={t.ord} style={{ marginBottom: 8 }} />
      <Words text={title} start={t.title} size={titleSize} align={align} depth={5} mode={typeOn ? 'type' : 'pop'} width={940} />
      <Words text={sub} start={t.sub} size={subSize} weight={700} align={align} gap={2} accentAt={t.accent} width={940} />
    </div>
  );
};

// ---------- cutout layers ----------

export type Name = keyof typeof META;
export const meta = (n: Name) => META[n];

/** The source canvas (941 x ~1672) of one image, placed by scale and offset; children draw in source pixels. */
export const Shot: React.FC<{ name: Name; s: number; x: number; y: number; extra?: string; origin?: string; children?: React.ReactNode; hide?: boolean; clip?: string; style?: React.CSSProperties }> = ({
  name,
  s,
  x,
  y,
  extra = '',
  origin,
  children,
  hide,
  clip,
  style,
}) => {
  const m = META[name];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: m.W, height: m.H, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${s})`, ...style }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: origin ?? `${m.x0 + m.w / 2}px ${m.y0 + m.h}px`, transform: extra }}>
        {!hide && <Cut name={name} clip={clip} />}
        {children}
      </div>
    </div>
  );
};

/** The cutout itself inside a Shot (optionally clipped to a polygon in source pixels). */
export const Cut: React.FC<{ name: Name; clip?: string; style?: React.CSSProperties }> = ({ name, clip, style }) => {
  const m = META[name];
  return (
    <div style={{ position: 'absolute', inset: 0, clipPath: clip, ...style }}>
      <Img src={staticFile(`img/${name}.png`)} style={{ position: 'absolute', left: m.x0, top: m.y0, width: m.w, height: m.h }} />
    </div>
  );
};

/** A soft contact shadow under a free-standing subject. */
export const Contact: React.FC<{ cx: number; cy: number; rx: number; ry?: number; o?: number }> = ({ cx, cy, rx, ry = rx * 0.12, o = 0.22 }) => (
  <div
    style={{
      position: 'absolute',
      left: cx - rx,
      top: cy - ry,
      width: rx * 2,
      height: ry * 2,
      borderRadius: '50%',
      background: `radial-gradient(closest-side, rgba(21,23,26,${o}), rgba(21,23,26,0))`,
    }}
  />
);

// ---------- overlay vocabulary ----------

/** An SVG layer the size of the frame (or of a Shot canvas when placed inside one). */
export const Svg: React.FC<{ w?: number; h?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w = W, h = H, children, style }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style }}>
    {children}
  </svg>
);

/** A stroke that draws on from 0 to `p`. */
export const Draw: React.FC<{ d: string; p: number; stroke?: string; width?: number; dash?: string; from?: number; opacity?: number; cap?: 'round' | 'butt' }> = ({
  d,
  p,
  stroke = C.ink,
  width = 8,
  dash,
  from = 0,
  opacity = 1,
  cap = 'round',
}) => {
  if (p <= from) return null;
  if (dash) {
    return (
      <g opacity={opacity}>
        <mask id={`m${d.length}${width}${Math.round(from * 100)}`}>
          <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={width + 6} strokeDasharray={`${p - from} 2`} strokeDashoffset={-from} />
        </mask>
        <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap={cap} strokeDasharray={dash} mask={`url(#m${d.length}${width}${Math.round(from * 100)})`} />
      </g>
    );
  }
  return <path d={d} pathLength={1} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap={cap} strokeLinejoin="round" strokeDasharray={`${p - from} 2`} strokeDashoffset={-from} opacity={opacity} />;
};

/** Arrowhead at the end of a path direction (x, y, angle in degrees). */
export const Head: React.FC<{ x: number; y: number; a: number; s?: number; color?: string; o?: number }> = ({ x, y, a, s = 34, color = C.ink, o = 1 }) => (
  <path
    d={`M ${-s} ${-s * 0.62} L 0 0 L ${-s} ${s * 0.62}`}
    transform={`translate(${x} ${y}) rotate(${a}) scale(${o})`}
    fill="none"
    stroke={color}
    strokeWidth={s * 0.24}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** A HUD tag: outlined label that wipes open. */
export const Tag: React.FC<{ text: string; start: number; x: number; y: number; color?: string; size?: number; fill?: string; rotate?: number; latin?: boolean; ink?: string }> = ({
  text,
  start,
  x,
  y,
  color = C.teal,
  size = 40,
  fill = C.white,
  rotate = 0,
  latin = true,
  ink,
}) => {
  const f = useCurrentFrame();
  const p = pop(f, start, 7, 0.75);
  const open = clamp((f - start) / 8);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rotate}deg) scale(${mix(p, 0.6, 1)})`,
        opacity: clamp((f - start) / 3),
        clipPath: `inset(0 ${(1 - easeOut(open)) * 50}% 0 ${(1 - easeOut(open)) * 50}%)`,
        padding: `${size * 0.12}px ${size * 0.45}px ${size * 0.1}px`,
        border: `${Math.max(4, size * 0.11)}px solid ${color}`,
        borderRadius: size * 0.22,
        background: fill,
        color: ink ?? color,
        fontFamily: CAIRO,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.25,
        letterSpacing: latin ? '0.04em' : 0,
        direction: latin ? 'ltr' : 'rtl',
        whiteSpace: 'nowrap',
        boxShadow: `4px 5px 0 ${color === C.white ? C.ink : color}33`,
      }}
    >
      {text}
    </div>
  );
};

/** Four-point sparkle star. */
export const Sparkle: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number; o?: number }> = ({ x, y, s, color = C.gold, rot = 0, o = 1 }) => (
  <path
    d="M 0 -1 C 0.12 -0.12 0.12 -0.12 1 0 C 0.12 0.12 0.12 0.12 0 1 C -0.12 0.12 -0.12 0.12 -1 0 C -0.12 -0.12 -0.12 -0.12 0 -1 Z"
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    fill={color}
    stroke={C.ink}
    strokeWidth={4 / Math.max(s, 1)}
    opacity={o}
  />
);

/** Concentric arcs (vibration / sound) around a point, drifting outward. */
export const Waves: React.FC<{ x: number; y: number; f: number; start: number; n?: number; r0?: number; step?: number; a0?: number; a1?: number; color?: string; width?: number; speed?: number }> = ({
  x,
  y,
  f,
  start,
  n = 3,
  r0 = 40,
  step = 34,
  a0 = -50,
  a1 = 50,
  color = C.ink,
  width = 7,
  speed = 0.06,
}) => {
  if (f < start) return null;
  const arcs = [];
  for (let i = 0; i < n; i++) {
    const ph = ((f - start) * speed + i / n) % 1;
    const r = r0 + ph * step * n;
    const o = Math.sin(ph * Math.PI) * clamp((f - start) / 6);
    const rad = (d: number) => (d * Math.PI) / 180;
    const p0 = [x + r * Math.cos(rad(a0)), y + r * Math.sin(rad(a0))];
    const p1 = [x + r * Math.cos(rad(a1)), y + r * Math.sin(rad(a1))];
    arcs.push(<path key={i} d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" opacity={o} />);
  }
  return <>{arcs}</>;
};

/** Short parallel speed lines that streak across a box. */
export const Streaks: React.FC<{ f: number; start: number; x: number; y: number; w: number; h: number; n?: number; angle?: number; color?: string; seed?: number; speed?: number; width?: number; o?: number }> = ({
  f,
  start,
  x,
  y,
  w,
  h,
  n = 7,
  angle = 0,
  color = C.ink,
  seed = 1,
  speed = 34,
  width = 7,
  o = 1,
}) => {
  if (f < start) return null;
  const lines = [];
  for (let i = 0; i < n; i++) {
    const r = Math.abs(Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1;
    const len = 60 + r * 140;
    const yy = y + (i + 0.5) * (h / n) + (r - 0.5) * 18;
    const travel = (((f - start) * speed * (0.7 + r * 0.6) + r * w) % (w + len)) - len;
    const fade = Math.sin(clamp((travel + len) / (w + len)) * Math.PI);
    lines.push(<line key={i} x1={x + travel} y1={yy} x2={x + travel + len} y2={yy} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={fade * o * clamp((f - start) / 5)} />);
  }
  return <g transform={`rotate(${angle} ${x + w / 2} ${y + h / 2})`}>{lines}</g>;
};
