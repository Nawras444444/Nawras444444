// Scenes 6-10 and the ending.
import { getLength, getPointAtLength } from '@remotion/paths';
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, live, logMix, logScale, mix } from '../../kit';
import { BigNum, C, CAIRO, Contact, Cut, Draw, easeInOut, easeOut, Head, pop, prog, Shot, Sparkle, Svg, Tag, TextBlock, Waves, Words } from './lib';
import { ORDER, Sticker } from './scenesA';
import { local } from './timeline';

// ---------- 6 mirror glasses ----------
const GLASS_L = 'polygon(70px 976px, 232px 984px, 229px 1068px, 72px 1062px)';
const GLASS_R = 'polygon(743px 1004px, 883px 994px, 886px 1094px, 747px 1100px)';
const MIRROR = { x: 944, y: 1198 };

const MirrorLife: React.FC<{ f: number; clip: string; x0: number; x1: number; y0: number; y1: number; white: number }> = ({ f, clip, x0, x1, y0, y1, white }) => {
  const s = ((f * 0.022) % 1.6) - 0.3;
  const cx = (x0 + x1) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, clipPath: clip }}>
      {/* lane dashes rushing toward the viewer, and a sheen crossing the glass */}
      {[0, 1, 2].map((i) => {
        const p = ((f * 0.07 + i / 3) % 1);
        const y = y0 + 20 + p * (y1 - y0);
        return <div key={i} style={{ position: 'absolute', left: cx - 3 - p * 4, top: y, width: 6 + p * 8, height: 8 + p * 14, background: C.white, opacity: 0.9 }} />;
      })}
      <div style={{ position: 'absolute', left: x0 + s * (x1 - x0) - 30, top: y0 - 40, width: 34, height: (y1 - y0) + 80, transform: 'rotate(24deg)', background: 'rgba(255,255,255,0.55)' }} />
      <div style={{ position: 'absolute', inset: 0, background: C.white, opacity: white }} />
    </div>
  );
};

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s6');
  const enter = pop(f, -4, 11, 0.75);
  const pan = mix(easeInOut(prog(f, 0, t.auto)), 18, -18);
  const zp = prog(f, t.auto, t.end - t.auto);
  const zoom = zp > 0 ? logScale(1, 24, Math.pow(zp, 1.8)) : 1;
  const white = easeInOut(prog(f, t.auto + 6, 10));
  const split = clamp(easeOut(prog(f, t.sub - 2, 10)) - easeInOut(prog(f, t.sub + 46, 10)));
  const sight = easeInOut(prog(f, t.title + 18, 16));
  const back = easeInOut(prog(f, t.accent - 6, 16));
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: `${MIRROR.x + pan}px ${MIRROR.y}px`, transform: `scale(${zoom})` }}>
        <AbsoluteFill style={{ transform: `translateX(${pan}px)` }}>
          <BigNum n={6} start={-6} x={520} y={140} dx={-24 * prog(f, 0, t.end)} />
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 300}px)` }}>
            <Shot name="mirrors" s={1.2} x={-30} y={-56}>
              <MirrorLife f={f} clip={GLASS_L} x0={70} x1={232} y0={976} y1={1068} white={0} />
              <MirrorLife f={f} clip={GLASS_R} x0={743} x1={886} y0={994} y1={1100} white={white} />
              <Svg w={941} h={1672} style={{ opacity: 1 - white }}>
                <Draw d="M 590 1026 L 800 1046" p={sight} stroke={C.teal} width={6} dash="14 10" />
                {sight > 0.98 && <circle cx={812} cy={1047} r={14 * easeOut(prog(f, t.title + 34, 6))} fill="none" stroke={C.teal} strokeWidth={6} />}
              </Svg>
            </Shot>
          </div>
          <Svg>
            {/* the look goes out of the mirror and curls back behind him */}
            <Draw d="M 1000 1150 C 1060 980 960 850 800 820 C 700 802 600 820 520 860" p={back} stroke={C.coral} width={10} />
            {back > 0.97 && <Head x={520} y={860} a={154} color={C.coral} o={easeOut(prog(f, t.accent + 10, 6))} />}
          </Svg>
          {/* before / after, one moment, without repeating the picture */}
          {split > 0 && (
            <>
              <div style={{ position: 'absolute', left: 540, top: 760, right: 0, bottom: 0, background: C.white, opacity: 0.62 * split }} />
              <Svg>
                <line x1={540} y1={760} x2={540} y2={760 + 1160 * split} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
                <g opacity={split} transform="translate(810 1010)">
                  <path d="M -70 20 A 72 72 0 1 1 40 62" fill="none" stroke={C.coral} strokeWidth={11} strokeLinecap="round" />
                  <Head x={40} y={62} a={40} color={C.coral} s={30} />
                </g>
              </Svg>
              <Tag text="قبل" start={t.sub} x={810} y={860} color={C.ink} size={46} latin={false} />
              <Tag text="بعد" start={t.sub + 6} x={270} y={860} color={C.coral} ink={C.ink} size={46} latin={false} />
            </>
          )}
        </AbsoluteFill>
      </AbsoluteFill>
      <div style={{ opacity: 1 - prog(f, t.auto, 6) }}>
        <TextBlock n={6} t={t} title="نظارات | *بمرايا* جانبية" sub="تشوف وراك… بلا ما *تلتفت*" align="left" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7 feeding machine ----------
const ROUTE = 'M 792 1688 C 1010 1480 770 1150 520 1300';
const ROUTE_LEN = getLength(ROUTE);

export const S7: React.FC = () => {
  const f0 = useCurrentFrame();
  const t = local('s7');
  const fz = t.accent + 4;
  const frozen = f0 >= fz && f0 < fz + 15;
  const f = frozen ? fz : f0 >= fz + 15 ? f0 - 15 : f0; // the world's clock stops for half a second
  const enter = pop(f0, -4, 11, 0.75);
  const push = logMix(prog(f, 0, t.end), 1, 1.06);
  const idle = live(f, { drift: 3, push: 0, roll: 0.05, seed: 7 });
  const route = easeInOut(prog(f0, t.title + 10, 30));
  const travel = f0 < fz ? 0.9 * easeInOut(prog(f0, t.sub, fz - t.sub)) : 0.9;
  const dot = getPointAtLength(ROUTE, travel * ROUTE_LEN);
  const tp = pop(f0, t.sub + 4, 8);
  const miss = easeInOut(prog(f0, fz + 18, 14));
  const tx = mix(miss, 486, 440);
  const ty = mix(miss, 1309, 1205);
  const bang = pop(f0, fz, 5);
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '486px 1309px', transform: `scale(${push})`, filter: frozen ? 'grayscale(0.75) contrast(1.15)' : undefined }}>
        <BigNum n={7} start={-6} x={540} y={170} dy={-26 * prog(f, 0, t.end)} />
        <div style={{ position: 'absolute', left: 300, top: 1730, width: 960, height: 260, borderRadius: '50%', background: 'radial-gradient(closest-side, #F6EAD6, rgba(246,234,214,0))', opacity: enter }} />
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${idle.x}px, ${idle.y + (1 - enter) * 300}px)` }}>
          <Shot name="feeder" s={1.2} x={-24} y={-55} />
        </div>
        <Svg>
          <Draw d={ROUTE} p={route} stroke={C.teal} width={6} dash="4 16" />
          {f0 >= t.sub && dot && <circle cx={dot.x} cy={dot.y} r={15} fill={C.teal} stroke={C.ink} strokeWidth={5} />}
          {tp > 0 && (
            <g transform={`translate(${tx} ${ty}) rotate(${f * 1.5}) scale(${tp})`}>
              <circle r={66} fill="none" stroke={miss > 0.5 ? C.coral : C.ink} strokeWidth={8} strokeDasharray="70 34" />
              {[0, 90, 180, 270].map((a) => (
                <line key={a} x1={0} y1={-84} x2={0} y2={-52} stroke={miss > 0.5 ? C.coral : C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} />
              ))}
            </g>
          )}
          {miss > 0.5 && (
            <g transform={`translate(${tx + 70} ${ty - 60}) scale(${pop(f0, fz + 26, 6)})`}>
              <line x1={-22} y1={-22} x2={22} y2={22} stroke={C.coral} strokeWidth={12} strokeLinecap="round" />
              <line x1={22} y1={-22} x2={-22} y2={22} stroke={C.coral} strokeWidth={12} strokeLinecap="round" />
            </g>
          )}
        </Svg>
        <Tag text="TARGET" start={t.sub + 8} x={250} y={880} rotate={-4} />
      </AbsoluteFill>
      {/* the freeze-frame: a held, drained picture inside a comic frame, with a shout */}
      {frozen && (
        <AbsoluteFill style={{ border: `12px solid ${C.ink}`, margin: 26, borderRadius: 30 }}>
          <Svg style={{ left: -38, top: -38 }}>
            <g transform={`translate(760 1080) scale(${bang}) rotate(-8)`}>
              <path d="M 0 -110 L 30 -40 L 105 -55 L 55 5 L 100 70 L 25 50 L 0 120 L -25 50 L -100 70 L -55 5 L -105 -55 L -30 -40 Z" fill={C.coral} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
              <text x={0} y={34} textAnchor="middle" fontFamily={CAIRO} fontWeight={900} fontSize={110} fill={C.white}>
                !!
              </text>
            </g>
          </Svg>
        </AbsoluteFill>
      )}
      <TextBlock n={7} t={t} title="آلة *تطعمك*" sub="افتح فمك… وثق *بالتقنية*" align="center" />
    </AbsoluteFill>
  );
};

