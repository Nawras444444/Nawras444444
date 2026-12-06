// Next-Gen Editing: a 12 s, 9:16, 60 fps UI + VFX showcase over a designed studio.
// One timeline T (60 fps frames), one shared light value `day` (0 moody blue night -> 1 warm daylight) that every
// layer reads, one component per section. Sections hand over their subject: the clicked result becomes the layer
// stack, a glitch snaps the stack into the audio stems, a carried push brings the list, the radar's focal dot grows
// into the toggle's knob, and the toggle's light brings the dock.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { approach, at, chain, clamp, Cues, db, ease, fonts, Icon, mix, mixColor, Music, settle, typingTimes } from '../../kit';
import { sfx } from '../../sfx';

export const FPS = 60;
const W = 1080;

const T = {
  bar: -14, // search bar already arriving at frame 0
  type: 10,
  drop: 66,
  cursorIn: 52,
  click: 112,
  expand: 118,
  split: 146,
  glass: 172,
  glitch: 234,
  stems: 244,
  push: 350,
  list: 362,
  hi: [404, 430, 456, 482, 508],
  morph: 530,
  on: 592,
  dock: 618,
  sweep: 640,
  end: 720,
} as const;

export const JOINS: ({ at: number; len: number } | number)[] = [
  { at: T.click, len: 34 },
  { at: T.glitch, len: 22 },
  { at: T.push, len: 24 },
  { at: T.morph, len: 40 },
];

// ---------- world tokens ----------
const NIGHT = { wall: '#0A1530', floor: '#060D1E', ink: '#FFFFFF', accent: '#4C8DFF', soft: '#1E3A72' };
const DAY = { wall: '#F6ECDF', floor: '#E9D6BF', ink: '#2A1D12', accent: '#FF8A3D', soft: '#FFF4E4' };
const INTER = fonts.inter;
const dayAt = (f: number) => settle(f, T.on, 12);
const accentAt = (f: number) => mixColor(NIGHT.accent, DAY.accent, dayAt(f));

const glass = (alpha = 0.1): React.CSSProperties => ({
  background: `linear-gradient(160deg, rgba(255,255,255,${alpha + 0.06}), rgba(255,255,255,${alpha * 0.4}))`,
  border: '1.5px solid rgba(255,255,255,0.18)',
  boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.28), 0 30px 80px rgba(2,6,20,0.45), 0 8px 20px rgba(2,6,20,0.3)',
  backdropFilter: 'blur(28px) saturate(1.5)',
  WebkitBackdropFilter: 'blur(28px) saturate(1.5)',
});

// a smooth pseudo-noise for meters and idles
const wob = (f: number, seed: number) =>
  0.5 + 0.28 * Math.sin(f * 0.21 + seed * 1.7) + 0.16 * Math.sin(f * 0.47 + seed * 4.1) + 0.06 * Math.sin(f * 1.13 + seed * 9.3);

