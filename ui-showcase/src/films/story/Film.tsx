// تحوّل الصورة الواحدة: 60 s, 9:16, 30 fps, no voiceover. The user's 15 photographs carry the story; the 15 effects
// (from the blueprint) play over them in order. One timeline B (scene boundaries, 30 fps frames); every scene reads
// global frames; scenes hand over with a vertical push (both sides moving), and the clicked search result is carried
// from scene 02 into scene 03 as one object.
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/cairo/800.css';
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { approach, at, chain, clamp, Cues, Cursor, db, ease, fonts, Icon, logScale, mix, Music, Odometer, settle, springAt, springs, typingTimes, useTyped } from '../../kit';
import { sfx } from '../../sfx';

const W = 1080;
const H = 1920;
const NAVY = '#0B1120';
const GOLD = '#F59E0B';
const RED = '#EF4444';
const AR = 'Cairo, sans-serif';
const LAT = fonts.inter;
const SHADOW = '0 4px 30px rgba(0,0,0,0.6)';

// scene boundaries (blueprint timings, 30 fps)
const B = [0, 120, 240, 330, 450, 540, 660, 780, 930, 1050, 1170, 1290, 1410, 1530, 1650, 1800] as const;
const TR = 7; // half a push

export const JOINS = B.slice(1, -1).map((b) => ({ at: b - TR, len: TR * 2 }));

const img = (n: string) => staticFile(`story/${n}`);

const glass = (a = 0.1): React.CSSProperties => ({
  background: `linear-gradient(160deg, rgba(255,255,255,${a + 0.07}), rgba(255,255,255,${a * 0.35}))`,
  border: '1.5px solid rgba(255,255,255,0.2)',
  boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.3), 0 30px 80px rgba(0,0,0,0.45)',
  backdropFilter: 'blur(26px) saturate(1.4)',
  WebkitBackdropFilter: 'blur(26px) saturate(1.4)',
});

const wob = (f: number, s: number) => 0.5 + 0.28 * Math.sin(f * 0.42 + s * 1.7) + 0.16 * Math.sin(f * 0.94 + s * 4.1) + 0.06 * Math.sin(f * 2.2 + s * 9.3);

// ---------- scene frame: push in/out + a slow push on the photograph ----------
const pushE = (f: number, b: number) => ease.inOut(clamp((f - (b - TR)) / (TR * 2)));
const Scene: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const f = useCurrentFrame();
  const from = B[i];
  const to = B[i + 1];
  if (f < from - TR || f >= to + TR) return null;
  const inE = i === 0 ? 1 : pushE(f, from);
  const outE = i === B.length - 2 ? 0 : pushE(f, to);
  const y = (1 - inE) * H - outE * H;
  const moving = (inE > 0 && inE < 1) || (outE > 0 && outE < 1);
  const blur = moving ? Math.sin(Math.PI * (inE < 1 ? inE : outE)) * 10 : 0;
  return <AbsoluteFill style={{ transform: `translateY(${y}px)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, overflow: 'hidden', background: NAVY }}>{children}</AbsoluteFill>;
};

const Photo: React.FC<{ src: string; i: number; style?: React.CSSProperties; from?: number; to?: number }> = ({ src, i, style, from = 1.02, to = 1.09 }) => {
  const f = useCurrentFrame();
  const p = clamp((f - B[i] + TR) / (B[i + 1] - B[i] + TR * 2));
  return <Img src={img(src)} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', transform: `scale(${logScale(from, to, p)})`, ...style }} />;
};

// a line of Arabic built word by word (words rise behind a mask); never letter by letter (keeps the joins)
const ArLine: React.FC<{ text: string; start: number; size: number; weight?: number; color?: string; gap?: number; accent?: string[]; style?: React.CSSProperties }> = ({ text, start, size, weight = 700, color = '#fff', gap = 4, accent = [], style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ direction: 'rtl', display: 'flex', justifyContent: 'center', gap: size * 0.26, fontFamily: AR, fontWeight: weight, fontSize: size, lineHeight: 1.35, color, textShadow: SHADOW, ...style }}>
      {text.split(' ').map((w, k) => {
        const p = approach(f, start + k * gap, 4);
        return (
          <span key={k} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.08 }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, color: accent.includes(w) ? GOLD : undefined }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

const Ring: React.FC<{ at: number; x: number; y: number; r: number; color?: string; dur?: number; width?: number }> = ({ at: a, x, y, r, color = GOLD, dur = 26, width = 5 }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + dur) return null;
  const p = at(f, a, dur, ease.expoOut);
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${width}px solid ${color}`, boxShadow: `0 0 30px ${color}`, transform: `scale(${mix(p, 0.08, 1)})`, opacity: 1 - p }} />;
};

