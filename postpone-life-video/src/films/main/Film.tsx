// «لماذا نؤجل الحياة حتى تتحسن الظروف؟» — a 32-shot vertical motion film built from the eight 2x2 grid images.
// Every panel is its own shot (public/panels/sXpY.jpg, cropped and upscaled from the user's grids). The timeline,
// text, camera, effects and joins live in shots.ts; this file draws them. Picture only: the sound is mixed by
// audio/mix.py from the same timeline and muxed after the render.
import React from 'react';
import { AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { END_S, H, SHOTS, W, f, shotEnd, type Block, type Cam, type Fx, type Item, type Join, type ScreenFx, type Shot } from './shots';

// ── palette (from the brief) ──
const C = {
  teal: '#073B3E',
  dark: '#102D32',
  orange: '#F28C28',
  amber: '#FFB347',
  black: '#101416',
  cream: '#F2EBDD',
  white: '#FFFFFF',
  shade: '4,22,25',
};
const FONT = 'Alexandria, sans-serif';

// ── curves ──
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const prog = (fr: number, start: number, dur: number) => clamp((fr - start) / Math.max(1, dur));
const expoOut = (t: number, k = 6) => (t <= 0 ? 0 : t >= 1 ? 1 : (1 - Math.exp(-k * t)) / (1 - Math.exp(-k)));
const outC = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const inC = (t: number) => Math.pow(clamp(t), 3);
const inOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const sineIO = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
const smooth = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const logMix = (p: number, a: number, b: number) => a * Math.pow(b / a, p);
// sin²: a pulse that starts and ends at rest (sin alone starts and stops with a jolt)
const bump = (p: number) => Math.pow(Math.sin(Math.PI * clamp(p)), 2);
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(t)))).join(',')})`;
};

// ── the font: Alexandria (variable, Arabic + Latin), loaded before the first frame ──
const useAlexandria = () => {
  const [ready, setReady] = React.useState(false);
  const [handle] = React.useState(() => delayRender('load Alexandria'));
  React.useEffect(() => {
    const faces = [
      new FontFace('Alexandria', `url(${staticFile('fonts/alexandria-arabic-wght-normal.woff2')}) format('woff2')`, { weight: '100 900', unicodeRange: 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0898-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC' }),
      new FontFace('Alexandria', `url(${staticFile('fonts/alexandria-latin-wght-normal.woff2')}) format('woff2')`, { weight: '100 900' }),
    ];
    Promise.all(faces.map((ff) => ff.load()))
      .then((loaded) => {
        loaded.forEach((ff) => (document.fonts as unknown as { add: (x: FontFace) => void }).add(ff));
        return document.fonts.ready;
      })
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};

// ── frames of the timeline ──
const N = SHOTS.length;
const B = SHOTS.map((s) => f(s.t0));
const END = f(END_S);
const half = (k: number) => (k >= 0 && k < N && SHOTS[k].join ? SHOTS[k].join!.len / 2 : 0);
const visStart = (i: number) => B[i] - half(i - 1);
const visEnd = (i: number) => (i + 1 < N ? B[i + 1] : END) + half(i);
const joinStart = (i: number) => (i + 1 < N ? B[i + 1] - half(i) : END);

// ── camera ──
const camCurve = (c: Cam['curve'], t: number) => {
  switch (c) {
    case 'push':
      return 0.4 * outC(t) + 0.6 * t;
    case 'ramp':
      return 0.4 * expoOut(t, 11) + 0.6 * t;
    case 'pull':
      return 0.4 * expoOut(t, 3.4) + 0.6 * t;
    case 'log':
    case 'soft':
    default:
      return 0.55 * sineIO(t) + 0.45 * t;
  }
};
const camStyle = (cam: Cam, t: number): React.CSSProperties => {
  const p = camCurve(cam.curve, t);
  const s0 = logMix(p, cam.s[0], cam.s[1]);
  const a1 = cam.a1 ?? cam.a;
  const ax = lerp(cam.a[0], a1[0], p) * W;
  const ay = lerp(cam.a[1], a1[1], p) * H;
  const r = cam.r ? lerp(cam.r[0], cam.r[1], p) : 0;
  const th = (Math.abs(r) * Math.PI) / 180;
  const s = s0 * (Math.cos(th) + (H / W) * Math.sin(th));
  // a pan never shows the frame edge: it stays inside the zoom's slack around the anchor
  const tx = clamp((cam.dx ? lerp(cam.dx[0], cam.dx[1], p) : 0) * W, -(W - ax) * (s0 - 1), ax * (s0 - 1));
  const ty = clamp((cam.dy ? lerp(cam.dy[0], cam.dy[1], p) : 0) * H, -(H - ay) * (s0 - 1), ay * (s0 - 1));
  return { transformOrigin: `${ax}px ${ay}px`, transform: `translate(${tx}px, ${ty}px) rotate(${r}deg) scale(${s})` };
};

// ── typography ──
type WordT = { w: string; line: number; idx: number };
const splitWords = (text: string): WordT[][] => {
  let idx = 0;
  return text.split('|').map((ln, line) => ln.trim().split(/\s+/).map((w) => ({ w, line, idx: idx++ })));
};
let measureCtx: CanvasRenderingContext2D | null = null;
const textWidth = (txt: string, size: number, weight: number) => {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return txt.length * size * 0.55;
  measureCtx.font = `${weight} ${size}px Alexandria`;
  return measureCtx.measureText(txt).width;
};
// the largest size (up to the item's own) at which every forced line fits its block on one line
const fitSize = (item: Item, maxW: number) => {
  const weight = item.kind === 'sub' ? 500 : 800;
  const widest = Math.max(
    ...splitWords(item.text).map((ln, li) => {
      const words = ln.reduce((a, wd) => a + textWidth(wd.w, 100, weight), 0);
      const gaps = 0.24 * 100 * (ln.length - 1);
      const dot = item.dot && li === 0 ? 0.52 * 100 : 0;
      return words + gaps + dot;
    }),
  );
  return Math.min(item.size, Math.floor((100 * maxW * 0.97) / widest));
};
const DUR: Record<string, number> = { rise: 16, blur: 22, scale: 18, flip: 18, drop: 16, track: 26, wipe: 24 };

const Line: React.FC<{ item: Item; outF: number; frame: number; align: 'center' | 'start'; maxW: number }> = ({ item, outF, frame, align, maxW }) => {
  const anim = item.anim ?? 'rise';
  const lines = splitWords(item.text);
  const all = lines.flat();
  const head = item.kind !== 'sub';
  const stagger = head ? 4 : 3;
  const arrive = all.map((wd, i) => {
    if (item.times && i < item.times.length) return f(item.times[i]);
    const lastT = item.times && item.times.length ? f(item.times[item.times.length - 1]) + (i - item.times.length + 1) * stagger : f(item.at) + i * stagger;
    return lastT;
  });
  const first = arrive[0];
  // out of its time the line stays in the layout, hidden: a block never jumps when a row arrives or leaves
  const hidden = frame < first - 1 || frame > outF + 12;
  const q = inC(prog(frame, outF, 11)); // the exit
  const dur = DUR[anim];
  const lineP = outC(prog(frame, first, dur));
  const baseColor = item.color ?? (head ? C.white : C.cream);
  const size = fitSize(item, maxW);
  const lineStyle: React.CSSProperties = {};
  if (anim === 'wipe') {
    // reveal from the right edge (the start of an Arabic line)
    lineStyle.clipPath = `inset(-45% 0 -45% ${(1 - expoOut(prog(frame, first, dur), 5)) * 100}%)`;
  }
  const wordSpacing = anim === 'track' ? lerp(0.6, 0.24, outC(prog(frame, first, dur + 6))) : 0.24;
  const dot = item.dot ? (
    <span
      style={{
        display: 'inline-block',
        width: size * 0.2,
        height: size * 0.2,
        borderRadius: '50%',
        background: C.orange,
        marginInlineEnd: size * 0.32,
        transform: `scale(${outC(prog(frame, first - 4, 12))})`,
        boxShadow: `0 0 ${size * 0.3}px rgba(242,140,40,0.7)`,
        verticalAlign: 'middle',
      }}
    />
  ) : null;
  return (
    <div
      style={{
        visibility: hidden ? 'hidden' : undefined,
        opacity: 1 - q,
        filter: q > 0 && !hidden ? `blur(${q * 10}px)` : undefined,
        transform: `scale(${1 - 0.05 * q})`,
        transformOrigin: align === 'center' ? '50% 50%' : '100% 50%',
        ...lineStyle,
      }}
    >
      {lines.map((ln, li) => (
        <div
          key={li}
          style={{
            display: 'flex',
            flexWrap: 'nowrap',
            justifyContent: align === 'center' ? 'center' : 'flex-start',
            alignItems: 'center',
            columnGap: `${wordSpacing}em`,
            direction: 'rtl',
            lineHeight: head ? (size >= 160 ? 1.42 : 1.32) : 1.5,
            fontSize: size,
          }}
        >
          {li === 0 ? dot : null}
          {ln.map((wd) => {
            const a = arrive[wd.idx];
            const p = outC(prog(frame, a, dur));
            const pe = expoOut(prog(frame, a, dur), 5);
            const isHl = item.hl?.includes(wd.w);
            let hlK = isHl ? smooth(0, 1, prog(frame, a + 2, 8)) : 0;
            if (item.seq) {
              const next = wd.idx + 1 < arrive.length ? arrive[wd.idx + 1] : Infinity;
              const on = smooth(0, 1, prog(frame, a, 6));
              const off = wd.idx === arrive.length - 1 || next === Infinity ? 0 : smooth(0, 1, prog(frame, next, 8));
              hlK = on * (1 - off * 0.85);
            }
            const st: React.CSSProperties = { display: 'inline-block', position: 'relative', whiteSpace: 'nowrap' };
            if (anim === 'rise') {
              st.transform = `translateY(${(1 - pe) * 0.42}em)`;
              st.opacity = clamp(p * 1.7);
              st.filter = `blur(${(1 - p) * 9}px)`;
            } else if (anim === 'blur') {
              st.transform = `scale(${1.1 - 0.1 * p})`;
              st.opacity = Math.pow(p, 0.7);
              st.filter = `blur(${(1 - p) * 20}px)`;
            } else if (anim === 'scale') {
              st.transform = `scale(${1.4 - 0.4 * pe})`;
              st.opacity = clamp(p * 2.2);
              st.filter = `blur(${(1 - p) * 8}px)`;
            } else if (anim === 'flip') {
              st.transform = `perspective(900px) rotateX(${(1 - pe) * -88}deg) translateY(${(1 - pe) * 0.15}em)`;
              st.transformOrigin = '50% 85%';
              st.opacity = clamp(p * 1.8);
            } else if (anim === 'drop') {
              st.transform = `translateY(${-(1 - pe) * 0.5}em)`;
              st.opacity = clamp(p * 1.8);
              st.filter = `blur(${(1 - p) * 8}px)`;
            } else if (anim === 'track') {
              st.opacity = clamp(lineP * 1.4);
              st.filter = `blur(${(1 - lineP) * 7}px)`;
            } else if (anim === 'wipe') {
              st.transform = `translateX(${-(1 - lineP) * 0.25}em)`;
            }
            const color = hlK > 0 ? mixHex(baseColor.startsWith('#') ? baseColor : C.white, C.orange, hlK) : baseColor;
            const u = isHl ? outC(prog(frame, a + 5, 14)) : item.seq ? hlK : 0;
            return (
              <span key={wd.idx} style={st}>
                <span style={{ color }}>{wd.w}</span>
                {u > 0 ? (
                  <span
                    style={{
                      position: 'absolute',
                      right: '2%',
                      left: '2%',
                      bottom: '0.02em',
                      height: Math.max(5, size * 0.055),
                      borderRadius: 4,
                      background: `linear-gradient(270deg, ${C.orange}, ${C.amber})`,
                      transform: `scaleX(${u})`,
                      transformOrigin: '100% 50%',
                      boxShadow: '0 0 18px rgba(242,140,40,0.55)',
                    }}
                  />
                ) : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const TextBlock: React.FC<{ block: Block; shotIdx: number; frame: number }> = ({ block, shotIdx, frame }) => {
  const exitAt = joinStart(shotIdx) - 3;
  const align = block.x === 'center' ? 'center' : 'start';
  const left = block.x === 'center' ? 524 - block.w / 2 : 64;
  const pos: React.CSSProperties =
    block.v === 'top' ? { top: block.y } : block.v === 'bottom' ? { bottom: H - block.y } : { top: block.y, transform: 'translateY(-50%)' };
  // a slow counter-drift: the type plane moves against the photograph
  const drift = -(frame - B[shotIdx]) * 0.1;
  const rows = Math.max(...block.items.map((it) => it.row ?? 0)) + 1;
  const firstAt = Math.min(...block.items.map((it) => f(it.at)));
  const ruleP = outC(prog(frame, firstAt - 6, 16)) * (1 - inC(prog(frame, exitAt, 10)));
  return (
    <div style={{ position: 'absolute', left, width: block.w, ...pos }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gridTemplateRows: `repeat(${rows}, auto)`,
          rowGap: 18,
          textAlign: align === 'center' ? 'center' : 'right',
          direction: 'rtl',
          fontFamily: FONT,
          // own layer: a sub-pixel drift then glides instead of snapping a pixel at a time
          transform: `translate3d(0, ${drift}px, 0)`,
          willChange: 'transform',
        }}
      >
        {block.rule ? (
          <div style={{ gridRow: 1, gridColumn: 1, justifySelf: align === 'center' ? 'center' : 'start', alignSelf: 'start', marginTop: -34 }}>
            <div style={{ width: 110, height: 7, borderRadius: 4, background: C.orange, transform: `scaleX(${ruleP})`, transformOrigin: '100% 50%', boxShadow: '0 0 16px rgba(242,140,40,0.6)' }} />
          </div>
        ) : null}
        {block.items.map((it, k) => {
          const row = it.row ?? 0;
          // the next item in the same row replaces this one
          const nextSame = block.items.slice(k + 1).find((o) => (o.row ?? 0) === row);
          const outF = it.out !== undefined ? f(it.out) : nextSame ? f(nextSame.at) - 4 : exitAt;
          const head = it.kind !== 'sub';
          return (
            <div
              key={k}
              style={{
                gridRow: row + 1,
                gridColumn: 1,
                alignSelf: 'end',
                fontWeight: head ? 800 : 500,
                textShadow: head
                  ? `0 6px 30px rgba(${C.shade},0.72), 0 2px 6px rgba(${C.shade},0.55)`
                  : `0 3px 18px rgba(${C.shade},0.85), 0 1px 3px rgba(${C.shade},0.6)`,
                letterSpacing: 0,
              }}
            >
              <Line item={it} outF={Math.min(outF, exitAt)} frame={frame} align={align} maxW={block.w} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── effects drawn on the photograph (they move with the camera) ──
const px = (v: number) => v * W;
const py = (v: number) => v * H;

const Ring: React.FC<{ fx: Extract<Fx, { k: 'ring' }>; frame: number }> = ({ fx, frame }) => {
  const d = expoOut(prog(frame, f(fx.at), f(fx.dur)), 4);
  const R = px(fx.r);
  const circ = 2 * Math.PI * R;
  const len = (fx.sweep / 360) * circ * d;
  const rot = fx.from + frame * 0.06;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <circle
        cx={px(fx.x)}
        cy={py(fx.y)}
        r={R}
        fill="none"
        stroke={C.amber}
        strokeWidth={fx.w ?? 4}
        strokeLinecap="round"
        strokeDasharray={`${len} ${circ}`}
        transform={`rotate(${rot} ${px(fx.x)} ${py(fx.y)})`}
        style={{ filter: 'drop-shadow(0 0 10px rgba(255,170,70,0.8))' }}
        opacity={0.9}
      />
      <circle cx={px(fx.x) + R * Math.cos(((rot + (fx.sweep * d)) * Math.PI) / 180)} cy={py(fx.y) + R * Math.sin(((rot + fx.sweep * d) * Math.PI) / 180)} r={9 * d} fill={C.cream} opacity={0.9 * d} />
    </svg>
  );
};

const ClockRing: React.FC<{ fx: Extract<Fx, { k: 'clockRing' }>; frame: number; t: number }> = ({ fx, frame, t }) => {
  const R = px(fx.r);
  const cx = px(fx.x);
  const cy = py(fx.y);
  const sweep = 330 * camCurve('soft', t);
  const circ = 2 * Math.PI * R;
  const appear = outC(prog(frame, B[6] - 4, 18));
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: appear }}>
      {ticks.map((i) => {
        const ang = (i * 6 - 90) * (Math.PI / 180);
        const lit = i * 6 <= sweep;
        const r0 = R + 16;
        const r1 = R + (i % 5 === 0 ? 40 : 28);
        return <line key={i} x1={cx + r0 * Math.cos(ang)} y1={cy + r0 * Math.sin(ang)} x2={cx + r1 * Math.cos(ang)} y2={cy + r1 * Math.sin(ang)} stroke={lit ? C.amber : C.cream} strokeWidth={i % 5 === 0 ? 4 : 2.5} opacity={lit ? 0.95 : 0.3} strokeLinecap="round" />;
      })}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.orange} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${(sweep / 360) * circ} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} style={{ filter: 'drop-shadow(0 0 12px rgba(242,140,40,0.85))' }} />
      <circle cx={cx + R * Math.cos(((sweep - 90) * Math.PI) / 180)} cy={cy + R * Math.sin(((sweep - 90) * Math.PI) / 180)} r={11} fill={C.cream} style={{ filter: 'drop-shadow(0 0 8px rgba(255,200,120,0.9))' }} />
    </svg>
  );
};

const Sand: React.FC<{ fx: Extract<Fx, { k: 'sand' }>; frame: number }> = ({ fx, frame }) => {
  const x = px(fx.x);
  const y0 = py(fx.y0);
  const y1 = py(fx.y1);
  const L = y1 - y0;
  const w = fx.w ?? 1;
  const grains = Array.from({ length: 26 }, (_, i) => {
    const sp = 9 + rnd(i) * 6;
    const y = y0 + ((frame * sp + rnd(i + 7) * L * 3) % L);
    const k = (y - y0) / L;
    return { x: x + (rnd(i + 3) - 0.5) * 4 * w * (0.3 + k), y, s: (1.6 + rnd(i + 11) * 2.2) * w, o: 0.55 + 0.45 * rnd(i + 5) };
  });
  const flick = 0.5 + 0.12 * Math.sin(frame * 1.7) + 0.08 * Math.sin(frame * 3.1);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 1.2 * w, top: y0, width: 2.4 * w, height: L, background: 'linear-gradient(180deg, rgba(255,205,120,0.9), rgba(255,170,60,0.75))', opacity: flick, filter: 'blur(0.6px)', boxShadow: '0 0 10px rgba(255,170,60,0.7)' }} />
      {grains.map((g, i) => (
        <div key={i} style={{ position: 'absolute', left: g.x - g.s / 2, top: g.y - g.s / 2, width: g.s, height: g.s, borderRadius: '50%', background: '#FFD27A', opacity: g.o, boxShadow: '0 0 6px rgba(255,190,90,0.9)' }} />
      ))}
      <div style={{ position: 'absolute', left: x - 60 * w, top: y1 - 40 * w, width: 120 * w, height: 80 * w, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,200,110,0.55), rgba(255,170,60,0))', mixBlendMode: 'screen', opacity: 0.6 + 0.25 * Math.sin(frame * 0.9) }} />
    </>
  );
};

const Rain: React.FC<{ fx: Extract<Fx, { k: 'rain' }>; frame: number; seed: number }> = ({ fx, frame, seed }) => {
  const x0 = px(fx.x0);
  const x1 = px(fx.x1);
  const y0 = py(fx.y0);
  const y1 = py(fx.y1);
  const L = y1 - y0 + 140;
  const drops = Array.from({ length: 64 }, (_, i) => {
    const r = (k: number) => rnd(seed * 97 + i * 13 + k);
    const sp = 18 + r(1) * 26;
    const len = 50 + r(2) * 110;
    const y = y0 - 140 + ((frame * sp + r(3) * L * 5) % L);
    return { x: lerp(x0, x1, r(4)), y, len, o: 0.1 + r(5) * 0.26, w: 1.2 + r(6) * 1.4 };
  });
  return (
    <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, overflow: 'hidden', mixBlendMode: 'screen' }}>
      {drops.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: d.x - x0, top: d.y - y0, width: d.w, height: d.len, background: 'linear-gradient(180deg, rgba(255,240,220,0), rgba(255,236,210,0.9))', opacity: d.o, transform: 'rotate(4deg)', borderRadius: 2 }} />
      ))}
    </div>
  );
};

const Spots: React.FC<{ fx: Extract<Fx, { k: 'spots' }>; frame: number; id: number }> = ({ fx, frame, id }) => {
  const last = Math.max(...fx.spots.map((s) => f(s.at)));
  const lift = outC(prog(frame, last + 22, 40));
  const dark = 0.66 * (1 - lift);
  if (dark <= 0.001) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <filter id={`spblur${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={46} />
        </filter>
        <mask id={`spmask${id}`}>
          <rect width={W} height={H} fill="white" />
          <g filter={`url(#spblur${id})`}>
            {fx.spots.map((s, i) => (
              <circle key={i} cx={px(s.x)} cy={py(s.y)} r={px(s.r) * expoOut(prog(frame, f(s.at), 16), 4)} fill="black" />
            ))}
          </g>
        </mask>
      </defs>
      <rect width={W} height={H} fill={`rgb(${C.shade})`} opacity={dark} mask={`url(#spmask${id})`} />
    </svg>
  );
};