// ---------- 8 giant wheel ----------
const WHEEL = { x: 533, y: 1316, rx: 316, ry: 337 };

export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s8');
  const enter = pop(f, -4, 11, 0.75);
  const orbit = mix(easeInOut(prog(f, 0, t.end)), -13, 9);
  const bounce = -5 * Math.abs(Math.sin(f * 0.21)) * clamp((f - t.title) / 10);
  const tip = 3.5 * easeInOut(prog(f, t.ground, 10));
  const spin = clamp((f + 4) / 10);
  const ruler = easeInOut(prog(f, t.sub, 24));
  const look = easeInOut(prog(f, t.ground - 4, 12));
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden', perspective: 2000 }}>
      <BigNum n={8} start={-6} x={-50} y={330} size={1050} dx={40 * prog(f, 0, t.end)} />
      <Svg>
        <Draw d="M 0 1745 L 1080 1745" p={easeOut(prog(f, -2, 14))} width={6} />
      </Svg>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '620px 1405px', transform: `rotateY(${orbit}deg) translateY(${(1 - enter) * 320 + bounce}px) rotate(${tip}deg)` }}>
        <Shot name="bike" s={1} x={87} y={89} hide>
          <Contact cx={533} cy={1658} rx={260} o={0.18} />
          <Svg w={941} h={1672}>
            <g opacity={0.5 * spin}>
              {Array.from({ length: 16 }, (_, i) => {
                const a = (i / 16) * Math.PI * 2 + f * 0.11;
                return <line key={i} x1={WHEEL.x} y1={WHEEL.y} x2={WHEEL.x + Math.cos(a) * (WHEEL.rx - 22)} y2={WHEEL.y + Math.sin(a) * (WHEEL.ry - 22)} stroke={C.ink} strokeWidth={3} />;
              })}
            </g>
            {[0, 1].map((i) => {
              const a0 = f * 0.2 + i * Math.PI;
              const a1 = a0 + 0.9;
              const r = 0.8;
              return (
                <path
                  key={i}
                  d={`M ${WHEEL.x + Math.cos(a0) * WHEEL.rx * r} ${WHEEL.y + Math.sin(a0) * WHEEL.ry * r} A ${WHEEL.rx * r} ${WHEEL.ry * r} 0 0 1 ${WHEEL.x + Math.cos(a1) * WHEEL.rx * r} ${WHEEL.y + Math.sin(a1) * WHEEL.ry * r}`}
                  fill="none"
                  stroke={C.ink}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={0.35 * spin}
                />
              );
            })}
          </Svg>
          <Cut name="bike" />
        </Shot>
      </div>
      <Svg>
        {/* the height, measured */}
        <Draw d="M 1000 1742 L 1000 640" p={ruler} stroke={C.teal} width={7} />
        {Array.from({ length: 19 }, (_, i) => {
          const y = 1742 - i * 60;
          const q = clamp((ruler * 1102 - i * 60) / 40);
          return q > 0 ? <line key={i} x1={1000} y1={y} x2={1000 - (i % 5 === 0 ? 40 : 22) * q} y2={y} stroke={C.teal} strokeWidth={6} strokeLinecap="round" /> : null;
        })}
        {ruler > 0.98 && <Head x={1000} y={640} a={-90} color={C.teal} s={30} />}
        <Draw d="M 300 700 L 120 1740" p={look} stroke={C.teal} width={6} dash="14 12" />
        {look > 0.95 && (
          <text x={150} y={1660} fontFamily={CAIRO} fontWeight={900} fontSize={120} fill={C.coral} stroke={C.ink} strokeWidth={4} transform={`rotate(-10 150 1660)`}>
            ؟
          </text>
        )}
      </Svg>
      <Tag text="الارتفاع: مقلق" start={t.sub + 22} x={850} y={700} size={40} latin={false} />
      <TextBlock n={8} t={t} title="دراجة بعجلة *عملاقة*" sub="إطلالة ممتازة… *نزول* *صعب*" align="right" titleSize={100} />
    </AbsoluteFill>
  );
};