// ---------- 01 kinetic hook ----------
const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = (s: number) => springAt(f, fps, s, springs.pop);
  const push = logScale(1.02, 1.08, clamp(f / 127));
  return (
    <Scene i={0}>
      <AbsoluteFill style={{ transform: `scale(${push})`, willChange: 'transform' }}>
        <Img src={img('s01-portrait.jpg')} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} />
        {/* the giant words land behind his head */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, direction: 'rtl', textAlign: 'center', fontFamily: AR, fontWeight: 800, fontSize: 330, lineHeight: 0.95, color: '#fff' }}>
          <div style={{ transform: `translateY(${mix(drop(-6), -900, 0)}px)` }}>صورة</div>
          <div style={{ transform: `translateY(${mix(drop(4), -1200, 0)}px)`, color: 'rgba(255,255,255,0.42)' }}>ميتة</div>
        </div>
        <Img src={img('s01-cut.png')} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420 }}>
        <ArLine text="تخطّاها الجميع في أقل من ثانية" start={44} size={58} weight={700} gap={3} />
      </div>
    </Scene>
  );
};

// ---------- 02 search bar ----------
const QUERY = 'لماذا يتخطى الناس صوري؟';
const Q_START = 130;
const Q_KEYS = typingTimes(QUERY, Q_START, 30, 16);
const Q_DONE = Q_KEYS[Q_KEYS.length - 1];
const ROW1 = { x: 90, y: 470, w: 900, h: 130 };
const RESULTS = [
  { t: 'العين البشرية تكره الجمود', s: 'مقال · قبل 3 سنوات', icon: 'Eye' },
  { t: 'كيف تزيد مدة المشاهدة', s: 'دليل · 8 دقائق', icon: 'Clock' },
  { t: 'أسرار الصورة الجذابة', s: 'دورة · 12 درساً', icon: 'Image' },
];

const ResultRow: React.FC<{ r: (typeof RESULTS)[number]; top?: boolean; style?: React.CSSProperties }> = ({ r, top, style }) => (
  <div style={{ direction: 'rtl', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', borderRadius: 30, fontFamily: AR, background: top ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.05)', border: `1.5px solid ${top ? 'rgba(245,158,11,0.45)' : 'transparent'}`, ...style }}>
    <div style={{ width: 76, height: 76, borderRadius: 22, flexShrink: 0, background: top ? GOLD : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={r.icon} size={40} color={top ? NAVY : '#fff'} stroke={2.2} />
    </div>
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: '#fff', lineHeight: 1.3 }}>{r.t}</div>
      <div style={{ fontSize: 28, fontWeight: 600, color: 'rgba(255,255,255,0.55)', lineHeight: 1.3 }}>{r.s}</div>
    </div>
  </div>
);

const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { shown, done } = useTyped(QUERY, Q_START, 16);
  const bar = approach(f, B[1] + 2, 5);
  const drop = settle(f, Q_DONE + 4, 6);
  const caret = !done || Math.floor(f / 9) % 2 === 0;
  return (
    <Scene i={1}>
      <Photo src="s02-laptop.jpg" i={1} />
      <div style={{ position: 'absolute', left: 70, top: 300, width: 940, height: 124, borderRadius: 62, ...glass(0.1), direction: 'rtl', display: 'flex', alignItems: 'center', gap: 24, padding: '0 40px', transform: `translateY(${mix(bar, -60, 0)}px)`, opacity: bar }}>
        <Icon name="Search" size={46} color={GOLD} stroke={2.4} />
        <div style={{ fontFamily: AR, fontSize: 46, fontWeight: 700, color: '#fff', whiteSpace: 'pre', display: 'flex', alignItems: 'center' }}>
          {shown.length ? shown : <span style={{ color: 'rgba(255,255,255,0.4)' }}>ابحث</span>}
          <span style={{ display: 'inline-block', width: 4, height: 54, marginRight: 6, borderRadius: 2, background: GOLD, opacity: caret ? 1 : 0 }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 70, top: 450, width: 940, height: 3 * 146 + 30, borderRadius: 44, ...glass(0.06), transformOrigin: '50% 0', transform: `scaleY(${mix(drop, 0.5, 1)})`, opacity: drop }} />
      {RESULTS.map((r, i) => {
        const p = settle(f, Q_DONE + 8 + i * 4, 5);
        if (i === 0 && f >= CARRY_FROM) return null; // the carried card takes over
        return <ResultRow key={i} r={r} top={i === 0} style={{ position: 'absolute', left: ROW1.x, top: ROW1.y + i * 146, width: ROW1.w, height: ROW1.h, opacity: p, transform: `translateY(${mix(p, -20, 0)}px)` }} />;
      })}
    </Scene>
  );
};

// ---------- 03 cursor click (the result is carried here from 02) ----------
const CARRY_FROM = B[2] - TR - 1;
const CLICK = 290;
const CARD3 = { x: 90, y: 760, w: 900, h: 400 };

