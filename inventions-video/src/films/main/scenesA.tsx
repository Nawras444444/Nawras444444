// Opening collage and scenes 1-5.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { clamp, live, logMix, logScale, mix } from '../../kit';
import { BigNum, C, CAIRO, Cut, Draw, easeInOut, easeOut, Head, meta, Name, pop, prog, Shot, Sparkle, Streaks, Svg, Tag, TextBlock, Waves, Words } from './lib';
import { local } from './timeline';

export const ORDER: Name[] = ['umbrella', 'skates', 'pages', 'cage', 'helmet', 'mirrors', 'feeder', 'bike', 'massage', 'reader'];
// square crop of each source (centre x, centre y, side) for the collage stickers
const CROP: Record<Name, [number, number, number]> = {
  umbrella: [470, 1060, 820],
  skates: [470, 1115, 1010],
  pages: [560, 1210, 860],
  cage: [470, 1265, 840],
  helmet: [600, 1150, 760],
  mirrors: [470, 1110, 900],
  feeder: [470, 1190, 900],
  bike: [440, 1110, 1130],
  massage: [470, 1190, 940],
  reader: [470, 1150, 930],
};

/** One invention as a paper sticker: white card, ink border, its number in a coral dot. */
export const Sticker: React.FC<{ name: Name; n: number; size: number; numberAt?: number }> = ({ name, n, size, numberAt = -99 }) => {
  const f = useCurrentFrame();
  const [cx, cy, side] = CROP[name];
  const k = (size - 12) / side;
  const m = meta(name);
  const np = pop(f, numberAt, 6);
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: size * 0.08, background: C.white, border: `6px solid ${C.ink}`, boxShadow: `6px 9px 0 rgba(21,23,26,0.16)`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: m.W, height: m.H, transformOrigin: '0 0', transform: `scale(${k}) translate(${-(cx - side / 2)}px, ${-(cy - side / 2)}px)` }}>
          <Cut name={name} />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: -16,
          top: -16,
          width: size * 0.2,
          height: size * 0.2,
          borderRadius: '50%',
          background: C.coral,
          border: `5px solid ${C.ink}`,
          color: C.white,
          fontFamily: CAIRO,
          fontWeight: 900,
          fontSize: size * (n > 9 ? 0.085 : 0.11),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          lineHeight: 1,
          transform: `scale(${np})`,
        }}
      >
        {n}
      </div>
    </div>
  );
};