// ---------- studio ground (designed in code; reads `day`) ----------
const Studio: React.FC = () => {
  const f = useCurrentFrame();
  const d = dayAt(f);
  const dx = Math.sin(f / 160) * 10; // far plane drifts slower than the UI
  const wall = mixColor(NIGHT.wall, DAY.wall, d);
  const floor = mixColor(NIGHT.floor, DAY.floor, d);
  const box = mixColor('#1C3566', '#FFF8EE', d);
  const ring = mixColor('#2B4C8A', '#FFF1D6', d);
  return (
    <AbsoluteFill style={{ background: wall, overflow: 'hidden' }}>
      {/* cyclorama sweep into the floor */}
      <div style={{ position: 'absolute', left: -100, right: -100, top: 1380, bottom: -100, background: `linear-gradient(180deg, ${wall} 0%, ${floor} 38%, ${floor} 100%)` }} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${dx}px)`, filter: 'blur(14px)' }}>
        {/* key light pool on the wall */}
        <div style={{ position: 'absolute', left: -420, top: 60, width: 1300, height: 1300, borderRadius: '50%', background: `radial-gradient(closest-side, ${mixColor('#1B3B7A', '#FFE2B8', d)} 0%, transparent 100%)`, opacity: mix(d, 0.55, 0.9) }} />
        {/* softbox and stand, back left */}
        <div style={{ position: 'absolute', left: 40, top: 330, width: 190, height: 560, borderRadius: 26, background: box, opacity: mix(d, 0.55, 0.95), boxShadow: `0 0 120px 30px ${mixColor('#1E4DA8', '#FFD9A3', d)}` }} />
        <div style={{ position: 'absolute', left: 131, top: 890, width: 8, height: 560, background: mixColor('#0E1C3A', '#C9B49A', d) }} />
        {/* ring light and stand, back right */}
        <div style={{ position: 'absolute', left: 760, top: 170, width: 330, height: 330, borderRadius: '50%', border: `26px solid ${ring}`, boxShadow: `0 0 ${mix(d, 60, 140)}px ${mix(d, 10, 40)}px ${mixColor('#2E62D9', '#FFD39A', d)}, inset 0 0 60px ${mixColor('#2E62D9', '#FFD39A', d)}`, opacity: mix(d, 0.6, 1) }} />
        <div style={{ position: 'absolute', left: 921, top: 500, width: 8, height: 950, background: mixColor('#0E1C3A', '#C9B49A', d) }} />
      </div>
      {/* daylight shafts from a high window, only once the lights are on */}
      <div style={{ position: 'absolute', inset: 0, opacity: d * 0.55, mixBlendMode: 'soft-light' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 300 + i * 260, top: -400, width: 150 - i * 20, height: 2800, background: 'linear-gradient(180deg, rgba(255,240,210,0.95), rgba(255,240,210,0))', transform: `rotate(28deg) translateX(${Math.sin(f / 90 + i) * 12}px)`, filter: 'blur(22px)' }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- the pointer ----------
type Key = readonly [number, number];
const Pointer: React.FC<{ xs: Key[]; ys: Key[]; clicks: number[]; from: number; dark?: boolean }> = ({ xs, ys, clicks, from, dark }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const x = chain(f, xs);
  const y = chain(f, ys);
  const vx = chain(f + 1, xs) - x;
  let press = 0;
  for (const c of clicks) press = Math.max(press, f >= c - 4 && f < c + 10 ? Math.sin(clamp((f - c + 4) / 14) * Math.PI) : 0);
  const appear = approach(f, from, 5);
  const fill = dark ? '#1A1209' : '#FFFFFF';
  const line = dark ? '#FFFFFF' : '#0B1020';
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${x}px, ${y}px) rotate(${clamp(vx * 0.4, -8, 8)}deg) scale(${(1 - 0.14 * press) * mix(appear, 0.6, 1)})`, transformOrigin: '0 0', opacity: appear, zIndex: 50 }}>
      <svg width={58} height={70} viewBox="0 0 20 24" style={{ overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))' }}>
        <path d="M2 1.5 L2 19.5 L6.6 15.4 L9.6 22.3 L12.9 20.9 L9.9 14.1 L16.3 14.1 Z" fill={fill} stroke={line} strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- 0:00-0:02 search bar + cursor click ----------
const QUERY = 'Next-Gen Editing';
const KEYS = typingTimes(QUERY, T.type, FPS, 15);
const BAR = { x: 90, y: 270, w: 900, h: 124 };
const ROW0 = { x: 110, y: 430, w: 860, h: 132 };
const ROWS = [
  { t: 'Next-Gen Editing', s: 'Layers · depth · audio stems', icon: 'Layers' },
  { t: 'Next-gen editing workflow', s: 'Guide · 6 min', icon: 'BookOpen' },
  { t: 'Next-gen editing presets', s: 'Pack · 24 looks', icon: 'SlidersHorizontal' },
  { t: 'Next-gen editing for creators', s: 'Course · 12 lessons', icon: 'GraduationCap' },
];