const Glow: React.FC<{ x: number; y: number; r: number; a: number; color?: string }> = ({ x, y, r, a, color = '255,176,80' }) => (
  <div
    style={{
      position: 'absolute',
      left: px(x) - px(r),
      top: py(y) - px(r),
      width: px(r) * 2,
      height: px(r) * 2,
      borderRadius: '50%',
      background: `radial-gradient(closest-side, rgba(${color},${a}), rgba(${color},${a * 0.35}) 45%, rgba(${color},0))`,
      mixBlendMode: 'screen',
      pointerEvents: 'none',
    }}
  />
);

const Glint: React.FC<{ fx: Extract<Fx, { k: 'glint' }>; frame: number }> = ({ fx, frame }) => {
  const p = prog(frame, f(fx.at), f(fx.dur));
  if (p <= 0 || p >= 1) return null;
  const R = px(fx.r);
  const t = inOut(p);
  return (
    <div style={{ position: 'absolute', left: px(fx.x) - R, top: py(fx.y) - R, width: 2 * R, height: 2 * R, borderRadius: '50%', overflow: 'hidden', mixBlendMode: 'screen' }}>
      <div style={{ position: 'absolute', left: lerp(-1.2, 1.2, t) * R, top: -R * 0.5, width: R * 0.5, height: R * 3, transform: 'rotate(28deg)', background: 'linear-gradient(90deg, rgba(255,250,235,0), rgba(255,246,225,0.55), rgba(255,250,235,0))', opacity: bump(p) }} />
    </div>
  );
};