// collage slots, in reading order (right to left, top to bottom): centre x, centre y, size, rotation
const SLOTS: [number, number, number, number][] = [
  [868, 1012, 300, -5],
  [540, 992, 318, 3],
  [212, 1012, 300, -4],
  [908, 1296, 236, 5],
  [661, 1306, 236, -3],
  [414, 1296, 236, 6],
  [168, 1306, 236, -5],
  [868, 1586, 300, 4],
  [540, 1600, 310, -4],
  [212, 1586, 300, 3],
];
// the counter of the "0" in "10": the zoom flies through it into scene 1
export const ZERO = { x: 438, y: 399 };

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('intro');
  const push = logMix(easeInOut(prog(f, 0, t.zoom)), 1, 1.06);
  const tilt = mix(easeOut(prog(f, 0, 110)), 7, 0);
  const zp = prog(f, t.zoom, t.end - t.zoom);
  const zoom = zp > 0 ? logScale(1, 90, Math.pow(zp, 2.2)) : 1;
  const tenP = pop(f, 5, 8);
  const tenGrow = f > t.zoom - 22 ? 1 + 0.06 * easeInOut(prog(f, t.zoom - 22, 22)) : 1;
  return (
    <AbsoluteFill style={{ background: C.white, perspective: 1800 }}>
      <AbsoluteFill style={{ transformOrigin: `${ZERO.x}px ${ZERO.y}px`, transform: `scale(${zoom})` }}>
        <AbsoluteFill style={{ transformOrigin: `${ZERO.x}px ${ZERO.y}px`, transform: `scale(${push}) rotateX(${tilt}deg)` }}>
          {/* title */}
          <div style={{ position: 'absolute', top: 205, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ direction: 'rtl', display: 'flex', alignItems: 'baseline', gap: 34, fontFamily: CAIRO, fontWeight: 900 }}>
              <Words text="أغبى" start={-4} size={156} depth={6} />
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 300,
                  lineHeight: 1.1,
                  color: C.coral,
                  textShadow: Array.from({ length: 8 }, (_, i) => `${(i + 1) * 0.7}px ${i + 1}px 0 ${C.coralDeep}`).join(', '),
                  transform: `scale(${mix(tenP, 0.2, 1) * tenGrow}) rotate(${(1 - tenP) * -18}deg)`,
                  opacity: clamp((f - 5) / 3),
                  direction: 'ltr',
                }}
              >
                10
              </span>
            </div>
            <Words text="اختراعات" start={11} size={156} depth={6} style={{ marginTop: -40 }} />
            <Words text="أفكار كان ممكن تبقى في الدرج" start={t.sub - 4} size={62} weight={700} gap={2} align="center" style={{ marginTop: 6 }} />
          </div>
          {/* marker ring around the 10 and three emphasis strokes */}
          <Svg>
            <Draw d="M 588 392 C 590 250 150 236 150 384 C 150 530 584 540 590 378 C 592 320 540 286 466 276" p={easeInOut(prog(f, 30, 20))} stroke={C.coral} width={10} />
            {[0, 1, 2].map((i) => {
              const a = (-150 + i * 30) * (Math.PI / 180);
              const p = easeOut(prog(f, 9 + i, 8));
              const r0 = 200;
              const r1 = r0 + 70 * p;
              return p > 0 ? <line key={i} x1={365 + Math.cos(a) * r0} y1={385 + Math.sin(a) * r0} x2={365 + Math.cos(a) * r1} y2={385 + Math.sin(a) * r1} stroke={C.ink} strokeWidth={9} strokeLinecap="round" opacity={1 - prog(f, 26, 10)} /> : null;
            })}
          </Svg>
          {/* collage */}
          <AbsoluteFill style={{ transformOrigin: '540px 1300px', transform: `scale(${1 + 0.03 * easeInOut(prog(f, 0, t.zoom))})` }}>
            {ORDER.map((name, i) => {
              const [x, y, size, rot] = SLOTS[i];
              const s = -7 + i * 5;
              const p = pop(f, s, 10, 0.7);
              const vx = x - 540;
              const vy = y - 1250;
              const len = Math.hypot(vx, vy) || 1;
              const off = (1 - p) * 1500;
              const ox = (vx / len) * off;
              const oy = (vy / len) * off;
              const idle = live(f, { drift: 3, push: 0, roll: 0.25, seed: i + 3 });
              const flying = p > 0.02 && p < 0.92;
              return (
                <React.Fragment key={name}>
                  {flying && (
                    <Svg>
                      {[-1, 0, 1].map((j) => {
                        const nx = -vy / len;
                        const ny = vx / len;
                        const bx = x + ox + (vx / len) * (size * 0.62) + nx * j * size * 0.3;
                        const by = y + oy + (vy / len) * (size * 0.62) + ny * j * size * 0.3;
                        return <line key={j} x1={bx} y1={by} x2={bx + (vx / len) * 120} y2={by + (vy / len) * 120} stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={0.8} />;
                      })}
                    </Svg>
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      transform: `translate(${x + ox - size / 2 + idle.x}px, ${y + oy - size / 2 + idle.y}px) rotate(${rot + (1 - p) * (i % 2 ? 30 : -30) + idle.rotate}deg) scale(${mix(clamp(p, 0, 1.2), 0.55, 1)})`,
                      opacity: clamp((f - s) / 2),
                    }}
                  >
                    <Sticker name={name} n={i + 1} size={size} numberAt={s + 8} />
                  </div>
                </React.Fragment>
              );
            })}
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 1 umbrella ----------
const UMB = 'polygon(0px 600px, 941px 600px, 941px 1095px, 652px 1095px, 645px 1022px, 618px 978px, 552px 955px, 483px 948px, 415px 955px, 350px 970px, 306px 1004px, 290px 1050px, 280px 1095px, 0px 1095px)';
const UMB_BASE =
  'polygon(0px 1095px, 280px 1095px, 290px 1050px, 306px 1004px, 350px 970px, 415px 955px, 483px 948px, 552px 955px, 618px 978px, 645px 1022px, 652px 1095px, 941px 1095px, 941px 1672px, 0px 1672px)';