const Search: React.FC = () => {
  const f = useCurrentFrame();
  if (f > T.split + 10) return null;
  const inP = approach(f, T.bar, 7);
  const out = at(f, T.expand, 22, ease.in);
  const n = KEYS.filter((k) => f >= k).length;
  const typed = QUERY.slice(0, n);
  const typingDone = n >= QUERY.length;
  const caretOn = !typingDone || Math.floor(f / 18) % 2 === 0;
  const drop = settle(f, T.drop, 7);
  const accent = NIGHT.accent;
  return (
    <AbsoluteFill style={{ fontFamily: INTER }}>
      {/* the bar */}
      <div style={{ position: 'absolute', left: BAR.x, top: BAR.y, width: BAR.w, height: BAR.h, borderRadius: 62, ...glass(0.1), display: 'flex', alignItems: 'center', padding: '0 44px', gap: 26, transform: `translateY(${mix(inP, -90, 0) - out * 260}px) scale(${mix(inP, 0.9, 1)})`, opacity: inP * (1 - out), filter: `blur(${mix(inP, 12, 0) + out * 14}px)` }}>
        <Icon name="Search" size={46} color="rgba(255,255,255,0.85)" stroke={2.2} />
        <div style={{ fontSize: 46, fontWeight: 480, color: '#fff', letterSpacing: '-0.015em', whiteSpace: 'pre', display: 'flex', alignItems: 'center' }}>
          {n === 0 ? <span style={{ color: 'rgba(255,255,255,0.4)' }}>Search tools</span> : typed}
          <span style={{ display: 'inline-block', width: 4, height: 52, marginLeft: 4, borderRadius: 2, background: accent, opacity: caretOn ? 1 : 0 }} />
        </div>
        <div style={{ marginLeft: 'auto', fontSize: 30, fontWeight: 500, color: 'rgba(255,255,255,0.55)', border: '1.5px solid rgba(255,255,255,0.22)', borderRadius: 14, padding: '6px 14px' }}>⌘K</div>
      </div>
      {/* the result list */}
      <div style={{ position: 'absolute', left: BAR.x, top: 410, width: BAR.w, height: 4 * 140 + 40, borderRadius: 44, ...glass(0.07), transformOrigin: '50% 0%', transform: `translateY(${mix(drop, -30, 0) + out * 120}px) scaleY(${mix(drop, 0.6, 1)})`, opacity: drop * (1 - out), filter: `blur(${out * 10}px)` }} />
      {ROWS.map((r, i) => {
        const p = settle(f, T.drop + 4 + i * 4, 6);
        const top = i === 0;
        if (top && f >= T.expand) return null; // the top row becomes the expanding card
        const hover = top ? approach(f, T.click - 16, 4) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: ROW0.x, top: ROW0.y + i * 140, width: ROW0.w, height: ROW0.h, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 28, padding: '0 30px', background: `rgba(255,255,255,${0.04 + hover * 0.1})`, border: `1.5px solid rgba(255,255,255,${top ? 0.06 + hover * 0.2 : 0})`, transform: `translateY(${mix(p, -24, 0) + out * (90 + i * 50)}px)`, opacity: p * (1 - out), overflow: 'hidden' }}>
            <div style={{ width: 76, height: 76, borderRadius: 22, background: top ? accent : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={r.icon} size={40} color="#fff" stroke={2} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 38, fontWeight: top ? 560 : 470, color: top ? '#fff' : 'rgba(255,255,255,0.78)', letterSpacing: '-0.01em' }}>{r.t}</div>
              <div style={{ fontSize: 28, fontWeight: 450, color: 'rgba(255,255,255,0.5)' }}>{r.s}</div>
            </div>
            {top && <div style={{ marginLeft: 'auto' }}><Icon name="ArrowUpRight" size={40} color="rgba(255,255,255,0.8)" /></div>}
            {top && <Ripple at={T.click} x={560} y={70} />}
          </div>
        );
      })}
      {/* the wave that rolls out past the row */}
      <Ring at={T.click} x={ROW0.x + 560} y={ROW0.y + 70} r={420} color={accent} />
    </AbsoluteFill>
  );
};