const Unveil: React.FC<{ fx: Extract<Fx, { k: 'unveil' }>; frame: number }> = ({ fx, frame }) => {
  const a = 0.92 * (1 - sineIO(prog(frame, f(fx.at), f(fx.dur))));
  if (a <= 0.001) return null;
  const R = px(fx.r);
  return <div style={{ position: 'absolute', left: px(fx.x) - R * 1.4, top: py(fx.y) - R * 1.4, width: R * 2.8, height: R * 2.8, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(${C.shade},${a}), rgba(${C.shade},${a * 0.8}) 55%, rgba(${C.shade},0))` }} />;
};

const Grow: React.FC<{ fx: Extract<Fx, { k: 'grow' }>; frame: number; src: string }> = ({ fx, frame, src }) => {
  const e = sineIO(prog(frame, f(fx.at), f(fx.dur)));
  const s = 1 + fx.amount * e;
  const R = px(fx.r);
  const mask = `radial-gradient(circle ${R}px at ${px(fx.x)}px ${py(fx.y)}px, black 40%, transparent 100%)`;
  return (
    <div style={{ position: 'absolute', inset: 0, WebkitMaskImage: mask, maskImage: mask, opacity: 0.9 }}>
      <Img src={src} style={{ position: 'absolute', inset: 0, width: W, height: H, transformOrigin: `${px(fx.x)}px ${py(fx.y)}px`, transform: `scale(${s})`, filter: `brightness(${1 - 0.18 * e})` }} />
    </div>
  );
};

const Pulses: React.FC<{ fx: Extract<Fx, { k: 'pulses' }>; frame: number }> = ({ fx, frame }) => {
  const R = px(fx.r ?? 0.06);
  return (
    <>
      {fx.pts.map((pt, i) => {
        const p = prog(frame, f(pt.at), 20);
        if (p <= 0) return null;
        const ring = outC(p);
        const stay = outC(prog(frame, f(pt.at), 8));
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: px(pt.x) - R, top: py(pt.y) - R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: `${Math.max(3, R * 0.06)}px solid ${C.amber}`, transform: `scale(${0.4 + 1.1 * ring})`, opacity: (1 - p) * 0.95, boxShadow: '0 0 18px rgba(255,170,70,0.8)' }} />
            <div style={{ position: 'absolute', left: px(pt.x) - R, top: py(pt.y) - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,170,70,0.55), rgba(255,170,70,0))', mixBlendMode: 'screen', opacity: stay * (0.55 + 0.25 * Math.sin(frame * 0.2 + i)) }} />
          </React.Fragment>
        );
      })}
    </>
  );
};

const Steam: React.FC<{ fx: Extract<Fx, { k: 'steam' }>; frame: number }> = ({ fx, frame }) => {
  const blobs = Array.from({ length: 9 }, (_, i) => {
    const per = 70;
    const ph = (frame + i * (per / 9) + rnd(i) * 10) % per;
    const k = ph / per;
    return { x: px(fx.x) + Math.sin(k * 5 + i) * 26 + (rnd(i + 2) - 0.5) * 40, y: py(fx.y) - k * 320, s: 50 + k * 120, o: 0.28 * bump(k) };
  });
  return (
    <>
      {blobs.map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: b.x - b.s / 2, top: b.y - b.s, width: b.s, height: b.s * 1.8, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,245,230,0.8), rgba(255,245,230,0))', opacity: b.o, filter: 'blur(10px)', mixBlendMode: 'screen' }} />
      ))}
    </>
  );
};

const Connect: React.FC<{ fx: Extract<Fx, { k: 'connect' }>; frame: number }> = ({ fx, frame }) => {
  const pts = fx.pts.map((p) => ({ x: px(p.x), y: py(p.y), a: f(p.at) }));
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {pts.slice(1).map((p, i) => {
        const a = pts[i];
        const d = inOut(prog(frame, p.a - 12, 14));
        const len = Math.hypot(p.x - a.x, p.y - a.y);
        return <line key={`l${i}`} x1={a.x} y1={a.y} x2={p.x} y2={p.y} stroke={C.orange} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${len * d} ${len}`} style={{ filter: 'drop-shadow(0 0 8px rgba(242,140,40,0.9))' }} />;
      })}
      {pts.map((p, i) => {
        const s = outC(prog(frame, p.a - 2, 12));
        const ring = prog(frame, p.a - 2, 22);
        return (
          <g key={`n${i}`}>
            <circle cx={p.x} cy={p.y} r={14 * s} fill={C.amber} style={{ filter: 'drop-shadow(0 0 10px rgba(255,180,80,0.95))' }} />
            <circle cx={p.x} cy={p.y} r={14 + 40 * outC(ring)} fill="none" stroke={C.amber} strokeWidth={3} opacity={ring > 0 && ring < 1 ? 1 - ring : 0} />
          </g>
        );
      })}
    </svg>
  );
};