const Gust: React.FC<{ f: number; start: number; y: number; len: number; speed: number; seed: number }> = ({ f, start, y, len, speed, seed }) => {
  const t = f - start;
  if (t < 0) return null;
  const x = 1180 - t * speed;
  const d = `M ${x} ${y} c ${len * 0.25} -26 ${len * 0.5} 22 ${len * 0.75} -4 c ${len * 0.12} -12 ${len * 0.2} -40 ${len * 0.1} -50 c -14 -12 -36 2 -26 22`;
  const p = clamp(t / 10);
  const o = 1 - clamp((t - 22 - seed * 3) / 10);
  return <Draw d={d} p={p} width={8} opacity={o} />;
};

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s1');
  const push = logMix(prog(f, -10, t.end), 1, 1.055);
  const enter = pop(f, 0, 10, 0.75);
  const windy = easeInOut(prog(f, t.accent, 30));
  const amp = 5 + 3 * windy;
  const ang = amp * Math.sin(f / (9 - 3 * windy)) * clamp(f / 12);
  const gust = easeInOut(prog(f, t.wind, 16));
  const idle = live(f, { drift: 4, push: 0, roll: 0.08, seed: 11 });
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '540px 1150px', transform: `translateX(${-110 * gust}px) skewX(${6 * gust}deg) scale(${push})` }}>
        <BigNum n={1} start={0} x={-40} y={60} dx={-30 * prog(f, 0, t.end)} />
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(f / 4), transform: `translate(${idle.x}px, ${idle.y + (1 - enter) * 260}px)` }}>
          <Shot name="umbrella" s={1.2} x={-24} y={-56} hide>
            <Cut name="umbrella" clip={UMB_BASE} />
            <div style={{ position: 'absolute', inset: 0, transformOrigin: '483px 960px', transform: `rotate(${ang}deg)` }}>
              <Cut name="umbrella" clip={UMB} />
            </div>
          </Shot>
        </div>
        <Svg>
          {/* curved arrow riding round the canopy */}
          <Draw d="M 930 905 C 900 700 640 640 470 668 C 330 690 200 760 150 880" p={easeInOut(prog(f, t.title + 16, 18))} stroke={C.coral} width={10} />
          {f > t.title + 32 && <Head x={150} y={880} a={118} s={34} color={C.coral} o={easeOut(prog(f, t.title + 32, 6))} />}
          {[0, 1, 2, 3].map((i) => (
            <Gust key={i} f={f} start={t.sub + 24 + i * 9} y={720 + i * 58} len={260} speed={30} seed={i} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <Gust key={`g${i}`} f={f} start={t.accent + 6 + i * 6} y={640 + i * 70} len={330} speed={44} seed={i} />
          ))}
          <Streaks f={f} start={t.wind - 2} x={0} y={560} w={1080} h={700} n={9} angle={180} speed={60} width={8} />
        </Svg>
        <Tag text="WIND?" start={t.accent + 10} x={215} y={790} rotate={-6} />
        <TextBlock n={1} t={t} title="مظلة… | فوق *راسك!*" sub="يدين حرتين، *ورياح* غير مضمونة" align="right" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 2 skates ----------
const WHEELS: [number, number][] = [
  [48, 1552],
  [146, 1558],
  [254, 1534],
  [516, 1592],
  [612, 1602],
  [722, 1604],
  [782, 1596],
];