// ---------- 9 massage ----------
const Gear: React.FC<{ x: number; y: number; r: number; a: number; s: number; fill?: string }> = ({ x, y, r, a, s, fill = C.white }) => {
  const teeth = 9;
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const ang = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.28;
    const ang2 = ang + Math.PI / (teeth * 2);
    d += `${i ? 'L' : 'M'} ${Math.cos(ang) * rr} ${Math.sin(ang) * rr} L ${Math.cos(ang2) * rr} ${Math.sin(ang2) * rr} `;
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d={`${d} Z`} fill={fill} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <circle r={r * 0.36} fill={C.white} stroke={C.ink} strokeWidth={7} />
    </g>
  );
};

export const S9: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s9');
  const enter = pop(f, -4, 11, 0.75);
  const push = logMix(prog(f, 0, t.end), 1, 1.05);
  const shaking = f > t.gears && f < t.regret + 30 ? 1 : 0;
  const jx = shaking * (Math.sin(f * 2.3) * 2.2);
  const jy = shaking * (Math.cos(f * 2.9) * 1.8);
  const fillIn = easeOut(prog(f, t.sub, 30));
  const panic = f > t.gears ? clamp((f - t.gears) / 6) : 0;
  const level = mix(panic, fillIn, 0.5 + 0.32 * Math.sin(f * 0.8) + 0.12 * Math.sin(f * 2.1));
  const meter = pop(f, t.title + 12, 8);
  const gp = pop(f, t.gears, 8);
  const strength = 1 + panic;
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '640px 1300px', transform: `scale(${push})` }}>
        <BigNum n={9} start={-6} x={520} y={250} dy={30 * prog(f, 0, t.end)} />
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${jx}px, ${jy + (1 - enter) * 300}px)` }}>
          <Shot name="massage" s={1.2} x={-29} y={-54}>
            <Svg w={941} h={1672}>
              <Waves x={318} y={1110} f={f} start={t.title} a0={150} a1={235} r0={50} step={22 * strength} width={6} speed={0.08 * strength} />
              <Waves x={800} y={1128} f={f} start={t.title} a0={-55} a1={30} r0={50} step={22 * strength} width={6} speed={0.08 * strength} />
            </Svg>
          </Shot>
        </div>
        <Svg>
          {gp > 0 && <Gear x={120} y={985} r={44} a={f * 6} s={gp} fill={C.teal} />}
          {gp > 0 && <Gear x={212} y={905} r={30} a={-f * 9 + 10} s={pop(f, t.gears + 4, 8)} />}
        </Svg>
      </AbsoluteFill>
      {/* the relax meter: fills, then loses its nerve when the gears start */}
      {meter > 0 && (
        <div style={{ position: 'absolute', left: 80, top: 650, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${meter})`, transformOrigin: '0 50%' }}>
          <div style={{ fontFamily: CAIRO, fontWeight: 900, fontSize: 42, color: C.teal, letterSpacing: '0.04em' }}>{panic > 0.5 ? 'RELAX?' : 'RELAX'}</div>
          <div style={{ width: 330, height: 50, border: `7px solid ${C.ink}`, borderRadius: 16, overflow: 'hidden', background: C.white }}>
            <div style={{ width: `${clamp(level) * 100}%`, height: '100%', background: panic > 0.5 ? C.coral : C.gold }} />
          </div>
        </div>
      )}
      <TextBlock n={9} t={t} title="تدليك *آلي*" sub="استرخاء مع أصوات *ميكانيكية*" align="left" />
    </AbsoluteFill>
  );
};