const RiseOrb: React.FC<{ fx: Extract<Fx, { k: 'rise' }>; frame: number }> = ({ fx, frame }) => {
  const p = prog(frame, f(fx.at), f(fx.dur));
  if (p <= 0) return null;
  const t = inOut(p);
  const y = lerp(py(fx.y0), py(fx.y1), t);
  const x = px(fx.x) + Math.sin(t * 6) * 6;
  const fade = 1 - smooth(0.82, 1, p);
  const trail = Math.min(260, (py(fx.y0) - y) * 0.9);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 4, top: y, width: 8, height: trail, borderRadius: 4, background: 'linear-gradient(180deg, rgba(255,214,140,0.85), rgba(255,170,60,0))', opacity: fade, filter: 'blur(1px)', mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,236,190,0.95), rgba(255,190,90,0.5) 30%, rgba(255,170,60,0))', opacity: fade, mixBlendMode: 'screen' }} />
    </>
  );
};

const Star: React.FC<{ x: number; y: number; s: number; o: number; rot: number }> = ({ x, y, s, o, rot }) => (
  <svg width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{ position: 'absolute', left: x - s, top: y - s, opacity: o, transform: `rotate(${rot}deg)`, mixBlendMode: 'screen', filter: 'drop-shadow(0 0 6px rgba(255,220,150,0.95))' }}>
    <path d="M0,-1 Q0.08,-0.08 1,0 Q0.08,0.08 0,1 Q-0.08,0.08 -1,0 Q-0.08,-0.08 0,-1Z" fill="#FFF3D6" />
  </svg>
);