const Gauge: React.FC<{ f: number; start: number; swing: number; x: number; y: number }> = ({ f, start, swing, x, y }) => {
  const p = pop(f, start, 8, 0.7);
  if (p <= 0) return null;
  const r = 110;
  const needle = mix(easeOut(prog(f, swing, 16)), -82, 70) + (f > swing + 14 ? Math.sin(f * 1.9) * 5 + Math.sin(f * 3.1) * 2 : 0);
  const arc = (a0: number, a1: number, rr: number) => {
    const p0 = [x + rr * Math.cos(((a0 - 90) * Math.PI) / 180), y + rr * Math.sin(((a0 - 90) * Math.PI) / 180)];
    const p1 = [x + rr * Math.cos(((a1 - 90) * Math.PI) / 180), y + rr * Math.sin(((a1 - 90) * Math.PI) / 180)];
    return `M ${p0[0]} ${p0[1]} A ${rr} ${rr} 0 0 1 ${p1[0]} ${p1[1]}`;
  };
  const na = ((needle - 90) * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`}>
      <path d={`${arc(-90, 90, r)} L ${x + r} ${y + 26} L ${x - r} ${y + 26} Z`} fill={C.white} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={arc(-78, 20, r - 22)} fill="none" stroke={C.teal} strokeWidth={14} />
      <path d={arc(24, 78, r - 22)} fill="none" stroke={C.coral} strokeWidth={14} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = ((-90 + i * 30 - 90) * Math.PI) / 180;
        return <line key={i} x1={x + Math.cos(a) * (r - 40)} y1={y + Math.sin(a) * (r - 40)} x2={x + Math.cos(a) * (r - 52)} y2={y + Math.sin(a) * (r - 52)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={x + Math.cos(na) * (r - 30)} y2={y + Math.sin(na) * (r - 30)} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle cx={x} cy={y} r={13} fill={C.coral} stroke={C.ink} strokeWidth={5} />
    </g>
  );
};

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s2');
  const enter = pop(f, -4, 10, 0.75);
  const drift = mix(easeInOut(prog(f, 0, t.end)), -10, 40);
  const bob = Math.sin(f * 0.35) * 3 * clamp((f - t.title) / 10);
  const wb = f > t.wobble ? 3.2 * Math.sin((f - t.wobble) * 0.55) * Math.exp(-(f - t.wobble) / 16) : 0;
  const rolling = clamp((f - t.title) / 8);
  const warn = pop(f, t.accent, 7);
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <BigNum n={2} start={-6} x={330} y={80} dx={-50 * prog(f, 0, t.end)} />
      <Svg>
        {/* ground line, its dashes running back as he rolls forward */}
        <Draw d="M 1080 1704 L 0 1704" p={easeOut(prog(f, -2, 14))} width={6} dash="70 30" />
        <g opacity={rolling}>
          <Streaks f={f} start={t.title} x={-80} y={1440} w={420} h={220} n={5} angle={180} speed={40} width={7} />
        </g>
      </Svg>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${drift}px, ${bob + (1 - enter) * 300}px)` }}>
        <Shot name="skates" s={0.92} x={-60} y={186} extra={`rotate(${wb}deg)`}>
          <Svg w={941} h={1672}>
            {WHEELS.map(([wx, wy], i) => {
              const a = f * 26 + i * 40;
              return (
                <g key={i} transform={`rotate(${a} ${wx} ${wy})`} opacity={0.75 * rolling}>
                  <line x1={wx - 17} y1={wy} x2={wx + 17} y2={wy} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
                  <line x1={wx} y1={wy - 17} x2={wx} y2={wy + 17} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
                  <path d={`M ${wx + 22} ${wy} A 22 22 0 0 1 ${wx} ${wy + 22}`} fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" />
                </g>
              );
            })}
          </Svg>
        </Shot>
      </div>
      <Svg>
        <Gauge f={f} start={t.title + 12} swing={t.sub} x={930} y={1080} />
        {warn > 0 && (
          <g transform={`translate(930 900) rotate(${Math.sin(f * 0.4) * 6}) scale(${warn})`}>
            <path d="M 0 -62 L 62 46 L -62 46 Z" fill={C.coral} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
            <text x={0} y={36} textAnchor="middle" fontFamily={CAIRO} fontWeight={900} fontSize={76} fill={C.white}>
              !
            </text>
          </g>
        )}
      </Svg>
      <TextBlock n={2} t={t} title="حذاء *بعجلات*" sub="السرعة موجودة… *الفرامل؟*" align="right" />
    </AbsoluteFill>
  );
};