const Ripple: React.FC<{ at: number; x: number; y: number }> = ({ at: a, x, y }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = approach(f, a, 6);
  return <div style={{ position: 'absolute', left: x, top: y, width: 1400, height: 1400, marginLeft: -700, marginTop: -700, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(120,170,255,0.55), rgba(120,170,255,0.18) 70%, transparent)', transform: `scale(${mix(p, 0.02, 1)})`, opacity: 1 - p * 0.6 }} />;
};

const Ring: React.FC<{ at: number; x: number; y: number; r: number; color: string; dur?: number; width?: number }> = ({ at: a, x, y, r, color, dur = 36, width = 4 }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + dur) return null;
  const p = at(f, a, dur, ease.expoOut);
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${width}px solid ${color}`, transform: `scale(${mix(p, 0.1, 1)})`, opacity: (1 - p) * 0.9 }} />;
};

// ---------- 0:02-0:04 layer stack + glass card ----------
const CARD = { x: 160, y: 380, w: 760, h: 900 };
const LAYERS = [
  { name: 'Background', z: 0 },
  { name: 'Subject', z: 1 },
  { name: 'Title', z: 2 },
  { name: 'Overlay', z: 3 },
];

const LayerArt: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const r = 40;
  if (i === 0)
    return (
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', background: 'linear-gradient(170deg, #17305F 0%, #0B1838 70%)' }}>
        <div style={{ position: 'absolute', left: -120, top: 80, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(90,150,255,0.55), transparent)' }} />
        <div style={{ position: 'absolute', right: 60, top: 90, width: 210, height: 210, borderRadius: '50%', border: '16px solid rgba(160,200,255,0.5)', boxShadow: '0 0 60px rgba(90,150,255,0.6)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: 'linear-gradient(180deg, transparent, rgba(4,10,26,0.8))' }} />
      </div>
    );
  if (i === 1)
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        {/* a creator silhouette with a cool rim light */}
        <div style={{ position: 'absolute', left: 270, top: 250, width: 220, height: 250, borderRadius: '48% 48% 46% 46%', background: 'linear-gradient(160deg, #3D5E9E, #15264C)', boxShadow: '-6px -4px 0 rgba(150,195,255,0.7)' }} />
        <div style={{ position: 'absolute', left: 140, top: 520, width: 480, height: 380, borderRadius: '240px 240px 40px 40px', background: 'linear-gradient(160deg, #36578F, #101F40)', boxShadow: '-8px -6px 0 rgba(150,195,255,0.6)' }} />
      </div>
    );
  if (i === 2)
    return (
      <div style={{ position: 'absolute', left: 60, top: 600, fontFamily: INTER, fontWeight: 560, fontSize: 104, lineHeight: 1, letterSpacing: '-0.035em', color: '#fff', textShadow: '0 10px 40px rgba(0,0,0,0.4)' }}>
        Next-Gen<br />Editing
      </div>
    );
  return (
    <div style={{ position: 'absolute', inset: 0, fontFamily: INTER }}>
      <div style={{ position: 'absolute', left: 44, top: 44, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderRadius: 999, background: 'rgba(255,60,60,0.9)', color: '#fff', fontSize: 28, fontWeight: 560 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: 0.6 + 0.4 * Math.sin(f / 6) }} />Live
      </div>
      <div style={{ position: 'absolute', left: 44, right: 44, bottom: 52, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.25)' }}>
        <div style={{ width: `${30 + ((f * 0.25) % 50)}%`, height: '100%', borderRadius: 5, background: NIGHT.accent }} />
      </div>
      {[[34, 34, 0], [686, 34, 90], [686, 826, 180], [34, 826, 270]].map(([x, y, rot], k) => (
        <div key={k} style={{ position: 'absolute', left: x, top: y, width: 40, height: 40, borderTop: '4px solid rgba(255,255,255,0.7)', borderLeft: '4px solid rgba(255,255,255,0.7)', transform: `rotate(${rot}deg)` }} />
      ))}
    </div>
  );
};

const Stack: React.FC<{ glitchOffset?: number }> = () => {
  const f = useCurrentFrame();
  if (f < T.expand || f >= T.stems) return null;
  // the clicked row's box grows into the card
  const g = settle(f, T.expand, 9);
  const L = (a: number, b: number) => mix(g, a, b);
  const x = L(ROW0.x, CARD.x);
  const y = L(ROW0.y, CARD.y);
  const w = L(ROW0.w, CARD.w);
  const h = L(ROW0.h, CARD.h);
  const s = settle(f, T.split, 14); // separation along z
  const idle = Math.sin((f - T.split) / 40) * s;
  const rowFade = 1 - at(f, T.expand, 10);
  return (
    <AbsoluteFill style={{ perspective: 2400, perspectiveOrigin: '50% 40%' }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transformStyle: 'preserve-3d', transform: `translateY(${s * 150}px) rotateX(${s * 56 + idle * 2}deg) rotateZ(${-s * 38 + idle * 3}deg) scale(${mix(s, 1, 0.7)})` }}>
        {LAYERS.map((l, i) => {
          const lift = s * l.z * 150;
          const born = i === 0 ? at(f, T.expand, 12, ease.soft) : at(f, T.expand + 6 + i * 3, 14);
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateZ(${lift}px)`, borderRadius: 40, opacity: born, outline: s > 0.02 && i > 0 ? `3px solid rgba(110,165,255,${0.65 * s})` : 'none', outlineOffset: -3, background: s > 0.02 && i > 0 ? `rgba(76,141,255,${0.07 * s})` : 'transparent', boxShadow: i === 0 ? '0 40px 120px rgba(0,0,0,0.5)' : 'none' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: CARD.w, height: CARD.h, transform: `scale(${w / CARD.w}, ${h / CARD.h})`, transformOrigin: '0 0' }}>
                <LayerArt i={i} f={f} />
              </div>
            </div>
          );
        })}
        {/* the row's own content, fading as the card grows out of it */}
        {rowFade > 0 && (
          <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: 'rgba(255,255,255,0.14)', border: '1.5px solid rgba(255,255,255,0.26)', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 28, fontFamily: INTER, opacity: rowFade, transform: 'translateZ(1px)' }}>
            <div style={{ width: 76, height: 76, borderRadius: 22, background: NIGHT.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="Layers" size={40} color="#fff" /></div>
            <div style={{ fontSize: 38, fontWeight: 560, color: '#fff' }}>Next-Gen Editing</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const GlassInfo: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.glass - 2 || f >= T.stems) return null;
  const p = approach(f, T.glass, 7);
  return (
    <div style={{ position: 'absolute', left: 300, top: 1140, width: 700, height: 380, borderRadius: 44, ...glass(0.12), padding: '36px 42px', fontFamily: INTER, color: '#fff', transform: `translateX(${mix(p, 760, 0)}px) rotateZ(${mix(p, 6, 0)}deg)`, filter: `blur(${mix(p, 10, 0)}px)` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 44, fontWeight: 560, letterSpacing: '-0.015em' }}>Scene depth</div>
        <div style={{ fontSize: 30, fontWeight: 500, color: 'rgba(255,255,255,0.6)' }}>4 layers</div>
      </div>
      <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[...LAYERS].reverse().map((l, k) => {
          const q = approach(f, T.glass + 6 + k * 4, 5);
          return (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, fontWeight: 480, opacity: q, transform: `translateX(${mix(q, 40, 0)}px)` }}>
              <div style={{ width: 16, height: 16, borderRadius: 5, background: NIGHT.accent, opacity: 0.4 + l.z * 0.2 }} />
              <div style={{ flex: 1 }}>{l.name}</div>
              <div style={{ fontVariantNumeric: 'tabular-nums', color: 'rgba(255,255,255,0.6)' }}>z {l.z * 150}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- 0:04 glitch snap ----------
// RGB split via an SVG filter on the whole stage, plus horizontal slice displacement drawn as clipped copies.
const GLITCH_LEN = 22;
const glitchAmt = (f: number) => {
  const t = f - T.glitch;
  if (t < 0 || t > GLITCH_LEN) return 0;
  // spikes hard into the cut (T.stems), falls off fast after
  const k = t < 10 ? Math.pow(t / 10, 1.5) : Math.pow(1 - (t - 10) / (GLITCH_LEN - 10), 2.2);
  return k;
};

const GlitchDefs: React.FC = () => {
  const f = useCurrentFrame();
  const a = glitchAmt(f);
  const j = Math.sin(f * 2.7) * 0.5 + 0.5;
  const dx = a * (18 + 22 * j);
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }}>
      <filter id="rgbsplit" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={dx} dy={-a * 4} result="r2" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feOffset in="b" dx={-dx} dy={a * 4} result="b2" />
        <feBlend in="r2" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b2" mode="screen" />
      </filter>
    </svg>
  );
};