const Sparkles: React.FC<{ pts: { x: number; y: number }[]; at: number; frame: number; seed?: number }> = ({ pts, at, frame, seed = 1 }) => (
  <>
    {pts.map((p, i) => {
      const start = f(at) + i * 9;
      if (frame < start) return null;
      const k = ((frame - start) % 54) / 54;
      const o = Math.pow(bump(clamp(k / 0.45)), 1.5);
      return <Star key={i} x={px(p.x)} y={py(p.y)} s={22 + rnd(i + seed) * 16} o={o} rot={frame * 2 + i * 40} />;
    })}
  </>
);

const ScreenGlow: React.FC<{ fx: Extract<Fx, { k: 'screenGlow' }>; frame: number }> = ({ fx, frame }) => {
  const fl = 0.22 + 0.06 * Math.sin(frame * 0.7) + 0.04 * Math.sin(frame * 2.3) + 0.03 * Math.sin(frame * 5.1);
  return (
    <>
      <Glow x={fx.x} y={fx.y} r={0.32} a={fl} color="150,205,255" />
      <Glow x={0.42} y={0.36} r={0.2} a={fl * 0.55} color="160,210,255" />
    </>
  );
};

const MapLines: React.FC<{ fx: Extract<Fx, { k: 'mapLines' }>; frame: number }> = ({ fx, frame }) => {
  const p = prog(frame, f(fx.at), f(fx.dur));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H * 0.42, overflow: 'hidden', mixBlendMode: 'screen' }}>
      <div style={{ position: 'absolute', left: lerp(-0.6, 1.2, inOut(p)) * W, top: -H * 0.2, width: W * 0.45, height: H * 0.9, transform: 'rotate(-28deg)', background: 'linear-gradient(90deg, rgba(255,170,60,0), rgba(255,180,80,0.5), rgba(255,170,60,0))', opacity: bump(p) }} />
    </div>
  );
};

const Double: React.FC<{ fx: Extract<Fx, { k: 'double' }>; frame: number; src: string }> = ({ fx, frame, src }) => {
  const e = sineIO(prog(frame, f(fx.at), f(fx.dur)));
  return <Img src={src} style={{ position: 'absolute', inset: 0, width: W, height: H, mixBlendMode: 'screen', opacity: 0.16 * e + 0.04, transform: `translate(${lerp(60, 28, e)}px, ${lerp(-30, -14, e)}px) scale(${lerp(1.12, 1.07, e)})`, filter: 'blur(2px) saturate(0.6)' }} />;
};

const Shards: React.FC<{ fx: Extract<Fx, { k: 'shards' }>; frame: number }> = ({ fx, frame }) => {
  const pts = Array.from({ length: 6 }, (_, i) => ({ x: fx.x + (rnd(i * 3 + 1) - 0.5) * fx.w, y: fx.y + (rnd(i * 3 + 2) - 0.5) * 0.06 }));
  return <Sparkles pts={pts} at={64.6} frame={frame} seed={5} />;
};

const ContentFx: React.FC<{ shot: Shot; idx: number; frame: number; t: number; src: string }> = ({ shot, idx, frame, t, src }) => (
  <>
    {(shot.fx ?? []).map((fx, k) => {
      switch (fx.k) {
        case 'ring':
          return <Ring key={k} fx={fx} frame={frame} />;
        case 'clockRing':
          return <ClockRing key={k} fx={fx} frame={frame} t={t} />;
        case 'sand':
          return <Sand key={k} fx={fx} frame={frame} />;
        case 'rain':
          return <Rain key={k} fx={fx} frame={frame} seed={shot.id} />;
        case 'spots':
          return <Spots key={k} fx={fx} frame={frame} id={shot.id} />;
        case 'glow': {
          const p = prog(frame, f(fx.at), f(fx.dur));
          const a = (fx.peak ?? 0.5) * (fx.hold ? outC(p) * (0.88 + 0.12 * Math.sin(frame * 0.09)) : bump(p));
          return <Glow key={k} x={fx.x} y={fx.y} r={fx.r} a={a} color={fx.color} />;
        }
        case 'glint':
          return <Glint key={k} fx={fx} frame={frame} />;
        case 'unveil':
          return <Unveil key={k} fx={fx} frame={frame} />;
        case 'grow':
          return <Grow key={k} fx={fx} frame={frame} src={src} />;
        case 'pulses':
          return <Pulses key={k} fx={fx} frame={frame} />;
        case 'steam':
          return <Steam key={k} fx={fx} frame={frame} />;
        case 'connect':
          return <Connect key={k} fx={fx} frame={frame} />;
        case 'rise':
          return <RiseOrb key={k} fx={fx} frame={frame} />;
        case 'sparkles':
          return <Sparkles key={k} pts={fx.pts} at={fx.at} frame={frame} />;
        case 'shards':
          return <Shards key={k} fx={fx} frame={frame} />;
        case 'screenGlow':
          return <ScreenGlow key={k} fx={fx} frame={frame} />;
        case 'mapLines':
          return <MapLines key={k} fx={fx} frame={frame} />;
        case 'double':
          return <Double key={k} fx={fx} frame={frame} src={src} />;
        default:
          return null;
      }
    })}
  </>
);