// ---------- 3 page turner ----------
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s3');
  const enter = pop(f, 0, 10, 0.72);
  const img = pop(f, 0, 11, 0.8);
  const push = logMix(easeInOut(prog(f, 18, t.end - 18)), 1, 1.13);
  const flips = [t.title + 8, t.sub - 6, t.accent + 4];
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '700px 1080px', transform: `scale(${push})` }}>
        <BigNum n={3} start={0} x={-30} y={420} size={900} dy={-30 * prog(f, 0, t.end)} />
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 640,
            width: 940,
            height: 1000,
            boxSizing: 'border-box',
            border: `8px solid ${C.ink}`,
            borderRadius: 40,
            overflow: 'hidden',
            background: '#FFF3DA',
            boxShadow: `10px 14px 0 rgba(21,23,26,0.14)`,
            transformOrigin: '50% 100%',
            transform: `scale(${mix(enter, 0.82, 1)})`,
            opacity: clamp(f / 4),
          }}
        >
          {/* the reading corner: a window and a shelf */}
          <Svg w={924} h={984}>
            <rect x={70} y={60} width={250} height={290} rx={10} fill="#DFF2F3" stroke={C.ink} strokeWidth={7} />
            <line x1={195} y1={60} x2={195} y2={350} stroke={C.ink} strokeWidth={6} />
            <line x1={70} y1={205} x2={320} y2={205} stroke={C.ink} strokeWidth={6} />
            <path d="M 104 92 L 150 92" stroke={C.white} strokeWidth={10} strokeLinecap="round" />
            <line x1={560} y1={150} x2={860} y2={150} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <rect x={590} y={78} width={30} height={72} fill={C.teal} stroke={C.ink} strokeWidth={5} />
            <rect x={624} y={92} width={26} height={58} fill={C.gold} stroke={C.ink} strokeWidth={5} />
            <rect x={654} y={70} width={34} height={80} fill={C.coral} stroke={C.ink} strokeWidth={5} />
            <rect x={700} y={104} width={60} height={46} rx={8} fill={C.white} stroke={C.ink} strokeWidth={5} />
          </Svg>
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - img) * 160}px)` }}>
            <Shot name="pages" s={1} x={-8} y={-687}>
              <Waves x={545} y={872} f={f} start={t.title} a0={-170} a1={-100} r0={60} step={26} width={6} />
              {/* pages turning, one by one, about the spine */}
              <div style={{ position: 'absolute', left: 584, top: 978, width: 210, height: 236, perspective: 650 }}>
                {flips.map((s, i) => {
                  const p = easeInOut(prog(f, s, 18));
                  if (p <= 0 || p >= 1) return null;
                  const a = -180 * p;
                  const shade = Math.abs(Math.sin(p * Math.PI));
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        transformOrigin: '0% 50%',
                        transform: `rotateY(${a}deg) skewY(${-2 + 6 * shade}deg)`,
                        background: `linear-gradient(90deg, rgba(0,0,0,${0.12 * shade}), #FBF3E2 30%, #F4E6C8)`,
                        border: `4px solid ${C.ink}`,
                        borderRadius: '2px 18px 6px 2px',
                        boxSizing: 'border-box',
                        padding: '26px 18px',
                      }}
                    >
                      {Array.from({ length: 9 }, (_, j) => (
                        <div key={j} style={{ height: 4, margin: '0 0 15px', background: 'rgba(21,23,26,0.35)', width: j === 8 ? '60%' : '100%' }} />
                      ))}
                    </div>
                  );
                })}
              </div>
            </Shot>
          </div>
        </div>
        <Tag text="AUTO" start={t.title + 22} x={858} y={770} rotate={4} />
      </AbsoluteFill>
      <TextBlock n={3} t={t} title="تقليب الصفحات *آليًا*" sub="إصبعك أخذ *إجازة*" align="right" titleSize={96} typeOn />
    </AbsoluteFill>
  );
};

