// Floating Arabic type: no boxes, a soft shadow, words built on the voice, one keyword with its own move.
import React from 'react';
import { interpolateColors, useCurrentFrame } from 'remotion';
import { at, ease, live, springAt, springs } from '../../kit';
import { C, FPS, type Txt } from './data';

export const FONT = 'Cairo, sans-serif';

const SIZE = { h: { fs: 104, w: 800, lh: 1.28 }, s: { fs: 74, w: 500, lh: 1.48 }, xl: { fs: 168, w: 800, lh: 1.2 } } as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const alpha = (hex: string, a: number) => hex + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');

const shadow = (dark?: boolean) =>
  dark
    ? '0 4px 16px rgba(10,8,30,0.45), 0 0 30px rgba(45,40,80,0.55)'
    : '0 4px 14px rgba(30,42,68,0.16), 0 1px 2px rgba(30,42,68,0.10), 0 0 28px rgba(250,246,236,0.9)';

const Draw: React.FC<{ d: string; p: number; color: string; width: number; style: React.CSSProperties; vb?: string }> = ({ d, p, color, width, style, vb = '0 0 100 20' }) => (
  <svg viewBox={vb} preserveAspectRatio="none" style={{ position: 'absolute', overflow: 'visible', pointerEvents: 'none', ...style }}>
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(p)} />
  </svg>
);

const Star4: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: 'visible' }}>
    <path d="M0 -50 C6 -14 14 -6 50 0 C14 6 6 14 0 50 C-6 14 -14 6 -50 0 C-14 -6 -6 -14 0 -50Z" fill={color} />
  </svg>
);

type WordProps = { word: string; start: number; exit: number; i: number };

/** One word: rises out of a soft blur on its spoken frame, leaves downward when the cut ends. */
const useWordStyle = ({ start, exit, i }: Omit<WordProps, 'word'>) => {
  const fr = useCurrentFrame();
  const p = at(fr, start - 3, 16, ease.out);
  const e = at(fr, exit + i * 1.2, 9, ease.in);
  return {
    display: 'inline-block',
    opacity: clamp(p * 1.5) * (1 - e),
    transform: `translateY(${(1 - p) * 46 + e * 22}px) scale(${0.9 + 0.1 * p - 0.05 * e})`,
    filter: `blur(${(1 - p) * 12 + e * 7}px)`,
  } as React.CSSProperties;
};

const Word: React.FC<WordProps> = (props) => <span style={useWordStyle(props)}>{props.word}</span>;