// ── effects on the frame (a second plane, moving at its own rate) ──
const Dust: React.FC<{ fx: Extract<ScreenFx, { k: 'dust' }>; frame: number }> = ({ fx, frame }) => {
  const n = fx.n ?? 26;
  const sp = fx.speed ?? 1;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: number) => rnd(fx.seed * 131 + i * 17 + k);
        const s = 2 + r(1) * 5;
        const y = (((r(2) * H - frame * sp * (0.4 + r(3) * 0.9)) % H) + H) % H;
        const x = r(4) * W + Math.sin(frame * 0.02 + i) * 18;
        const o = (0.18 + r(5) * 0.4) * (0.6 + 0.4 * Math.sin(frame * 0.05 + i * 2));
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: 'rgba(255,214,160,1)', opacity: o, filter: s > 5 ? 'blur(1.5px)' : undefined, boxShadow: '0 0 8px rgba(255,190,110,0.8)' }} />;
      })}
    </>
  );
};

const Sweep: React.FC<{ fx: Extract<ScreenFx, { k: 'sweep' }>; frame: number }> = ({ fx, frame }) => {
  const p = prog(frame, f(fx.at), f(fx.dur));
  if (p <= 0 || p >= 1) return null;
  const col = fx.color ?? '255,186,110';
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', mixBlendMode: 'screen', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: -H * 0.3, height: H * 1.6, width: W * 0.7, left: lerp(1.1, -0.8, sineIO(p)) * W, transform: `rotate(${fx.angle ?? -25}deg)`, background: `linear-gradient(90deg, rgba(${col},0), rgba(${col},${fx.strength ?? 0.3}), rgba(${col},0))`, opacity: bump(p) }} />
    </div>
  );
};

const Arrow: React.FC<{ fx: Extract<ScreenFx, { k: 'arrow' }>; frame: number; exitAt: number }> = ({ fx, frame, exitAt }) => {
  const s = outC(prog(frame, f(fx.at), 14)) * (1 - inC(prog(frame, exitAt, 10)));
  if (s <= 0) return null;
  return (
    <svg width={220} height={220} viewBox="0 0 220 220" style={{ position: 'absolute', left: px(fx.x) - 110, top: py(fx.y) - 110, opacity: s, transform: 'rotate(-34deg)', filter: 'drop-shadow(0 0 10px rgba(242,140,40,0.7))' }}>
      {[0, 1, 2].map((i) => {
        const k = ((frame - f(fx.at)) / 26 + i / 3) % 1;
        const y = 160 - k * 110;
        const o = bump(k);
        return <path key={i} d={`M 70 ${y + 30} L 110 ${y} L 150 ${y + 30}`} fill="none" stroke={i === 2 ? C.cream : C.orange} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
      })}
    </svg>
  );
};

const Bokeh: React.FC<{ seed: number; frame: number }> = ({ seed, frame }) => (
  <>
    {Array.from({ length: 11 }, (_, i) => {
      const r = (k: number) => rnd(seed * 71 + i * 23 + k);
      const s = 60 + r(1) * 120;
      const x = r(2) * W + Math.sin(frame * 0.012 + i) * 40;
      const y = r(3) * H * 0.9 - frame * (0.15 + r(4) * 0.3);
      return <div key={i} style={{ position: 'absolute', left: x - s / 2, top: (((y % H) + H) % H) - s / 2, width: s, height: s, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,190,110,0.5), rgba(255,170,80,0.2) 70%, rgba(255,170,80,0))', opacity: 0.25 + 0.2 * Math.sin(frame * 0.04 + i), mixBlendMode: 'screen' }} />;
    })}
  </>
);