// ---------- 4 cage ----------
const Lock: React.FC<{ f: number; start: number; close: number; x: number; y: number }> = ({ f, start, close, x, y }) => {
  const p = pop(f, start, 7);
  if (p <= 0) return null;
  const c = easeOut(prog(f, close, 4));
  const kick = f > close ? 1 + 0.12 * Math.exp(-(f - close) / 4) * Math.cos((f - close) * 0.9) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${p * kick})`}>
      <path d={`M -28 ${-6 - 26 * (1 - c)} L -28 -40 A 28 28 0 0 1 28 -40 L 28 ${-6 - 4 * (1 - c)}`} fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" transform={`rotate(${(1 - c) * 18} 28 -40)`} />
      <rect x={-46} y={-12} width={92} height={74} rx={14} fill={C.gold} stroke={C.ink} strokeWidth={8} />
      <circle cx={0} cy={18} r={9} fill={C.ink} />
      <rect x={-4} y={20} width={8} height={22} rx={3} fill={C.ink} />
      {f > close &&
        [0, 1, 2, 3].map((i) => {
          const a = (-150 + i * 40) * (Math.PI / 180);
          const q = easeOut(prog(f, close, 8));
          return <line key={i} x1={Math.cos(a) * 80} y1={10 + Math.sin(a) * 80} x2={Math.cos(a) * (80 + 40 * q)} y2={10 + Math.sin(a) * (80 + 40 * q)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={1 - prog(f, close + 8, 8)} />;
        })}
    </g>
  );
};

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s4');
  const e = easeOut(prog(f, 0, 110));
  const push = logMix(prog(f, 40, t.end - 40), 1, 1.07);
  const lockBump = f > t.sub ? 1 + 0.012 * Math.exp(-(f - t.sub) / 6) * Math.cos((f - t.sub) * 0.8) : 1;
  const lines = easeInOut(prog(f, -2, 32));
  const fill = easeInOut(prog(f, 24, 30));
  const m = meta('cage');
  const idle = live(f, { drift: 3, push: 0, roll: 0.05, seed: 4 });
  const hud = ['السقوط: 0%', 'الهروب: 0%', 'الراحة: ؟'];
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden', perspective: 1600 }}>
      <AbsoluteFill style={{ transformOrigin: '540px 1300px', transform: `translateY(${mix(e, -110, 0)}px) rotateX(${mix(e, 10, 0)}deg) scale(${push})` }}>
        <BigNum n={4} start={-6} x={560} y={240} size={1000} dy={40 * prog(f, 0, t.end)} />
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 1700px', transform: `translate(${idle.x}px, ${idle.y}px) scale(${lockBump})` }}>
          <Shot name="cage" s={1.2} x={-24} y={-55} hide>
            <Cut name="cage" style={{ clipPath: `inset(${(1 - fill) * 100}% 0 0 0)` }} />
            <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${(1 - lines) * 100}% 0 0 0)`, opacity: 1 - prog(f, 52, 12) }}>
              <Img src={staticFile('img/cage-lines.png')} style={{ position: 'absolute', left: m.x0, top: m.y0, width: m.w, height: m.h }} />
            </div>
          </Shot>
        </div>
        <Svg>
          <Lock f={f} start={t.title + 20} close={t.sub} x={812} y={1500} />
          {hud.map((_, i) => {
            const s = t.accent + i * 8;
            const p = easeOut(prog(f, s, 10));
            return p > 0 ? <Draw key={i} d={`M ${400} ${840 + i * 74} L ${470 + i * 30} ${1060 + i * 30}`} p={p} stroke={C.teal} width={5} dash="12 10" /> : null;
          })}
        </Svg>
        {hud.map((h, i) => (
          <Tag key={h} text={h} start={t.accent + i * 8} x={250} y={840 + i * 74} size={38} latin={false} />
        ))}
      </AbsoluteFill>
      <TextBlock n={4} t={t} title="*قفص* فوق السرير" sub="نوم آمن… ومظهر *غير* *مطمئن*" align="center" />
    </AbsoluteFill>
  );
};