const Glitch: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const a = glitchAmt(f);
  if (a <= 0.001) return <AbsoluteFill>{children}</AbsoluteFill>;
  const bands = 7;
  return (
    <AbsoluteFill style={{ filter: 'url(#rgbsplit)' }}>
      {Array.from({ length: bands }).map((_, i) => {
        const y0 = (i / bands) * 1920;
        const y1 = ((i + 1) / bands) * 1920;
        const seed = Math.sin(i * 12.9898 + Math.floor(f / 2) * 78.233) * 43758.5453;
        const r = seed - Math.floor(seed);
        const shift = (r - 0.5) * 2 * a * 120 * (r > 0.35 ? 1 : 0.15);
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${y0}px 0 ${1920 - y1}px 0)`, transform: `translateX(${shift}px)` }}>
            {children}
          </AbsoluteFill>
        );
      })}
      {/* thin scan slivers of light */}
      {[0.22, 0.51, 0.78].map((p, i) => (
        <div key={`s${i}`} style={{ position: 'absolute', left: 0, right: 0, top: p * 1920 + Math.sin(f * 3 + i) * 60, height: 6 + 10 * a, background: `rgba(160,200,255,${0.5 * a})`, mixBlendMode: 'screen' }} />
      ))}
    </AbsoluteFill>
  );
};

// ---------- 0:04-0:06 audio stems ----------
const STEMS = [
  { name: 'Voice', sub: 'Dialogue · −12 dB', icon: 'Mic', seed: 1, gain: 0.95 },
  { name: 'Music', sub: 'Score · −18 dB', icon: 'Music', seed: 4, gain: 0.75 },
  { name: 'SFX', sub: 'Effects · −15 dB', icon: 'AudioLines', seed: 8, gain: 0.85 },
];

const Stems: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.stems - 6 || f > T.push + 28) return null;
  const out = Math.pow(at(f, T.push, 24, (t) => t), 2.2); // accelerating push up
  return (
    <AbsoluteFill style={{ transform: `translateY(${-out * 1500}px)`, filter: `blur(${out * 10}px)`, perspective: 2000 }}>
      {STEMS.map((s, i) => {
        const p = settle(f, T.stems - 6 + i * 4, 6);
        const y = 520 + i * 300;
        const float = Math.sin((f + i * 30) / 34) * 8;
        const live = clamp((f - T.stems - 8 - i * 5) / 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 90 + (i === 1 ? 40 : 0), top: y, width: 860, height: 250, borderRadius: 44, ...glass(0.1), transform: `translateY(${mix(p, 80, 0) + float}px) rotateX(${mix(p, -24, 0)}deg) scale(${mix(p, 0.86, 1)})`, opacity: clamp(p * 2.5), fontFamily: INTER, color: '#fff', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 30 }}>
            <div style={{ width: 120, height: 120, borderRadius: 34, background: `linear-gradient(160deg, #6AA2FF, ${NIGHT.accent} 60%, #2F68D8)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(40,100,230,0.5), inset 0 2px 0 rgba(255,255,255,0.4)' }}>
              <Icon name={s.icon} size={58} color="#fff" stroke={2} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 250 }}>
              <div style={{ fontSize: 56, fontWeight: 560, letterSpacing: '-0.02em' }}>{s.name}</div>
              <div style={{ fontSize: 28, fontWeight: 460, color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap' }}>{s.sub}</div>
            </div>
            {/* live equalizer */}
            <div style={{ marginLeft: 'auto', height: 150, display: 'flex', alignItems: 'center', gap: 9 }}>
              {Array.from({ length: 14 }).map((_, b) => {
                const v = clamp(wob(f + b * 3.1, s.seed + b * 0.37) * s.gain * (0.55 + 0.45 * Math.sin((b / 13) * Math.PI)));
                const hgt = 14 + 136 * v * live;
                const hot = v > 0.72;
                return <div key={b} style={{ width: 16, height: hgt, borderRadius: 8, background: hot ? '#FFFFFF' : `rgba(120,170,255,${0.55 + 0.45 * v})`, boxShadow: hot ? '0 0 16px rgba(160,200,255,0.9)' : 'none' }} />;
              })}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- 0:06-0:09 kinetic list + radar ping ----------
const ITEMS = ['Auto cut', 'Color match', 'Clean voice', 'Track motion', 'Export'];
const FOCAL = { x: 820, y: 930 };

const List: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.push || f > T.morph + 30) return null;
  const carry = 1 - approach(f, T.push + 8, 7); // arrives at the push's speed from below
  const leave = Math.pow(at(f, T.morph, 22, (t) => t), 2);
  let active = -1;
  T.hi.forEach((h, i) => { if (f >= h) active = i; });
  return (
    <AbsoluteFill style={{ transform: `translateY(${carry * 1100}px)`, fontFamily: INTER }}>
      {ITEMS.map((it, i) => {
        const p = settle(f, T.list + i * 7, 7);
        const isOn = i === active;
        const onP = isOn ? approach(f, T.hi[i], 4) : 0;
        const wasOn = active > i ? 1 - approach(f, T.hi[i + 1] ?? 9999, 4) : 0;
        const lit = Math.max(onP, wasOn);
        const dim = active < 0 ? 0.62 : mix(lit, 0.3, 1);
        return (
          <div key={i} style={{ position: 'absolute', left: 90, top: 640 + i * 140, height: 110, display: 'flex', alignItems: 'center', gap: 26, clipPath: 'inset(0 -600px 0 -600px)', transform: `translateX(${-leave * (700 + i * 80)}px)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 26, transform: `translateY(${mix(p, 110, 0)}px) translateX(${lit * 18}px)`, opacity: dim }}>
              <div style={{ width: 6, height: 70, borderRadius: 3, background: NIGHT.accent, transform: `scaleY(${lit})`, boxShadow: `0 0 18px ${NIGHT.accent}` }} />
              <div style={{ fontFamily: fonts.mono, fontSize: 36, fontWeight: 500, color: lit > 0.5 ? NIGHT.accent : '#fff', fontVariantNumeric: 'tabular-nums' }}>{`0${i + 1}`}</div>
              <div style={{ fontSize: 66, fontWeight: mix(lit, 470, 560), color: '#fff', letterSpacing: '-0.025em', whiteSpace: 'nowrap', textShadow: lit > 0.5 ? '0 0 30px rgba(255,255,255,0.35)' : 'none' }}>{it}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Radar: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.push || f >= KNOB_AT) return null;
  const carry = 1 - approach(f, T.push + 8, 7);
  const appear = settle(f, T.list, 9);
  const fade = 1 - at(f, T.morph, 16);
  // pings: a steady pulse plus one on every highlight
  const pings = [T.list + 4, T.list + 24, ...T.hi, T.hi[4] + 16];
  // the focal dot travels to the frame centre and becomes the toggle's knob
  const m = settle(f, T.morph, 9);
  const cx = mix(m, FOCAL.x, KNOB_OFF.x);
  const cy = mix(m, FOCAL.y, KNOB_OFF.y) + carry * 1100;
  const r = mix(m, 18, KNOB_R);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${carry * 1100}px)`, opacity: appear * fade }}>
        {[90, 170, 250].map((rr, k) => (
          <div key={k} style={{ position: 'absolute', left: FOCAL.x - rr, top: FOCAL.y - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', border: '2px solid rgba(120,170,255,0.18)' }} />
        ))}
        <div style={{ position: 'absolute', left: FOCAL.x - 250, top: FOCAL.y - 1, width: 500, height: 2, background: 'rgba(120,170,255,0.14)' }} />
        <div style={{ position: 'absolute', left: FOCAL.x - 1, top: FOCAL.y - 250, width: 2, height: 500, background: 'rgba(120,170,255,0.14)' }} />
        {/* rotating sweep */}
        <div style={{ position: 'absolute', left: FOCAL.x - 250, top: FOCAL.y - 250, width: 500, height: 500, borderRadius: '50%', background: `conic-gradient(from ${f * 3}deg, rgba(76,141,255,0.32), rgba(76,141,255,0) 70deg, transparent 360deg)` }} />
        {pings.map((pf, k) => (
          <Ring key={k} at={pf} x={FOCAL.x} y={FOCAL.y} r={250} color={NIGHT.accent} dur={70} width={T.hi.includes(pf as never) ? 5 : 3} />
        ))}
      </div>
      {/* the focal dot (lives on through the morph) */}
      <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', background: m > 0.5 ? `linear-gradient(180deg, #FFFFFF, ${mixColor('#BFD6FF', '#E9EDF5', m)})` : mixColor(NIGHT.accent, '#FFFFFF', m), boxShadow: `0 0 ${mix(m, 40, 20)}px ${NIGHT.accent}, 0 ${m * 14}px ${m * 30}px rgba(0,0,0,${m * 0.35})`, opacity: appear, transform: `scale(${1 + 0.18 * Math.max(0, Math.sin((f - T.list) / 7.5)) * (1 - m)})` }} />
    </AbsoluteFill>
  );
};

// ---------- 0:09-0:12 toggle switch + dock bounce ----------
const TRACK = { w: 400, h: 200, x: 540, y: 900 };
const KNOB_R = 78;
const KNOB_AT = T.morph + 44; // the radar's dot hands over to the knob here
const KNOB_OFF = { x: TRACK.x - TRACK.w / 2 + TRACK.h / 2, y: TRACK.y };

const Toggle: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.morph + 6) return null;
  const grow = settle(f, T.morph + 14, 10);
  const label = settle(f, T.morph + 26, 9);
  const on = settle(f, T.on, 7); // knob travel
  const d = dayAt(f);
  const up = settle(f, T.dock - 6, 12); // the toggle lifts to make room for the dock
  const w = mix(grow, KNOB_R * 2 + 44, TRACK.w);
  const wind = Math.sin(clamp((f - (T.on - 22)) / 22) * Math.PI * 0.5) * (f < T.on ? 1 : Math.max(0, 1 - (f - T.on) / 6)); // anticipation: the knob leans back before it goes
  const knobX = mix(on, KNOB_OFF.x, TRACK.x + TRACK.w / 2 - TRACK.h / 2) - wind * 10;
  const ink = mixColor('#FFFFFF', DAY.ink, d);
  const track = mixColor('#1A2A4C', DAY.accent, on);
  const squash = 1 + 0.16 * Math.sin(clamp((f - T.on) / 18) * Math.PI); // knob stretches while travelling
  return (
    <AbsoluteFill style={{ fontFamily: INTER, transform: `translateY(${-up * 40}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: TRACK.y - 300, display: 'flex', justifyContent: 'center', gap: 22, fontSize: 72, fontWeight: 540, letterSpacing: '-0.025em', color: ink, opacity: label, transform: `translateY(${mix(label, 40, 0)}px)` }}>
        <span>Studio light</span>
        <span style={{ position: 'relative', width: 110, height: 90, overflow: 'hidden', display: 'inline-block' }}>
          <span style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${-on * 90}px)`, opacity: 1 - on * 0.4, color: 'rgba(255,255,255,0.55)' }}>off</span>
          <span style={{ position: 'absolute', left: 0, top: 90, transform: `translateY(${-on * 90}px)`, color: accentAt(f) }}>on</span>
        </span>
      </div>
      <div style={{ position: 'absolute', left: TRACK.x - w / 2, top: TRACK.y - TRACK.h / 2, width: w, height: TRACK.h, borderRadius: TRACK.h / 2, background: track, border: `2px solid rgba(255,255,255,${mix(d, 0.22, 0.5)})`, boxShadow: `inset 0 6px 18px rgba(0,0,0,${mix(on, 0.35, 0.12)}), 0 0 ${on * 90}px ${mixColor('#4C8DFF', '#FF9D57', d)}`, opacity: grow, backdropFilter: 'blur(20px)' }} />
      <div style={{ position: 'absolute', left: knobX - KNOB_R, top: TRACK.y - KNOB_R, width: KNOB_R * 2, height: KNOB_R * 2, borderRadius: KNOB_R, background: 'linear-gradient(180deg, #FFFFFF, #E9EDF5)', boxShadow: '0 14px 30px rgba(0,0,0,0.35), inset 0 -3px 6px rgba(0,0,0,0.08)', transform: `scaleX(${squash})`, display: f >= KNOB_AT ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ opacity: on }}><Icon name="Sun" size={64} color={DAY.accent} stroke={2.2} /></div>
        <div style={{ position: 'absolute', opacity: (1 - on) * at(f, KNOB_AT, 14) }}><Icon name="Moon" size={56} color="#3B5A94" stroke={2.2} /></div>
      </div>
      <Ring at={T.on + 4} x={TRACK.x + TRACK.w / 2 - TRACK.h / 2} y={TRACK.y} r={260} color={DAY.accent} dur={44} width={5} />
    </AbsoluteFill>
  );
};

const DOCK = { y: 1380, size: 120, gap: 30 };
const APPS = ['Scissors', 'Palette', 'AudioLines', 'Type', 'Sparkles', 'Share2'];
const dockX = (i: number) => W / 2 + (i - (APPS.length - 1) / 2) * (DOCK.size + DOCK.gap);
const SWEEP_X: Key[] = [[T.sweep - 26, 1150], [T.sweep, dockX(0) - 60], [T.sweep + 62, dockX(5) + 20], [T.end, dockX(5) + 10]];
const SWEEP_Y: Key[] = [[T.sweep - 26, 1640], [T.sweep, DOCK.y + 20], [T.sweep + 62, DOCK.y + 14], [T.end, DOCK.y + 10]];

const Dock: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.dock - 4) return null;
  const d = dayAt(f);
  const rise = settle(f, T.dock, 10);
  const cursorX = chain(f, SWEEP_X);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: W / 2 - 480, top: DOCK.y - 95, width: 960, height: 190, borderRadius: 60, background: `rgba(255,255,255,${mix(d, 0.1, 0.55)})`, border: '1.5px solid rgba(255,255,255,0.6)', boxShadow: '0 30px 70px rgba(80,45,10,0.18), inset 0 2px 0 rgba(255,255,255,0.8)', backdropFilter: 'blur(26px) saturate(1.4)', transform: `translateY(${mix(rise, 320, 0)}px)` }} />
      {APPS.map((name, i) => {
        const x = dockX(i);
        const p = settle(f, T.dock + 4 + i * 3, 7);
        // the cursor passing an icon kicks an elastic hop
        const passAt = (() => {
          for (let k = T.sweep - 26; k <= T.end; k++) if (chain(k, SWEEP_X) >= x - 20) return k;
          return 99999;
        })();
        const t = f - passAt;
        const hop = t < 0 ? 0 : Math.exp(-t / 16) * Math.sin(t / 4.2) * 70;
        const near = Math.exp(-Math.pow((cursorX - x) / 150, 2)) * (f > T.sweep - 10 ? 1 : 0);
        const scale = 1 + 0.22 * near;
        const hot = clamp((near - 0.35) / 0.4);
        return (
          <div key={i} style={{ position: 'absolute', left: x - DOCK.size / 2, top: DOCK.y - DOCK.size / 2, width: DOCK.size, height: DOCK.size, transformOrigin: '50% 100%', transform: `translateY(${mix(p, 300, 0) - hop}px) scale(${scale})` }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 34, position: 'relative', overflow: 'hidden', background: 'linear-gradient(160deg, #FFFFFF, #F3E9DC)', boxShadow: `0 ${10 + hop * 0.2}px ${24 + hop * 0.3}px rgba(90,50,10,${0.22 - hop * 0.001}), inset 0 2px 0 rgba(255,255,255,0.9)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, #FFB06E, ${DAY.accent})`, opacity: hot }} />
              <div style={{ position: 'relative' }}><Icon name={name} size={58} color={mixColor(DAY.accent, '#FFFFFF', hot)} stroke={2.1} /></div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- the film ----------
const CLICK_X: Key[] = [[T.cursorIn, 1060], [T.click - 6, ROW0.x + 560], [T.click + 2, ROW0.x + 562], [T.expand + 40, 1250]];
const CLICK_Y: Key[] = [[T.cursorIn, 1480], [T.click - 6, ROW0.y + 70], [T.click + 2, ROW0.y + 72], [T.expand + 40, 1500]];

const Life: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  // a slow living push on the whole UI plane (the studio moves on its own, slower)
  const s = 1 + 0.012 * Math.sin(f / 120);
  return <AbsoluteFill style={{ transform: `scale(${s}) translateY(${Math.sin(f / 90) * 4}px)` }}>{children}</AbsoluteFill>;
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Studio />
      <GlitchDefs />
      <Life>
        <Search />
        <Glitch>
          <Stack />
          <GlassInfo />
          <Stems />
        </Glitch>
        <List />
        <Toggle />
        <Radar />
        <Dock />
      </Life>
      {f < T.expand + 40 && <Pointer xs={CLICK_X} ys={CLICK_Y} clicks={[T.click]} from={T.cursorIn} />}
      {f >= T.sweep - 26 && <Pointer xs={SWEEP_X} ys={SWEEP_Y} clicks={[]} from={T.sweep - 26} dark />}
      <Music src="music/showcase-bed.mp3" startFrom={20.63} volume={0.8} fadeOut={40} />
      <Cues cues={CUES} />
    </AbsoluteFill>
  );
};

// sound on the picture's frames: keys on some keystrokes, the click, the glitch, the switch, the dock hops
const passFrame = (x: number) => {
  for (let k = T.sweep - 26; k <= T.end; k++) if (chain(k, SWEEP_X) >= x - 20) return k;
  return T.end;
};
const CUES = [
  ...KEYS.filter((_, i) => i % 2 === 0).map((k) => ({ at: k, ...sfx['mixkit-1125'], volume: db(-22) })),
  { at: T.click, ...sfx['mixkit-3124'], volume: db(-12) },
  { at: T.glitch + 6, ...sfx['kenney-interface-click_005'], volume: db(-14) },
  { at: T.stems, ...sfx['kenney-interface-click_005'], volume: db(-12) },
  ...T.hi.map((h) => ({ at: h, ...sfx['kenney-interface-click_001'], volume: db(-20) })),
  { at: T.on, ...sfx['kenney-interface-switch_001'], volume: db(-8) },
  ...APPS.map((_, i) => ({ at: passFrame(dockX(i)), ...sfx['kenney-interface-click_001'], volume: db(-22) })),
];

export const duration = T.end;