const WarmSpread: React.FC<{ fx: Extract<ScreenFx, { k: 'warmSpread' }>; frame: number }> = ({ fx, frame }) => {
  const p = sineIO(prog(frame, f(fx.at), f(fx.dur)));
  const R = lerp(0.18, 1.5, p) * W;
  const a = 0.18 + 0.42 * p;
  return (
    <div style={{ position: 'absolute', left: px(fx.x) - R, top: py(fx.y) - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(255,190,100,${a}), rgba(255,160,70,${a * 0.45}) 45%, rgba(255,150,60,0))`, mixBlendMode: 'screen' }} />
  );
};

const SCRIM: Record<string, string> = {
  bottom: `linear-gradient(0deg, rgba(${C.shade},0.8) 0%, rgba(${C.shade},0.52) 20%, rgba(${C.shade},0) 47%)`,
  top: `linear-gradient(180deg, rgba(${C.shade},0.74) 0%, rgba(${C.shade},0.46) 19%, rgba(${C.shade},0) 40%)`,
  left: `linear-gradient(90deg, rgba(${C.shade},0.66) 0%, rgba(${C.shade},0.25) 40%, rgba(${C.shade},0) 62%)`,
  mid: `radial-gradient(ellipse 70% 22% at 34% 34%, rgba(${C.shade},0.5), rgba(${C.shade},0))`,
};

// ── one shot: the photograph under its camera, its effects, the scrim, the frame effects and the type ──
const ShotView: React.FC<{ idx: number; frame: number }> = ({ idx, frame }) => {
  const shot = SHOTS[idx];
  const t = clamp((frame - visStart(idx)) / (visEnd(idx) - visStart(idx)));
  const src = staticFile(`panels/${shot.img}.jpg`);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: C.dark }}>
      <AbsoluteFill style={camStyle(shot.cam, t)}>
        <Img src={src} style={{ position: 'absolute', inset: 0, width: W, height: H, filter: 'contrast(1.04) saturate(1.04)' }} />
        <ContentFx shot={shot} idx={idx} frame={frame} t={t} src={src} />
      </AbsoluteFill>
      {shot.scrim && shot.scrim !== 'none' ? <AbsoluteFill style={{ background: SCRIM[shot.scrim] }} /> : null}
      {(shot.screen ?? []).map((sx, k) => {
        if (sx.k === 'dust') return <Dust key={k} fx={sx} frame={frame} />;
        if (sx.k === 'sweep') return <Sweep key={k} fx={sx} frame={frame} />;
        if (sx.k === 'arrow') return <Arrow key={k} fx={sx} frame={frame} exitAt={joinStart(idx) - 3} />;
        if (sx.k === 'bokeh') return <Bokeh key={k} seed={sx.seed} frame={frame} />;
        if (sx.k === 'warmSpread') return <WarmSpread key={k} fx={sx} frame={frame} />;
        return null;
      })}
      {shot.blocks.map((b, k) => (
        <TextBlock key={k} block={b} shotIdx={idx} frame={frame} />
      ))}
    </AbsoluteFill>
  );
};

// ── joins: how shot A becomes shot B ──
type TState = { a: React.CSSProperties; b: React.CSSProperties; bOnTop?: boolean; aTop?: React.CSSProperties; overlay?: React.ReactNode; hideA?: boolean; hideB?: boolean };
const DIAG_K = Math.tan((30 * Math.PI) / 180); // the slant of the orange bars in the photographs

const joinState = (j: Join, p: number): TState => {
  switch (j.kind) {
    case 'zoom': {
      const ea = inC(p);
      const pb = smooth(0.28, 0.78, p);
      return {
        a: { transform: `scale(${logMix(ea, 1, 1.75)})`, filter: `blur(${16 * ea}px)` },
        b: { opacity: pb, transform: `scale(${logMix(outC(p), 1.32, 1)})`, filter: `blur(${12 * (1 - outC(p))}px)` },
      };
    }
    case 'push': {
      const e = inOut(p);
      const bl = 9 * bump(p);
      const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[j.dir ?? 'left'];
      return {
        a: { transform: `translate(${v[0] * e * W * 0.32}px, ${v[1] * e * H * 0.32}px)`, filter: `blur(${bl * 0.6}px) brightness(${1 - 0.35 * e})` },
        b: { transform: `translate(${-v[0] * (1 - e) * W}px, ${-v[1] * (1 - e) * H}px)`, filter: `blur(${bl}px)`, boxShadow: '0 0 80px rgba(0,0,0,0.6)' },
      };
    }
    case 'match': {
      const pa = j.a ?? [0.5, 0.5];
      const pb = j.b ?? [0.5, 0.5];
      const glow = bump(p);
      const overlay = <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,214,160,${0.55 * glow}), rgba(255,170,80,${0.25 * glow}) 40%, rgba(255,170,80,0) 75%)`, mixBlendMode: 'screen' }} />;
      if (p < 0.5) {
        const q = p / 0.5;
        return { a: { transformOrigin: `${pa[0] * W}px ${pa[1] * H}px`, transform: `scale(${logMix(inC(q), 1, 2.7)})`, filter: `blur(${9 * q * q}px)` }, b: {}, hideB: true, overlay };
      }
      const q = (p - 0.5) / 0.5;
      return { a: {}, hideA: true, b: { transformOrigin: `${pb[0] * W}px ${pb[1] * H}px`, transform: `scale(${logMix(outC(q), 2.7, 1)})`, filter: `blur(${9 * (1 - q) * (1 - q)}px)` }, overlay };
    }
    case 'diag': {
      const band = 150;
      const e = inOut(p);
      const s = lerp(W + 10, -band - H * DIAG_K - 10, e);
      const pt = (x: number, y: number) => `${x}px ${y}px`;
      const clip = `polygon(${pt(s + band, H)}, ${pt(s + band + H * DIAG_K, 0)}, ${pt(W + 2400, 0)}, ${pt(W + 2400, H)})`;
      const bandPts = `${s},${H} ${s + H * DIAG_K},0 ${s + band + H * DIAG_K},0 ${s + band},${H}`;
      const overlay = (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="dg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={C.amber} />
              <stop offset="1" stopColor={C.orange} />
            </linearGradient>
          </defs>
          <polygon points={bandPts} fill="url(#dg)" style={{ filter: 'drop-shadow(0 0 30px rgba(242,140,40,0.6))' }} />
          <line x1={s + band} y1={H} x2={s + band + H * DIAG_K} y2={0} stroke={C.cream} strokeWidth={5} opacity={0.85} />
        </svg>
      );
      return { a: { transform: `translateX(${-e * 60}px)` }, b: { clipPath: clip, transform: `scale(${1.06 - 0.06 * e})` }, overlay };
    }
    case 'strips': {
      const n = 7;
      const d = 0.06;
      const ws = Array.from({ length: n }, (_, i) => W * inOut(clamp((p - i * d) / (1 - (n - 1) * d))));
      const pts: string[] = [`${W}px 0px`];
      ws.forEach((w, i) => {
        pts.push(`${W - w}px ${(i * H) / n}px`, `${W - w}px ${((i + 1) * H) / n}px`);
      });
      pts.push(`${W}px ${H}px`);
      const overlay = (
        <>
          {ws.map((w, i) => (w > 1 && w < W - 1 ? <div key={i} style={{ position: 'absolute', left: W - w - 3, top: (i * H) / n, width: 6, height: H / n, background: C.amber, boxShadow: '0 0 16px rgba(255,170,70,0.9)' }} /> : null))}
        </>
      );
      return { a: { transform: `scale(${1 + 0.04 * p})` }, b: { clipPath: `polygon(${pts.join(',')})` }, overlay };
    }
    case 'whip': {
      const e = inOut(p);
      const sgn = j.dir === 'right' ? 1 : -1;
      const bl = 42 * bump(p);
      return {
        a: { transform: `translateX(${sgn * e * W * 1.1}px) skewX(${sgn * -4 * bump(p)}deg)`, filter: `blur(${bl}px)` },
        b: { transform: `translateX(${-sgn * (1 - e) * W * 1.1}px) skewX(${sgn * -4 * bump(p)}deg)`, filter: `blur(${bl}px)` },
      };
    }
    case 'iris': {
      const c = j.a ?? j.b ?? [0.5, 0.5];
      const cx = c[0] * W;
      const cy = c[1] * H;
      const maxR = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy));
      const r = inOut(p) * maxR * 1.02 + 1;
      const overlay = <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `7px solid ${C.amber}`, boxShadow: '0 0 30px rgba(255,170,70,0.85), inset 0 0 30px rgba(255,170,70,0.5)', opacity: Math.min(1, bump(p) * 1.6) }} />;
      return { a: { transform: `scale(${1 + 0.08 * p})`, filter: `brightness(${1 - 0.3 * p})` }, b: { clipPath: `circle(${r}px at ${cx}px ${cy}px)`, transform: `scale(${1.08 - 0.08 * outC(p)})`, transformOrigin: `${cx}px ${cy}px` }, overlay };
    }
    case 'split': {
      const e = inOut(p);
      const seam = outC(clamp(p / 0.3));
      if (j.axis === 'v') {
        const overlay = <div style={{ position: 'absolute', left: W / 2 - 3, top: 0, width: 6, height: H, background: C.amber, transform: `scaleY(${seam})`, opacity: 1 - smooth(0.4, 0.75, p), boxShadow: '0 0 24px rgba(255,170,70,0.9)' }} />;
        return {
          a: { clipPath: 'inset(0 50% 0 0)', transform: `translateX(${-e * W * 0.55}px)` },
          aTop: { clipPath: 'inset(0 0 0 50%)', transform: `translateX(${e * W * 0.55}px)` },
          b: { transform: `scale(${1.14 - 0.14 * outC(p)})`, filter: `brightness(${0.6 + 0.4 * p})` },
          bOnTop: false,
          overlay,
        };
      }
      const overlay = <div style={{ position: 'absolute', left: 0, top: H / 2 - 3, width: W, height: 6, background: C.amber, transform: `scaleX(${seam})`, opacity: 1 - smooth(0.4, 0.75, p), boxShadow: '0 0 24px rgba(255,170,70,0.9)' }} />;
      return {
        a: { clipPath: 'inset(0 0 50% 0)', transform: `translateY(${-e * H * 0.55}px)` },
        aTop: { clipPath: 'inset(50% 0 0 0)', transform: `translateY(${e * H * 0.55}px)` },
        b: { transform: `scale(${1.14 - 0.14 * outC(p)})`, filter: `brightness(${0.6 + 0.4 * p})` },
        bOnTop: false,
        overlay,
      };
    }
    case 'dissolve': {
      const e = sineIO(p);
      return { a: {}, b: { opacity: e, transform: `scale(${1.04 - 0.04 * e})` } };
    }
    case 'slit': {
      const e = inOut(p);
      const g = (1 - e) * 50;
      const clip = j.axis === 'h' ? `inset(${g}% 0 ${g}% 0)` : `inset(0 ${g}% 0 ${g}%)`;
      const lineO = 1 - smooth(0.7, 1, p);
      const overlay =
        j.axis === 'h' ? (
          <>
            <div style={{ position: 'absolute', left: 0, width: W, top: (g / 100) * H - 3, height: 6, background: C.amber, opacity: lineO, boxShadow: '0 0 20px rgba(255,170,70,0.9)' }} />
            <div style={{ position: 'absolute', left: 0, width: W, top: H - (g / 100) * H - 3, height: 6, background: C.amber, opacity: lineO, boxShadow: '0 0 20px rgba(255,170,70,0.9)' }} />
          </>
        ) : (
          <>
            <div style={{ position: 'absolute', top: 0, height: H, left: (g / 100) * W - 3, width: 6, background: C.amber, opacity: lineO, boxShadow: '0 0 20px rgba(255,170,70,0.9)' }} />
            <div style={{ position: 'absolute', top: 0, height: H, left: W - (g / 100) * W - 3, width: 6, background: C.amber, opacity: lineO, boxShadow: '0 0 20px rgba(255,170,70,0.9)' }} />
          </>
        );
      return { a: { filter: `brightness(${1 - 0.4 * e})` }, b: { clipPath: clip, transform: `scale(${1.1 - 0.1 * outC(p)})` }, overlay };
    }
    case 'light': {
      const x = lerp(1.35, -0.6, sineIO(p)) * W;
      const g = bump(p);
      const overlay = (
        <AbsoluteFill style={{ mixBlendMode: 'screen', overflow: 'hidden' }}>
          <AbsoluteFill style={{ background: `rgba(255,190,120,${0.28 * g})` }} />
          <div style={{ position: 'absolute', top: -H * 0.3, height: H * 1.6, width: W * 0.9, left: x - W * 0.45, transform: 'rotate(-22deg)', background: `linear-gradient(90deg, rgba(255,214,160,0), rgba(255,226,180,${0.95 * g}), rgba(255,214,160,0))` }} />
        </AbsoluteFill>
      );
      return { a: { filter: `brightness(${1 + 0.25 * g})` }, b: { opacity: smooth(0.4, 0.62, p), transform: `scale(${1.06 - 0.06 * outC(p)})` }, overlay };
    }
    case 'dark': {
      const k = p < 0.5 ? sineIO(p / 0.5) : 1 - sineIO((p - 0.5) / 0.5);
      return {
        a: { transform: `scale(${1 + 0.03 * p})` },
        b: { opacity: smooth(0.42, 0.58, p), transform: `scale(${1.05 - 0.05 * outC(p)})` },
        overlay: <AbsoluteFill style={{ background: `rgba(4,14,16,${0.86 * k})` }} />,
      };
    }
    case 'golden': {
      const g = bump(p);
      const overlay = (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 60% 40%, rgba(255,214,150,${0.95 * g}), rgba(255,170,70,${0.7 * g}) 45%, rgba(242,140,40,${0.35 * g}) 100%)`, mixBlendMode: 'screen' }} />
          <AbsoluteFill style={{ background: `rgba(255,176,90,${0.38 * Math.pow(g, 1.6)})` }} />
        </>
      );
      return { a: { transform: `scale(${1 + 0.05 * p})` }, b: { opacity: smooth(0.42, 0.6, p), transform: `scale(${1.08 - 0.08 * outC(p)})` }, overlay };
    }
    default:
      return { a: {}, b: { opacity: p } };
  }
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useAlexandria();
  let i = 0;
  while (i + 1 < N && B[i + 1] <= frame) i++;
  let pair: [number, number] | null = null;
  if (i + 1 < N && frame >= B[i + 1] - half(i)) pair = [i, i + 1];
  else if (i > 0 && frame < B[i] + half(i - 1)) pair = [i - 1, i];
  const endFade = smooth(END - 26, END - 1, frame);
  if (!ready) return <AbsoluteFill style={{ background: C.dark }} />;
  let body: React.ReactNode;
  if (!pair) {
    body = <ShotView idx={i} frame={frame} />;
  } else {
    const [ia, ib] = pair;
    const j = SHOTS[ia].join!;
    const p = clamp((frame - (B[ib] - j.len / 2)) / j.len);
    const st = joinState(j, p);
    const A = st.hideA ? null : (
      <AbsoluteFill key="a" style={st.a}>
        <ShotView idx={ia} frame={frame} />
      </AbsoluteFill>
    );
    const A2 = st.aTop && !st.hideA ? (
      <AbsoluteFill key="a2" style={st.aTop}>
        <ShotView idx={ia} frame={frame} />
      </AbsoluteFill>
    ) : null;
    const Bv = st.hideB ? null : (
      <AbsoluteFill key="b" style={st.b}>
        <ShotView idx={ib} frame={frame} />
      </AbsoluteFill>
    );
    body =
      st.bOnTop === false ? (
        <>
          {Bv}
          {A}
          {A2}
          {st.overlay}
        </>
      ) : (
        <>
          {A}
          {A2}
          {Bv}
          {st.overlay}
        </>
      );
  }
  return (
    <AbsoluteFill style={{ background: C.dark, direction: 'ltr' }}>
      {body}
      {endFade > 0 ? <AbsoluteFill style={{ background: `rgba(7,24,27,${endFade})` }} /> : null}
    </AbsoluteFill>
  );
};

export const duration = END;
export const LOCKUP = f(156.29);
// every join's first frame and length, for frames.mjs joins
export const JOINS = SHOTS.slice(0, -1).map((s, k) => ({ at: B[k + 1] - s.join!.len / 2, len: s.join!.len }));