const Carry: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CARRY_FROM || f >= B[3] + TR) return null;
  const m = settle(f, B[2] - TR, 7);
  const box = { x: mix(m, ROW1.x, CARD3.x), y: mix(m, ROW1.y, CARD3.y), w: mix(m, ROW1.w, CARD3.w) };
  const open = settle(f, CLICK + 2, 6);
  const h = mix(open, ROW1.h, CARD3.h);
  const out = pushE(f, B[3]) * H;
  const press = f >= CLICK - 2 && f < CLICK + 6 ? 1 - 0.03 * Math.sin(((f - CLICK + 2) / 8) * Math.PI) : 1;
  return (
    <AbsoluteFill style={{ transform: `translateY(${-out}px)` }}>
      <div style={{ position: 'absolute', left: box.x, top: box.y - (h - ROW1.h) / 2, width: box.w, height: h, borderRadius: 34, ...glass(0.1), overflow: 'hidden', transform: `scale(${press})` }}>
        <ResultRow r={RESULTS[0]} top style={{ position: 'absolute', inset: 0, height: ROW1.h, opacity: 1 - open, border: 'none', background: 'transparent' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: open }}>
          <ArLine text="العين البشرية" start={CLICK + 4} size={104} weight={800} />
          <ArLine text="تكره الجمود" start={CLICK + 10} size={104} weight={800} accent={['الجمود']} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const S03: React.FC = () => (
  <Scene i={2}>
    <Photo src="s03-spot.jpg" i={2} />
    <Ring at={CLICK} x={540} y={960} r={520} width={6} dur={30} />
    <Ring at={CLICK + 5} x={540} y={960} r={760} width={3} dur={34} />
  </Scene>
);

// ---------- 04 icon strike ----------
const TOOLS = [
  { name: 'خط زمني معقّد', icon: 'Film' },
  { name: 'طبقات لا تنتهي', icon: 'Layers' },
  { name: 'عُقد وتوصيلات', icon: 'Workflow' },
  { name: 'إطارات مفتاحية', icon: 'Diamond' },
];
const STRIKES = [352, 374, 396, 418];

const S04: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene i={3}>
      <Photo src="s04-cubes.jpg" i={3} style={{ filter: 'brightness(0.7)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300 }}>
        <ArLine text="وداعاً للتعقيد" start={B[3] + 4} size={120} weight={800} accent={['للتعقيد']} />
      </div>
      {TOOLS.map((t, i) => {
        const cx = i % 2 === 0 ? 750 : 330; // RTL reading order: right first
        const cy = i < 2 ? 800 : 1220;
        const p = settle(f, B[3] + 6 + i * 4, 6);
        const s = at(f, STRIKES[i], 8, ease.expoOut);
        const dead = approach(f, STRIKES[i] + 6, 5);
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 180, top: cy - 180, width: 360, height: 360, borderRadius: 48, ...glass(0.1), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `translateY(${mix(p, 80, 0)}px) scale(${mix(p, 0.85, 1) * mix(dead, 1, 0.94)})`, opacity: p }}>
            <div style={{ opacity: mix(dead, 1, 0.4), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
              <Icon name={t.icon} size={130} color="#fff" stroke={1.6} />
              <div style={{ fontFamily: AR, fontSize: 42, fontWeight: 700, color: '#fff', direction: 'rtl' }}>{t.name}</div>
            </div>
            <svg width={360} height={360} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <line x1={320} y1={40} x2={40} y2={320} stroke={RED} strokeWidth={16} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - s)} style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />
            </svg>
          </div>
        );
      })}
    </Scene>
  );
};

// ---------- 05 prompt bar ----------
const PROMPT = 'سيارة كلاسيكية في ليلة ممطرة';
const P_START = 458;
const P_KEYS = typingTimes(PROMPT, P_START, 30, 18);
const SEND = Math.max(P_KEYS[P_KEYS.length - 1] + 5, 508);
const GEN = SEND + 3;