// ---------- 10 reading machine ----------
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s10');
  const enter = pop(f, -4, 11, 0.75);
  const glow = easeInOut(prog(f, t.title, 50));
  const dive = prog(f, t.accent + 12, t.end - t.accent - 12);
  const zoom = dive > 0 ? logScale(1, 3.2, Math.pow(dive, 2)) : 1;
  const idle = live(f, { drift: 3, push: 0, roll: 0.05, seed: 10 });
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '736px 1110px', transform: `scale(${zoom})` }}>
        <BigNum n={10} start={-6} x={-40} y={300} size={900} dx={30 * prog(f, 0, t.end)} />
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${idle.x}px, ${idle.y + (1 - enter) * 300}px)` }}>
          <Shot name="reader" s={1.2} x={-24} y={-54} hide>
            {/* the lamp comes up slowly: a warm pool behind the drawing */}
            <div style={{ position: 'absolute', left: 575 - 330, top: 800 - 300, width: 660, height: 660, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(245,197,24,0.6), rgba(245,197,24,0.18) 55%, rgba(245,197,24,0))', opacity: glow }} />
            <Cut name="reader" />
            <div style={{ position: 'absolute', left: 575 - 70, top: 790 - 30, width: 140, height: 70, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,250,220,0.95), rgba(255,240,170,0))', opacity: glow }} />
            <Svg w={941} h={1672}>
              <Waves x={500} y={985} f={f} start={t.title + 26} a0={150} a1={215} r0={40} step={26} width={7} color={C.coral} speed={0.07} />
            </Svg>
          </Shot>
        </div>
        <Tag text="AUTO-READ" start={t.sub} x={830} y={770} rotate={4} />
      </AbsoluteFill>
      <div style={{ opacity: 1 - prog(f, t.accent + 12, 10) }}>
        <TextBlock n={10} t={t} title="قارئ كتاب | *بلا* *يدين*" sub="الكتاب يقرأ… وأنت *تتمدد*" align="right" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- ending ----------
const Hand: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* a cartoon pointing hand, finger to the upper left */}
    <path
      d="M 0 0 L -86 -62 C -100 -72 -88 -94 -70 -86 L 4 -40 C 8 -60 30 -66 44 -54 C 56 -66 78 -64 86 -48 C 100 -56 120 -48 122 -30 C 140 -26 150 -6 140 12 L 120 70 C 110 96 84 110 56 106 L 20 100 C 0 96 -12 80 -10 60 Z"
      fill={C.white}
      stroke={C.ink}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <path d="M 44 -54 L 38 -24 M 86 -48 L 76 -18 M 122 -30 L 110 -4" stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none" />
    <path d="M 20 100 L 10 150 L 80 160 L 56 106" fill={C.coral} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
  </g>
);

export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('outro');
  const back = easeInOut(prog(f, 0, 16));
  const pull = 1;
  const blur = 0;
  const wide = easeInOut(prog(f, t.end1 - 8, 24));
  const rx = 445;
  const ry = 690;
  const spin = f * mix(wide, 0.011, 0.006);
  // for the call to follow the ring opens into two arcs, above and below the words, each sticker to its nearest slot
  const fw = t.end1 - 8;
  const thW = (i: number) => (i / 10) * Math.PI * 2 + fw * 0.011;
  const byHeight = ORDER.map((_, i) => i).sort((a, b) => Math.cos(thW(b)) - Math.cos(thW(a)));
  const row = (ids: number[]) => ids.sort((a, b) => Math.sin(thW(a)) - Math.sin(thW(b)));
  const SLOT: Record<number, { x: number; y: number; r: number }> = {};
  row(byHeight.slice(0, 5)).forEach((i, k) => (SLOT[i] = { x: 540 + (k - 2) * 205, y: 318 + 22 * (k - 2) ** 2, r: (k - 2) * 5 }));
  row(byHeight.slice(5)).forEach((i, k) => (SLOT[i] = { x: 540 + (k - 2) * 205, y: 1690 - 22 * (k - 2) ** 2, r: -(k - 2) * 5 }));
  const gone1 = easeInOut(prog(f, t.end1 - 8, 8));
  const swap = easeInOut(prog(f, t.follow - 4, 6));
  const btn = pop(f, t.follow, 8);
  const pulse = (s: number) => (f > s ? 0.12 * Math.sin(clamp((f - s) / 10) * Math.PI) : 0);
  const p1 = t.follow + 20;
  const p2 = t.follow + 44;
  const bs = btn * (1 + pulse(p1) + pulse(p2));
  const hand = easeOut(prog(f, t.follow + 6, 14));
  const tap = 14 * (Math.sin(clamp((f - p1 + 2) / 10) * Math.PI) * (f > p1 - 2 ? 1 : 0) + Math.sin(clamp((f - p2 + 2) / 10) * Math.PI) * (f > p2 - 2 ? 1 : 0));
  const idle = live(f, { drift: 3, push: 0.004, roll: 0, seed: 12 });
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '540px 1010px', transform: `scale(${pull})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        {/* the ten inventions orbit the ending */}
        {ORDER.map((name, i) => {
          const th = (i / 10) * Math.PI * 2 + spin;
          const near = (1 - Math.cos(th)) / 2;
          const hero = i === 9;
          const p = hero ? 1 : pop(f, 4 + i * 2, 9, 0.75);
          const size = 236;
          const sx = 540 + rx * Math.sin(th) * p;
          const sy = 1010 - ry * Math.cos(th) * p;
          const bob = 7 * Math.sin(f / 15 + i * 1.3);
          const x = mix(wide, hero ? mix(back, 112, sx) : sx, SLOT[i].x);
          const y = mix(wide, hero ? mix(back, 1798, sy) : sy, SLOT[i].y + bob);
          const rot = mix(wide, 8 * Math.sin(th) * (hero ? back : 1), SLOT[i].r);
          const scale = mix(wide, (0.72 + 0.3 * near) * mix(clamp(p, 0, 1.1), 0.3, 1), 0.74);
          const grow = hero ? logScale(21.3, 1, back) : 1;
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                zIndex: hero && back < 0.9 ? 15 : Math.round(near * 10),
                transform: `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${rot}deg) scale(${grow * scale})`,
              }}
            >
              <Sticker name={name} n={i + 1} size={size} />
            </div>
          );
        })}
        <div style={{ position: 'absolute', inset: 0, zIndex: 20, transform: idle.transform }}>
          {/* 1: the smartest invention? you. */}
          <div style={{ position: 'absolute', top: 770, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1 - 0.4 * gone1})`, opacity: 1 - gone1 }}>
            <Words text="الاختراع الأذكى؟" start={t.smart + 6} size={82} align="center" depth={5} width={900} />
            <Words text="*أنت!*" start={t.you} size={270} align="center" depth={9} style={{ marginTop: -30 }} />
          </div>
          {f >= t.you && f < t.end1 + 8 && (
            <Svg>
              {Array.from({ length: 7 }, (_, i) => {
                const a = (i / 7) * Math.PI * 2 - 0.4;
                const q = easeOut(prog(f, t.you + 2, 16));
                return <Sparkle key={i} x={540 + Math.cos(a) * (180 + 170 * q)} y={1080 + Math.sin(a) * (120 + 140 * q)} s={26 * (1 - q * 0.6) * pop(f, t.you + i, 6)} rot={f * 3 + i * 20} />;
              })}
            </Svg>
          )}
          {/* 2: you reached the end */}
          {f >= t.end1 - 2 && (
            <div style={{ position: 'absolute', top: 760, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <Words text="وصلت *للنهاية؟*" start={t.end1} size={108} align="center" depth={5} width={940} />
              <div style={{ opacity: 1 - swap, transform: `scale(${1 - 0.2 * swap})`, height: 92 }}>
                <Words text="بدون جهاز يختصر الفيديو" start={t.noDevice} size={64} weight={700} gap={2} align="center" width={940} />
              </div>
              {f >= t.follow - 2 && (
                <div style={{ marginTop: -92 }}>
                  <Words text="تابع للمزيد من | الاختراعات الغريبة" start={t.follow} size={58} weight={700} gap={2} align="center" width={940} />
                </div>
              )}
            </div>
          )}
          {/* the follow button the next invention would press for you */}
          {btn > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 540 - 230,
                top: 1135,
                width: 460,
                height: 140,
                borderRadius: 70,
                background: C.coral,
                border: `9px solid ${C.ink}`,
                boxShadow: `9px 11px 0 ${C.ink}`,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 22,
                direction: 'rtl',
                transform: `scale(${bs})`,
                fontFamily: CAIRO,
                fontWeight: 900,
                fontSize: 74,
                color: C.white,
                lineHeight: 1,
              }}
            >
              <span style={{ paddingTop: 6 }}>متابعة</span>
              <span style={{ fontSize: 84, marginTop: -6 }}>+</span>
            </div>
          )}
          {hand > 0 && (
            <Svg>
              <Hand x={mix(hand, 1250, 915) - tap} y={mix(hand, 1420, 1208)} s={1.05} rot={-36} />
            </Svg>
          )}
          <div style={{ position: 'absolute', top: 1318, left: 160, right: 160 }}>
            <Words text="الاختراع القادم: | زر يتابع بدلًا منك… | بس اضغط *متابعة* بنفسك!" start={t.follow + 28} size={44} weight={700} gap={2} align="center" />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