// ---------- 5 hair helmet ----------
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const t = local('s5');
  const enter = pop(f, -4, 11, 0.75);
  const pull = logMix(easeOut(prog(f, 0, 100)), 1.1, 1);
  const idle = live(f, { drift: 3, push: 0, roll: 0.06, seed: 9 });
  const sweep = (s: number) => mix(easeInOut(prog(f, s, 26)), -0.4, 1.4);
  const sw1 = sweep(t.title + 10);
  const sw2 = sweep(t.accent - 4);
  const g = f * 0.05;
  const spark = pop(f, t.accent, 7);
  const bubble = pop(f, t.dream + 8, 9);
  const scribble = easeInOut(prog(f, t.dream + 14, 26));
  return (
    <AbsoluteFill style={{ background: C.white, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: '709px 1024px', transform: `scale(${pull})` }}>
        <BigNum n={5} start={-6} x={-60} y={360} size={1000} dx={30 * prog(f, 0, t.end)} />
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${idle.x}px, ${idle.y + (1 - enter) * 320}px)` }}>
          <Shot name="helmet" s={1.3} x={-71} y={-224}>
            {/* gold highlight sweeping the dome, and two glints riding its rim */}
            <div style={{ position: 'absolute', inset: 0, clipPath: 'ellipse(256px 196px at 600px 1004px)' }}>
              {[sw1, sw2].map((s, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 340 + s * 520 - 90,
                    top: 760,
                    width: 120,
                    height: 420,
                    transform: 'rotate(22deg)',
                    background: 'linear-gradient(90deg, rgba(245,197,24,0), rgba(245,197,24,0.55), rgba(255,255,255,0.9), rgba(245,197,24,0.5), rgba(245,197,24,0))',
                  }}
                />
              ))}
            </div>
            <Svg w={941} h={1672}>
              {[0, Math.PI * 0.18].map((o, i) => {
                const a0 = Math.PI * 1.12 + Math.sin(g + o) * 0.32;
                const a1 = a0 + 0.22;
                const p0 = [600 + 236 * Math.cos(a0), 1004 + 176 * Math.sin(a0)];
                const p1 = [600 + 236 * Math.cos(a1), 1004 + 176 * Math.sin(a1)];
                return <path key={i} d={`M ${p0[0]} ${p0[1]} A 236 176 0 0 1 ${p1[0]} ${p1[1]}`} stroke={C.white} strokeWidth={12 - i * 4} strokeLinecap="round" fill="none" opacity={0.95} />;
              })}
              {spark > 0 && <Sparkle x={810} y={850} s={46 * spark} rot={f * 2} />}
              {spark > 0 && <Sparkle x={395} y={880} s={26 * pop(f, t.accent + 5, 7)} rot={-f * 3} />}
            </Svg>
          </Shot>
        </div>
        {/* the messy dream */}
        {bubble > 0 && (
          <Svg>
            <g transform={`translate(205 1235) scale(${bubble}) translate(-205 -1235)`}>
              <circle cx={330} cy={1365} r={14} fill={C.white} stroke={C.ink} strokeWidth={6} />
              <circle cx={300} cy={1325} r={22} fill={C.white} stroke={C.ink} strokeWidth={6} />
              <path d="M 80 1240 C 40 1180 100 1120 150 1140 C 170 1090 250 1090 270 1135 C 330 1120 370 1180 340 1225 C 380 1270 320 1320 270 1300 C 240 1340 160 1340 140 1300 C 90 1320 40 1280 80 1240 Z" fill={C.white} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
              <Draw d="M 120 1230 C 150 1160 190 1290 220 1200 C 240 1150 280 1260 230 1270 C 180 1280 160 1180 260 1190 C 310 1196 300 1250 250 1230" p={scribble} stroke={C.coral} width={7} />
            </g>
          </Svg>
        )}
        <Tag text="STYLE: 100%" start={t.accent + 4} x={215} y={945} color={C.gold} ink={C.ink} rotate={-5} size={38} />
      </AbsoluteFill>
      <TextBlock n={5} t={t} title="خوذة *للشعر* | أثناء النوم" sub="حتى الأحلام لازم تكون *مرتبة*" align="center" />
    </AbsoluteFill>
  );
};