/** The keyword group: colour plus its own move. */
const Key: React.FC<{ txt: Txt; words: string[]; start: number; exit: number; i: number; fs: number }> = ({ txt, words, start, exit, i, fs }) => {
  const fr = useCurrentFrame();
  const base = useWordStyle({ start, exit, i });
  const k = fr - start;
  const col = txt.color;
  const label = words.join(' ');
  let wrap: React.CSSProperties = { position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', color: col, isolation: 'isolate' };
  const deco: React.ReactNode[] = [];
  switch (txt.fx) {
    case 'shake': {
      const env = k < 0 ? 0 : 0.3 + 0.7 * Math.exp(-Math.max(0, k - 4) / 16);
      wrap.transform = `rotate(${2.4 * env * Math.sin((k * 2 * Math.PI) / 6.5)}deg) translateX(${3 * env * Math.sin((k * 2 * Math.PI) / 9)}px)`;
      break;
    }
    case 'underline':
      deco.push(<Draw key="u" d="M 99 12 Q 60 3 30 9 T 1 13" p={at(fr, start + 8, 18, ease.out)} color={col} width={fs * 0.09} style={{ right: '-2%', bottom: '-6%', width: '104%', height: fs * 0.22 }} />);
      break;
    case 'pop': {
      const sp = springAt(fr, FPS, start + 4, springs.pop);
      wrap.transform = `scale(${0.72 + 0.28 * sp + 0.018 * Math.sin(k / 9)})`;
      break;
    }
    case 'glow': {
      const g = at(fr, start + 4, 20, ease.out) * (0.75 + 0.25 * Math.sin(k / 11));
      wrap.textShadow = `0 0 ${10 + 22 * g}px ${alpha(col, 0.75 * g)}, 0 0 ${4 + 6 * g}px ${alpha(col, 0.5 * g)}`;
      break;
    }
    case 'marker': {
      const p = at(fr, start + 5, 16, ease.out);
      deco.push(<span key="m" style={{ position: 'absolute', right: '-3%', bottom: '8%', height: '40%', width: `${106 * p}%`, background: alpha(col, 0.26), borderRadius: fs * 0.12, transform: 'skewX(-10deg)', zIndex: -1 }} />);
      break;
    }
    case 'circle':
      deco.push(<Draw key="c" d="M 86 9 C 106 28 102 86 52 93 C 6 97 -4 46 14 22 C 30 4 72 0 94 20" vb="0 0 100 100" p={at(fr, start + 6, 22, ease.out)} color={col} width={fs * 0.065} style={{ left: '-26%', right: '-26%', top: '-16%', bottom: '-12%', width: '152%', height: '128%' }} />);
      break;
    case 'ghost': {
      const q = k < 8 ? 0 : ((k - 8) % 50) / 50;
      for (const d of [-1, 1]) {
        deco.push(<span key={d} style={{ position: 'absolute', inset: 0, opacity: 0.4 * (1 - q) * (k < 8 ? 0 : 1), transform: `translateX(${d * (8 + 46 * ease.out(q))}px)` }}>{label}</span>);
      }
      wrap.opacity = 0.82 + 0.18 * Math.cos((k / 50) * 2 * Math.PI);
      break;
    }
    case 'scatter': {
      const q = k < 6 ? 0 : ((k - 6) % 44) / 44;
      const dirs = [[-1, -0.6, -9], [1, -0.4, 7], [0.4, 0.8, 4]];
      dirs.forEach(([dx, dy, r], j) => {
        const m = ease.out(q);
        deco.push(<span key={j} style={{ position: 'absolute', inset: 0, opacity: 0.38 * (1 - q) * (k < 6 ? 0 : 1), transform: `translate(${dx * 54 * m}px, ${dy * 40 * m}px) rotate(${r * m}deg)` }}>{label}</span>);
      });
      wrap.transform = `translateX(${1.6 * Math.sin(k * 1.7)}px)`;
      break;
    }
    case 'stamp': {
      const sp = springAt(fr, FPS, start, springs.card);
      wrap.transform = `scale(${1.85 - 0.85 * sp}) rotate(${-7 * (1 - sp)}deg)`;
      break;
    }
    case 'erase': {
      const e = at(fr, start + 18, 26, ease.inOut);
      const x = -14 + 128 * e;
      wrap.WebkitMaskImage = `linear-gradient(to left, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.22) ${x}%, #000 ${x + 14}%, #000 100%)`;
      break;
    }
    case 'arrow': {
      const sp = springAt(fr, FPS, start + 6, springs.pop);
      deco.push(
        <svg key="a" width={fs * 0.42} height={fs * 0.62} viewBox="0 0 40 60" style={{ position: 'absolute', left: -fs * 0.06, top: -fs * 0.62, overflow: 'visible', opacity: clamp(sp * 2), transform: `translateY(${(1 - sp) * 40 - 5 * Math.sin(k / 8)}px)` }}>
          <path d="M20 56 V8 M6 22 L20 6 L34 22" fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>,
      );
      break;
    }
    case 'star': {
      const sp = springAt(fr, FPS, start + 8, springs.pop);
      deco.push(
        <span key="s" style={{ position: 'absolute', left: -fs * 0.42, top: -fs * 0.34, transform: `scale(${sp}) rotate(${k * 2.2}deg)` }}>
          <Star4 size={fs * 0.5} color={col} />
        </span>,
        <span key="s2" style={{ position: 'absolute', left: -fs * 0.05, top: -fs * 0.5, transform: `scale(${springAt(fr, FPS, start + 14, springs.pop) * 0.55}) rotate(${-k * 1.6}deg)` }}>
          <Star4 size={fs * 0.4} color={C.coral} />
        </span>,
      );
      break;
    }
    case 'check':
      deco.push(<Draw key="k" d="M 8 52 L 36 82 L 92 14" vb="0 0 100 100" p={at(fr, start + 8, 14, ease.out)} color={col} width={fs * 0.12} style={{ left: -fs * 0.1, top: -fs * 0.46, width: fs * 0.5, height: fs * 0.5 }} />);
      break;
    case 'sheen': {
      const pos = 120 - ((Math.max(0, k - 6) * 2.4) % 220);
      wrap = {
        ...wrap,
        color: 'transparent',
        backgroundImage: `linear-gradient(100deg, ${col} 0%, ${col} 40%, #F2C14E 47%, #FFF1C2 50%, #F2C14E 53%, ${col} 60%, ${col} 100%)`,
        backgroundSize: '300% 100%',
        backgroundPosition: `${pos}% 0`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        textShadow: 'none',
        filter: `drop-shadow(0 0 ${12 + 6 * Math.sin(k / 10)}px ${alpha('#F6C453', 0.55)}) drop-shadow(0 4px 10px rgba(30,42,68,0.18))`,
        padding: '0 0.08em',
      };
      break;
    }
    case 'drop': {
      const d = at(fr, start + 14, 22, ease.inOut);
      wrap.transform = `translateY(${d * 22}px) rotate(${d * 7}deg)`;
      wrap.opacity = 1 - 0.4 * d;
      break;
    }
    case 'droop': {
      const d = at(fr, start + 12, 40, ease.inOut);
      wrap.transform = `translateY(${d * 12}px) rotate(${-d * 5}deg)`;
      wrap.transformOrigin = '100% 100%';
      wrap.opacity = 1 - 0.25 * d;
      break;
    }
    case 'dim': {
      const g = at(fr, start + 2, 10, ease.out) * (1 - at(fr, start + 18, 30, ease.inOut));
      wrap.color = interpolateColors(at(fr, start + 18, 30, ease.inOut), [0, 1], [col, '#A39C92']);
      wrap.textShadow = `0 0 ${8 + 24 * g}px ${alpha('#F6B23C', 0.8 * g)}`;
      break;
    }
    case 'impact': {
      const sp = springAt(fr, FPS, start + 2, springs.pop);
      const rec = k < 2 ? 0 : 16 * Math.exp(-(k - 2) / 6) * Math.cos((k - 2) / 1.6);
      wrap.transform = `scale(${1.3 - 0.3 * sp}) translateX(${rec}px)`;
      break;
    }
  }
  return (
    <span style={base}>
      <span style={wrap}>
        {deco}
        <span style={{ position: 'relative' }}>{label}</span>
      </span>
    </span>
  );
};

export const TextBlock: React.FC<{ txt: Txt; exit: number; seed: number }> = ({ txt, exit, seed }) => {
  const fr = useCurrentFrame();
  const z = SIZE[txt.kind];
  const exitF = Number.isFinite(exit) ? Math.round(exit * FPS) : 1e9;
  const starts = txt.t.map((s) => Math.round(s * FPS) - 3);
  const idle = live(fr, { drift: 3, push: 0, roll: 0, seed });
  const pos: React.CSSProperties =
    txt.pos === 'tl' ? { left: 70, top: txt.y, width: 860, textAlign: 'left' }
    : txt.pos === 'tr' ? { right: 120, top: txt.y, width: 860, textAlign: 'right' }
    : txt.pos === 'tc' ? { left: 100, top: txt.y, width: 860, textAlign: 'center' }
    : txt.pos === 'bl' ? { left: 70, bottom: 1920 - txt.y, width: 860, textAlign: 'left' }
    : txt.pos === 'br' ? { right: 120, bottom: 1920 - txt.y, width: 860, textAlign: 'right' }
    : { left: 100, bottom: 1920 - txt.y, width: 860, textAlign: 'center' };
  const [k0, k1] = txt.key;
  const parts: React.ReactNode[] = [];
  txt.words.forEach((w, i) => {
    if (i > k0 && i <= k1) return;
    if (parts.length) parts.push(' ');
    parts.push(
      i === k0 ? (
        <Key key={i} txt={txt} words={txt.words.slice(k0, k1 + 1)} start={starts[i]} exit={exitF} i={i} fs={z.fs} />
      ) : (
        <Word key={i} word={w} start={starts[i]} exit={exitF} i={i} />
      ),
    );
  });
  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        ...pos,
        fontFamily: FONT,
        fontWeight: z.w,
        fontSize: z.fs,
        lineHeight: z.lh,
        color: txt.ink ?? C.navy,
        textShadow: shadow(txt.dark),
        transform: `translate(${idle.x}px, ${idle.y}px)`,
        letterSpacing: 0,
      }}
    >
      {parts}
    </div>
  );
};