const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { shown } = useTyped(PROMPT, P_START, 18);
  const reveal = at(f, GEN, 16, ease.inOut);
  const badge = springAt(f, 30, GEN + 14, springs.pop);
  const pressed = f >= SEND && f < SEND + 6;
  return (
    <Scene i={4}>
      {/* before generation: a living placeholder */}
      <AbsoluteFill style={{ background: `linear-gradient(${110 + f * 2}deg, #0B1120 30%, #16213A 50%, #0B1120 70%)` }} />
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1 - reveal) * 100}% 0)` }}>
        <Photo src="s05-flat-car.jpg" i={4} />
      </AbsoluteFill>
      {reveal > 0 && reveal < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: reveal * H - 3, height: 6, background: GOLD, boxShadow: `0 0 40px 10px ${GOLD}` }} />}
      <div style={{ position: 'absolute', left: 60, top: 300, width: 960, height: 140, borderRadius: 40, ...glass(0.12), direction: 'rtl', display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px' }}>
        <Icon name="Sparkles" size={44} color={GOLD} stroke={2.2} />
        <div style={{ flex: 1, fontFamily: AR, fontSize: 42, fontWeight: 700, color: '#fff', whiteSpace: 'pre' }}>{shown}</div>
        <div style={{ width: 84, height: 84, borderRadius: 42, background: shown.length === PROMPT.length ? GOLD : 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pressed ? 0.88 : 1})` }}>
          <Icon name="ArrowUp" size={44} color={NAVY} stroke={2.6} />
        </div>
      </div>
      {f >= GEN + 14 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1380, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 34px', borderRadius: 999, ...glass(0.14), border: `2px solid ${GOLD}`, fontFamily: LAT, fontWeight: 600, fontSize: 40, letterSpacing: '0.04em', color: '#fff', transform: `scale(${mix(badge, 0.4, 1)})` }}>
            <Icon name="Check" size={38} color={GOLD} stroke={3} />GENERATED
          </div>
        </div>
      )}
    </Scene>
  );
};

// ---------- 06 layer stack ----------
const RAIN = Array.from({ length: 70 }, (_, k) => ({ x: (k * 137.5) % 1080, y0: (k * 263) % 1920, len: 60 + (k % 5) * 25, sp: 38 + (k % 7) * 6 }));
const S06: React.FC = () => {
  const f = useCurrentFrame();
  const s = settle(f, B[5] + 10, 14);
  const sway = Math.sin((f - B[5]) / 26) * s;
  const chip = (label: string, k: number) => {
    const p = springAt(f, 30, B[5] + 30 + k * 6, springs.pop);
    return <div style={{ position: 'absolute', left: 60, top: 60, padding: '14px 36px', borderRadius: 26, background: k === 2 ? GOLD : 'rgba(11,17,32,0.85)', border: `3px solid ${GOLD}`, fontFamily: LAT, fontWeight: 600, fontSize: 84, color: k === 2 ? NAVY : '#fff', transform: `scale(${clamp(p, 0, 1.2)})`, transformOrigin: '0 0' }}>{label}</div>;
  };
  const plate = (k: number): React.CSSProperties => ({ position: 'absolute', inset: 0, borderRadius: 60, transform: `translateZ(${s * k * 300}px)`, outline: s > 0.05 ? `4px solid rgba(245,158,11,${0.7 * s})` : 'none', overflow: 'hidden' });
  return (
    <Scene i={5}>
      <AbsoluteFill style={{ background: NAVY }} />
      <AbsoluteFill style={{ perspective: 2600 }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translate(${s * 70}px, ${s * 40}px) scale(${mix(s, 1, 0.64)}) rotateX(${s * 12 + sway * 2}deg) rotateY(${-s * 24 + sway * 4}deg)` }}>
          <div style={plate(0)}>
            <Img src={img('s06-float-car.jpg')} style={{ width: W, height: H, objectFit: 'cover', filter: `blur(${s * 14}px) brightness(${mix(s, 1, 0.75)})` }} />
            {chip('BG', 0)}
          </div>
          <div style={{ ...plate(1), background: s > 0.05 ? `rgba(245,158,11,${0.05 * s})` : 'transparent' }}>
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
              {RAIN.map((r, k) => {
                const y = ((r.y0 + f * r.sp) % (H + 200)) - 100;
                return <line key={k} x1={r.x} y1={y} x2={r.x - 6} y2={y + r.len} stroke="rgba(210,225,255,0.55)" strokeWidth={3} strokeLinecap="round" />;
              })}
            </svg>
            {chip('Mid', 1)}
          </div>
          <div style={{ ...plate(2), outline: s > 0.05 ? `4px dashed rgba(245,158,11,${0.7 * s})` : 'none' }}>
            <Img src={img('s06-cut.png')} style={{ width: W, height: H, objectFit: 'cover', transform: `translateY(${Math.sin(f / 18) * 8}px)` }} />
            {chip('FG', 2)}
          </div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// ---------- 07 zoom loupe ----------
const LX: [number, number][] = [[B[6], 760], [B[6] + 34, 470], [B[6] + 72, 330], [B[6] + 108, 560]];
const LY: [number, number][] = [[B[6], 520], [B[6] + 34, 900], [B[6] + 72, 1230], [B[6] + 108, 1420]];
const S07: React.FC = () => {
  const f = useCurrentFrame();
  const cx = chain(f, LX);
  const cy = chain(f, LY);
  const R = 210;
  const k = 2.4;
  const pop = settle(f, B[6] + 2, 6);
  const r = R * pop;
  return (
    <Scene i={6}>
      <Photo src="s07-macro.jpg" i={6} from={1} to={1} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${cx}px ${cy}px, transparent ${r}px, rgba(11,17,32,0.55) ${r + 3}px)` }} />
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}>
        <Img src={img('s07-macro.jpg')} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', transformOrigin: `${cx}px ${cy}px`, transform: `scale(${k})` }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `8px solid ${GOLD}`, boxShadow: `0 0 50px rgba(245,158,11,0.6), inset 0 0 0 3px rgba(255,255,255,0.5), inset 20px 30px 60px rgba(255,255,255,0.15)` }} />
      <div style={{ position: 'absolute', left: cx + r * 0.62, top: cy + r * 0.62, padding: '8px 22px', borderRadius: 999, background: GOLD, fontFamily: LAT, fontWeight: 600, fontSize: 40, color: NAVY, opacity: pop }}>×{k}</div>
    </Scene>
  );
};

// ---------- 08 grade slider ----------
const SX: [number, number][] = [[B[7] + 6, 60], [B[7] + 52, 540], [B[7] + 74, 570], [B[7] + 122, 1020]];
const S08: React.FC = () => {
  const f = useCurrentFrame();
  const x = chain(f, SX);
  const show = approach(f, B[7] + 2, 5);
  return (
    <Scene i={7}>
      <Photo src="s08-raw-street.jpg" i={7} />
      <AbsoluteFill style={{ clipPath: `inset(0 ${W - x}px 0 0)` }}>
        <Photo src="s08-raw-street.jpg" i={7} style={{ filter: 'contrast(1.22) saturate(1.5) sepia(0.42) hue-rotate(-10deg) brightness(1.06)' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,17,32,0.55) 0%, rgba(11,17,32,0.1) 45%, rgba(245,158,11,0.18) 100%)' }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: x - 3, top: 0, width: 6, height: H, background: '#fff', boxShadow: `0 0 24px ${GOLD}`, opacity: show }} />
      <div style={{ position: 'absolute', left: x - 56, top: 960 - 56, width: 112, height: 112, borderRadius: 56, background: '#fff', boxShadow: '0 12px 30px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: show, transform: `scale(${mix(show, 0.5, 1)})` }}>
        <Icon name="ChevronsLeftRight" size={60} color={GOLD} stroke={2.6} />
      </div>
      {[{ t: 'AFTER', left: 70, on: clamp((x - 330) / 80) }, { t: 'BEFORE', left: 690, on: clamp((960 - x) / 80) }].map((l) => (
        <div key={l.t} style={{ position: 'absolute', left: l.left, top: 300, width: 320, textAlign: l.t === 'AFTER' ? 'left' : 'right', fontFamily: LAT, fontWeight: 600, fontSize: 56, letterSpacing: '0.04em', color: l.t === 'AFTER' ? GOLD : '#fff', textShadow: SHADOW, opacity: l.on * show }}>{l.t}</div>
      ))}
    </Scene>
  );
};

// ---------- 09 eyedropper ----------
const SKY = { x: 820, y: 360 };
const LAMP = { x: 306, y: 482 };
const PICK1 = B[8] + 38;
const PICK2 = B[8] + 80;
const EX: [number, number][] = [[B[8] + 4, 1150], [PICK1 - 4, SKY.x], [PICK1 + 8, SKY.x + 10], [PICK2 - 4, LAMP.x], [B[9], LAMP.x + 30]];
const EY: [number, number][] = [[B[8] + 4, 1500], [PICK1 - 4, SKY.y], [PICK1 + 8, SKY.y + 10], [PICK2 - 4, LAMP.y], [B[9], LAMP.y + 40]];
const SWATCH = [{ hex: '#0B1120', name: 'كحلي ليلي', at: PICK1 + 3 }, { hex: '#F59E0B', name: 'ذهبي دافئ', at: PICK2 + 3 }];

const S09: React.FC = () => {
  const f = useCurrentFrame();
  const x = chain(f, EX);
  const y = chain(f, EY);
  return (
    <Scene i={8}>
      <Photo src="s09-lamp-car.jpg" i={8} from={1.0} to={1.04} />
      {[{ p: SKY, at: PICK1, c: SWATCH[0].hex }, { p: LAMP, at: PICK2, c: SWATCH[1].hex }].map((s, k) => {
        const q = springAt(f, 30, s.at, springs.pop);
        return f >= s.at ? <div key={k} style={{ position: 'absolute', left: s.p.x - 60, top: s.p.y - 60, width: 120, height: 120, borderRadius: 60, background: s.c, border: '6px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', transform: `scale(${clamp(q, 0, 1.2) * (1 - 0.3 * approach(f, s.at + 30, 8))})` }} /> : null;
      })}
      <Ring at={PICK1} x={SKY.x} y={SKY.y} r={150} color="#fff" width={4} />
      <Ring at={PICK2} x={LAMP.x} y={LAMP.y} r={150} color={GOLD} width={4} />
      {/* the dropper: tip at (x, y) */}
      <div style={{ position: 'absolute', left: x, top: y - 104, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.6))', zIndex: 5 }}>
        <Icon name="Pipette" size={104} color="#fff" stroke={2.2} />
      </div>
      {SWATCH.map((s, k) => {
        const p = settle(f, s.at + 2, 6);
        return (
          <div key={k} style={{ position: 'absolute', left: 140, top: 1220 + k * 150, width: 800, height: 124, borderRadius: 32, ...glass(0.12), direction: 'rtl', display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px', opacity: p, transform: `translateX(${mix(p, -120, 0)}px)` }}>
            <div style={{ width: 80, height: 80, borderRadius: 40, background: s.hex, border: '3px solid rgba(255,255,255,0.8)' }} />
            <div style={{ fontFamily: AR, fontSize: 44, fontWeight: 700, color: '#fff', flex: 1 }}>{s.name}</div>
            <div style={{ fontFamily: fonts.mono, fontSize: 48, fontWeight: 500, color: k === 1 ? GOLD : '#fff', direction: 'ltr' }}>{s.hex}</div>
          </div>
        );
      })}
    </Scene>
  );
};

// ---------- 10 glass card ----------
const S10: React.FC = () => {
  const f = useCurrentFrame();
  const p = approach(f, B[9] + 10, 6);
  return (
    <Scene i={9}>
      <Photo src="s10-bokeh.jpg" i={9} />
      <div style={{ position: 'absolute', left: 80, top: 700, width: 920, height: 500, borderRadius: 56, ...glass(0.1), direction: 'rtl', padding: '50px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20, transform: `translateX(${mix(p, 1100, 0)}px) rotate(${mix(p, -5, 0)}deg)` }}>
        <div style={{ alignSelf: 'flex-start', padding: '6px 28px', borderRadius: 999, background: GOLD, color: NAVY, fontFamily: AR, fontWeight: 700, fontSize: 40 }}>قاعدة</div>
        <div style={{ fontFamily: AR, fontWeight: 800, fontSize: 112, color: '#fff', lineHeight: 1.3, whiteSpace: 'nowrap' }}>
          التباين <span style={{ color: GOLD }}>=</span> الانتباه
        </div>
        <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 40, color: 'rgba(255,255,255,0.7)' }}>اجعل المهم هو الأكثر إضاءة</div>
      </div>
    </Scene>
  );
};

// ---------- 11 highlighter sweep ----------
const HL_LINES: { words: { w: string; mark?: number }[] }[] = [
  { words: [{ w: 'العقل' }, { w: 'يلتقط', mark: B[10] + 44 }] },
  { words: [{ w: 'الكلمة' }, { w: 'المضيئة', mark: B[10] + 66 }] },
  { words: [{ w: 'قبل' }, { w: 'غيرها' }] },
];
const S11: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene i={10}>
      <Photo src="s11-mirror.jpg" i={10} from={1} to={1.05} />
      <div style={{ position: 'absolute', left: 20, top: 660, width: 540, direction: 'rtl', fontFamily: AR, fontWeight: 800, fontSize: 72, lineHeight: 1.45, color: '#fff' }}>
        {HL_LINES.map((l, i) => {
          const p = approach(f, B[10] + 10 + i * 9, 4);
          return (
            <div key={i} style={{ clipPath: 'inset(-20px -400px 0 -400px)', whiteSpace: 'nowrap' }}>
              <div style={{ display: 'flex', gap: 10, transform: `translateY(${(1 - p) * 110}%)` }}>
                {l.words.map((w, k) => {
                  const m = w.mark ? at(f, w.mark, 12, ease.expoOut) : 0;
                  return (
                    <span key={k} style={{ position: 'relative', display: 'inline-block', padding: '0 8px' }}>
                      <span style={{ position: 'absolute', left: 0, right: 0, top: '14%', bottom: '2%', background: GOLD, borderRadius: 10, transformOrigin: '100% 50%', transform: `scaleX(${m}) skewX(-6deg)` }} />
                      <span style={{ position: 'relative', color: m > 0.5 ? NAVY : '#fff' }}>{w.w}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Scene>
  );
};

// ---------- 12 audio stems ----------
const STEMS = [
  { name: 'صوت', db: '−12 dB', icon: 'Mic', seed: 1, gain: 0.9 },
  { name: 'موسيقى', db: '−18 dB', icon: 'Music', seed: 4, gain: 0.75 },
  { name: 'مؤثرات مطر', db: '−20 dB', icon: 'CloudRain', seed: 8, gain: 0.6 },
];
const S12: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene i={11}>
      <Photo src="s12-mic.jpg" i={11} />
      {STEMS.map((s, i) => {
        const p = settle(f, B[11] + 8 + i * 6, 6);
        const live = clamp((f - B[11] - 14 - i * 6) / 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 70, top: 1040 + i * 165, width: 940, height: 142, borderRadius: 36, ...glass(0.1), background: 'rgba(11,17,32,0.55)', direction: 'rtl', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', opacity: p, transform: `translateX(${mix(p, 300, 0)}px)` }}>
            <div style={{ width: 88, height: 88, borderRadius: 26, background: `linear-gradient(160deg, #FCD34D, ${GOLD})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={s.icon} size={48} color={NAVY} stroke={2.2} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', width: 250 }}>
              <div style={{ fontFamily: AR, fontSize: 46, fontWeight: 800, color: '#fff', lineHeight: 1.2, whiteSpace: 'nowrap' }}>{s.name}</div>
              <div style={{ fontFamily: LAT, fontSize: 28, fontWeight: 500, color: 'rgba(255,255,255,0.6)', direction: 'ltr', textAlign: 'right' }}>{s.db}</div>
            </div>
            <div style={{ marginRight: 'auto', height: 110, display: 'flex', alignItems: 'center', gap: 8 }}>
              {Array.from({ length: 16 }).map((_, b) => {
                const v = clamp(wob(f + b * 1.6, s.seed + b * 0.37) * s.gain * (0.55 + 0.45 * Math.sin((b / 15) * Math.PI)));
                const hot = v > 0.7;
                return <div key={b} style={{ width: 14, height: 12 + 98 * v * live, borderRadius: 7, background: hot ? '#fff' : `rgba(245,158,11,${0.5 + 0.5 * v})`, boxShadow: hot ? `0 0 14px ${GOLD}` : 'none' }} />;
              })}
            </div>
          </div>
        );
      })}
    </Scene>
  );
};

// ---------- 13 split reveal ----------
const SPLIT = B[12] + 14;
const S13: React.FC = () => {
  const f = useCurrentFrame();
  const seam = at(f, B[12] + 2, 12, ease.expoOut);
  const open = Math.pow(at(f, SPLIT, 18, (t) => t), 1.6);
  const l1 = springAt(f, 30, B[12] + 6, springs.pop);
  const l2 = springAt(f, 30, SPLIT + 10, springs.pop);
  return (
    <Scene i={12}>
      <Photo src="s13-split.jpg" i={12} from={1.0} to={1.05} />
      {/* yesterday's flat version covers the right half, then splits away */}
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${W / 2}px)`, transform: `translateX(${open * (W / 2 + 40)}px)` }}>
        <Photo src="s13-split.jpg" i={12} from={1.0} to={1.05} style={{ filter: 'grayscale(1) brightness(0.82) contrast(0.92)' }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: W / 2 - 4 + open * (W / 2 + 40), top: 0, width: 8, height: H, background: GOLD, boxShadow: `0 0 40px 8px ${GOLD}`, transform: `scaleY(${seam})`, opacity: 1 - open * 0.6 }} />
      <div style={{ position: 'absolute', left: 60, top: 300, fontFamily: AR, fontWeight: 800, fontSize: 84, color: 'rgba(255,255,255,0.8)', textShadow: SHADOW, transform: `scale(${clamp(l1, 0, 1.2)})` }}>الأمس</div>
      <div style={{ position: 'absolute', right: 60, top: 300, fontFamily: AR, fontWeight: 800, fontSize: 84, color: GOLD, textShadow: SHADOW, transform: `scale(${clamp(l2, 0, 1.2)})` }}>اليوم</div>
    </Scene>
  );
};

// ---------- 14 counter roll ----------
const COUNT = B[13] + 14;
const S14: React.FC = () => {
  const f = useCurrentFrame();
  const glow = approach(f, COUNT, 10);
  return (
    <Scene i={13}>
      <Photo src="s14-stairs.jpg" i={13} />
      <div style={{ position: 'absolute', left: 140, top: 700, width: 800, height: 400, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(245,158,11,${0.35 * glow}), transparent)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', direction: 'ltr' }}>
        <Odometer value={340} from={0} start={COUNT} dur={64} prefix="+" suffix="%" style={{ fontFamily: LAT, fontWeight: 600, fontSize: 250, letterSpacing: '-0.03em', color: GOLD, textShadow: '0 10px 50px rgba(245,158,11,0.45)' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1020 }}>
        <ArLine text="احتفاظ بالمشاهد" start={COUNT + 20} size={96} weight={800} />
      </div>
    </Scene>
  );
};

// ---------- 15 comment CTA ----------
const WORD = 'تحول';
const C_START = B[14] + 40;
const C_KEYS = typingTimes(WORD, C_START, 30, 7);
const C_SEND = C_KEYS[C_KEYS.length - 1] + 8;
const TOAST = C_SEND + 8;
const S15: React.FC = () => {
  const f = useCurrentFrame();
  const { shown } = useTyped(WORD, C_START, 7);
  const box = settle(f, B[14] + 18, 7);
  const t = springAt(f, 30, TOAST, springs.card);
  const pressed = f >= C_SEND && f < C_SEND + 6;
  return (
    <Scene i={14}>
      <Photo src="s15-phone.jpg" i={14} from={1} to={1.04} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 930 }}>
        <ArLine text="اكتب «تحول»" start={B[14] + 8} size={104} weight={800} gap={3} accent={['«تحول»']} />
        <ArLine text="في التعليقات" start={B[14] + 14} size={104} weight={800} gap={3} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1330, width: 960, height: 130, borderRadius: 65, ...glass(0.1), direction: 'rtl', display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', opacity: box, transform: `translateY(${mix(box, 120, 0)}px)` }}>
        <div style={{ width: 86, height: 86, borderRadius: 43, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="User" size={46} color={NAVY} stroke={2.4} />
        </div>
        <div style={{ flex: 1, fontFamily: AR, fontSize: 48, fontWeight: 700, color: shown ? '#fff' : 'rgba(255,255,255,0.45)' }}>
          {shown || 'أضف تعليقاً'}
          {f >= C_START && f < C_SEND && <span style={{ display: 'inline-block', width: 4, height: 54, marginRight: 6, verticalAlign: 'middle', background: GOLD, opacity: Math.floor(f / 9) % 2 ? 0.2 : 1 }} />}
        </div>
        <div style={{ width: 86, height: 86, borderRadius: 43, background: shown.length === WORD.length ? GOLD : 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pressed ? 0.86 : 1}) scaleX(-1)` }}>
          <Icon name="Send" size={42} color={NAVY} stroke={2.4} />
        </div>
      </div>
      {f >= TOAST && (
        <div style={{ position: 'absolute', left: 110, top: 300, width: 860, height: 140, borderRadius: 40, ...glass(0.12), background: 'rgba(11,17,32,0.78)', border: `2px solid ${GOLD}`, direction: 'rtl', display: 'flex', alignItems: 'center', gap: 24, padding: '0 34px', transform: `translateY(${mix(t, -220, 0)}px)`, opacity: clamp(t * 2) }}>
          <div style={{ width: 80, height: 80, borderRadius: 40, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="Check" size={50} color={NAVY} stroke={3} />
          </div>
          <div style={{ fontFamily: AR, fontSize: 50, fontWeight: 800, color: '#fff' }}>تم الإرسال في الخاص ✓</div>
        </div>
      )}
    </Scene>
  );
};

// ---------- sound ----------
const keyCues = (keys: number[], every = 2, vol = -22) => keys.filter((_, i) => i % every === 0).map((k) => ({ at: k, ...sfx['mixkit-1125'], volume: db(vol) }));
const CUES = [
  { at: 10, ...sfx['mixkit-2070'], volume: db(-14) }, // the giant word lands
  ...keyCues(Q_KEYS),
  { at: CLICK, ...sfx['mixkit-3124'], volume: db(-12) },
  ...STRIKES.map((s) => ({ at: s, ...sfx['mixkit-2384'], volume: db(-12) })),
  ...keyCues(P_KEYS),
  { at: SEND, ...sfx['kenney-interface-click_001'], volume: db(-14) },
  { at: GEN + 14, ...sfx['mixkit-1133'], volume: db(-14) },
  { at: PICK1, ...sfx['kenney-interface-tick_001'], volume: db(-14) },
  { at: PICK2, ...sfx['kenney-interface-tick_001'], volume: db(-14) },
  { at: SPLIT, ...sfx['mixkit-2070'], volume: db(-10) },
  ...Array.from({ length: 10 }, (_, k) => ({ at: COUNT + Math.round(Math.pow(k / 10, 1.6) * 56), ...sfx['kenney-interface-tick_001'], volume: db(-22) })),
  ...keyCues(C_KEYS, 1, -18),
  { at: C_SEND, ...sfx['kenney-interface-click_001'], volume: db(-14) },
  { at: TOAST, ...sfx['kenney-interface-switch_001'], volume: db(-14) },
];

export const StoryFilm: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <S01 />
    <S02 />
    <S03 />
    <S04 />
    <S05 />
    <S06 />
    <S07 />
    <S08 />
    <S09 />
    <S10 />
    <S11 />
    <S12 />
    <S13 />
    <S14 />
    <S15 />
    <Carry />
    <Cursor keys={[{ f: 252, x: 1150, y: 1700 }, { f: 284, x: 560, y: 960 }]} clicks={[CLICK]} start={252} exitAt={312} size={64} />
    <Music src="music/story-bed.mp3" startFrom={0} volume={0.75} fadeOut={60} />
    <Cues cues={CUES} />
  </AbsoluteFill>
);

export const storyDuration = B[B.length - 1];
