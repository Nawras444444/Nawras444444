import React from "react";
import { AbsoluteFill, Img, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Box,
  C,
  Camera,
  FULL,
  Glow,
  Overlay,
  ShotImage,
  TextReveal,
  dash,
  easeInOut,
  easeOut,
  ip,
} from "./kit";

const IW = 941;
const IH = 1672;

/* ------------------------------------------------------------------ 1A */
// 1054x1493 artwork, letterboxed into 9:16 with a blurred extension of itself.
const S1W = 1054;
const S1H = 1493;
const S1BOX: Box = { x: 0, y: 195, w: 1080, h: 1530 };

export const Shot1A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s01.png";
  const pulse = 0.7 + 0.25 * (0.5 + 0.5 * Math.sin(f * 0.22));
  const line = ip(f, [0, 30], [0, 1], easeOut);
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1, 1.06]} origin="50% 55%">
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            left: -200,
            top: -100,
            width: 1480,
            height: 2120,
            objectFit: "cover",
            filter: "blur(40px) brightness(0.42)",
          }}
        />
        <ShotImage
          src={src}
          box={S1BOX}
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 4%, black 94%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 4%, black 94%, transparent 100%)",
          }}
        />
        {/* overhead spotlight pulse */}
        <Glow iw={S1W} ih={S1H} box={S1BOX} x={527} y={820} rx={330} ry={380} opacity={pulse * 0.55} color="rgba(232,93,4,0.75)" />
        <Glow iw={S1W} ih={S1H} box={S1BOX} x={527} y={588} rx={150} ry={34} opacity={pulse} color="rgba(255,190,120,0.95)" />
        <Overlay iw={S1W} ih={S1H} box={S1BOX} id="s1">
          <g filter="url(#s1-glow)" stroke={C.copper} strokeWidth={4} fill="none" opacity={0.95}>
            <path d="M 905 1430 L 150 1430" style={dash(755, line)} />
            <path d="M 905 1410 V 1450" opacity={line > 0.02 ? 1 : 0} />
            <path d="M 150 1410 V 1450" opacity={line > 0.98 ? 1 : 0} />
          </g>
          <circle cx={905 - 755 * line} cy={1430} r={7} fill="#ffd2a8" filter="url(#s1-glow)" opacity={line < 1 ? 1 : 0} />
        </Overlay>
        <TextReveal src={src} box={S1BOX} band={{ x0: 0.03, x1: 0.97, y0: 0.028, y1: 0.098 }} start={2} dur={16} />
        <TextReveal src={src} box={S1BOX} band={{ x0: 0.02, x1: 0.98, y0: 0.115, y1: 0.272 }} start={20} dur={18} mode="up" />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 1B */
export const Shot1B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s02.png";
  const m1 = ip(f, [18, 44], [880, 340], easeOut);
  const m2 = ip(f, [26, 52], [880, 640], easeOut);
  const v1 = ip(f, [40, 68], [0, 1], easeOut);
  const v2 = ip(f, [46, 74], [0, 1], easeOut);
  const show1 = f >= 18 ? 1 : 0;
  const show2 = f >= 26 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1.04, 1.04]} x={[15, -15]}>
        <ShotImage src={src} />
        <Overlay iw={IW} ih={IH} id="s2">
          <g filter="url(#s2-glow)" stroke={C.copper} strokeWidth={3.5} fill="none">
            <line x1={880} y1={510} x2={m1} y2={510} strokeDasharray="14 10" opacity={show1} />
            <line x1={880} y1={828} x2={m2} y2={828} strokeDasharray="14 10" opacity={show2} />
            <path d={`M 480 1470 V ${1470 - 960 * v1}`} opacity={v1 > 0 ? 1 : 0} />
            <path d={`M 748 1470 V ${1470 - 642 * v2}`} opacity={v2 > 0 ? 1 : 0} />
            <path d="M 466 1470 H 494 M 734 1470 H 762" opacity={v1 > 0 ? 1 : 0} />
            <path d={`M 468 ${1484 - 960 * v1} L 480 ${1470 - 960 * v1} L 492 ${1484 - 960 * v1}`} opacity={v1 > 0.05 ? 1 : 0} />
            <path d={`M 736 ${1484 - 642 * v2} L 748 ${1470 - 642 * v2} L 760 ${1484 - 642 * v2}`} opacity={v2 > 0.05 ? 1 : 0} />
          </g>
          <g fill={C.copper} filter="url(#s2-glow)">
            <rect x={m1 - 9} y={501} width={18} height={18} transform={`rotate(45 ${m1} 510)`} opacity={show1} />
            <rect x={m2 - 9} y={819} width={18} height={18} transform={`rotate(45 ${m2} 828)`} opacity={show2} />
          </g>
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.06, x1: 0.96, y0: 0.022, y1: 0.136 }} start={4} dur={16} />
        <TextReveal src={src} band={{ x0: 0.06, x1: 0.96, y0: 0.142, y1: 0.224 }} start={40} dur={16} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2A */
export const Shot2A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s03.png";
  const glow = ip(f, [0, dur], [1, 1.2], easeInOut);
  const line = ip(f, [22, 46], [0, 1], easeOut);
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1, 1.07]} origin="62% 50%">
        <ShotImage src={src} />
        <Glow iw={IW} ih={IH} x={660} y={830} rx={300 * glow} ry={460 * glow} opacity={0.32 * glow + Math.sin(f * 0.3) * 0.04} />
        <Overlay iw={IW} ih={IH} id="s3">
          {new Array(18).fill(0).map((_, i) => {
            const life = 90;
            const t0 = random(`e${i}`) * life;
            const tt = ((f + t0) % life) / life;
            const x = 470 + random(`ex${i}`) * 420 + Math.sin(tt * 6 + i) * 12;
            const y = 1260 - tt * 700;
            return <circle key={i} cx={x} cy={y} r={1.5 + random(`er${i}`) * 2.5} fill="#ffb27a" opacity={Math.sin(Math.PI * tt) * 0.9} filter="url(#s3-glow)" />;
          })}
          <path d="M 30 300 L 470 300" stroke={C.copper} strokeWidth={4} filter="url(#s3-glow)" style={dash(440, line)} />
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.0, x1: 0.52, y0: 0.03, y1: 0.172 }} start={8} dur={22} mode="slideL" />
        <TextReveal src={src} band={{ x0: 0.0, x1: 0.52, y0: 0.19, y1: 0.248 }} start={46} dur={16} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2B */
export const Shot2B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s04.png";
  const a = { x: 405, y: 1478 };
  const b = { x: 826, y: 822 };
  const p = ip(f, [20, 52], [0, 1], easeInOut);
  const tail = ip(f, [20, 52], [0, 1], (t) => Math.max(0, easeInOut(t) - 0.18) / 0.82);
  const hx = a.x + (b.x - a.x) * p;
  const hy = a.y + (b.y - a.y) * p;
  const tx = a.x + (b.x - a.x) * tail;
  const ty = a.y + (b.y - a.y) * tail;
  const flash = ip(f, [52, 54, 66], [0, 1, 0]);
  const hold = ip(f, [52, 60], [0, 0.45]);
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1.03, 1.03]} y={[-12, 12]}>
        <ShotImage src={src} />
        <Overlay iw={IW} ih={IH} id="s4">
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.copper} strokeWidth={6} opacity={hold} filter="url(#s4-glow)" />
          {p > 0 && f < 54 ? (
            <>
              <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#ffe0c4" strokeWidth={7} strokeLinecap="round" filter="url(#s4-glow)" />
              <circle cx={hx} cy={hy} r={12} fill="#fff1e4" filter="url(#s4-glow)" />
            </>
          ) : null}
          <circle cx={b.x} cy={b.y} r={40 * flash + 4} fill="#ffd2a8" opacity={flash} filter="url(#s4-soft)" />
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.06, x1: 0.97, y0: 0.05, y1: 0.172 }} start={6} dur={16} />
        <TextReveal src={src} band={{ x0: 0.17, x1: 0.83, y0: 0.176, y1: 0.282 }} start={80} dur={10} mode="pop" />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3A */
const CUT = 79;
export const Shot3A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s05.png";
  const shaking = f >= CUT && f < CUT + 6;
  const shake: [number, number] = shaking ? [(random(`sx${f}`) - 0.5) * 6, (random(`sy${f}`) - 0.5) * 6] : [0, 0];
  const drop = ip(f, [CUT - 10, CUT], [-140, 0], (t) => t * t);
  const laserOp = f < CUT - 10 ? 0 : f < CUT ? 0.6 : ip(f, [CUT, CUT + 6, dur], [1, 0.75, 0.35]);
  const flash = ip(f, [CUT, CUT + 2, CUT + 14], [0, 1, 0]);
  const origin = { x: 525, y: 1068 };
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1, 1.06]} origin="66% 63%" shake={shake}>
        <ShotImage src={src} />
        <Overlay iw={IW} ih={IH} id="s5">
          <g transform={`translate(0 ${drop})`} opacity={laserOp}>
            <line x1={330} y1={1140} x2={941} y2={910} stroke={C.copper} strokeWidth={10} filter="url(#s5-soft)" />
            <line x1={330} y1={1140} x2={941} y2={910} stroke="#fff0e0" strokeWidth={3} filter="url(#s5-glow)" />
          </g>
          {f >= CUT
            ? new Array(24).fill(0).map((_, i) => {
                const big = i < 6;
                const age = f - CUT - random(`d${i}`) * 4;
                const life = big ? 40 : 22 + random(`l${i}`) * 14;
                if (age < 0 || age > life) return null;
                const vx = (random(`vx${i}`) - 0.35) * (big ? 9 : 14);
                const vy = -2 - random(`vy${i}`) * (big ? 11 : 9);
                const g = 0.55;
                const x = origin.x + vx * age;
                const y = origin.y + vy * age + 0.5 * g * age * age;
                const px = x - vx * 2.2;
                const py = y - (vy + g * age) * 2.2;
                const op = 1 - age / life;
                return (
                  <line
                    key={i}
                    x1={px}
                    y1={py}
                    x2={x}
                    y2={y}
                    stroke={big ? "#ffd9b5" : "#ff9a4d"}
                    strokeWidth={big ? 5 : 2.5}
                    strokeLinecap="round"
                    opacity={op}
                    filter="url(#s5-glow)"
                  />
                );
              })
            : null}
          <circle cx={origin.x} cy={origin.y} r={80} fill="#ff9a4d" opacity={flash * 0.6} filter="url(#s5-soft)" />
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.1, x1: 0.93, y0: 0.036, y1: 0.143 }} start={6} dur={16} />
        <TextReveal src={src} band={{ x0: 0.1, x1: 0.93, y0: 0.148, y1: 0.242 }} start={CUT} dur={9} />
      </Camera>
      <AbsoluteFill style={{ background: "#ffb070", mixBlendMode: "screen", opacity: flash * 0.18 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3B */
export const Shot3B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s06.png";
  const pull = ip(f, [45, 78], [0, 1], easeOut);
  const jerk = f > 45 ? Math.sin((f - 45) * 0.9) * Math.exp(-(f - 45) / 14) * 0.25 : 0;
  const stretch = 1 + 0.022 * (pull + jerk) + 0.003 * Math.sin(f * 0.35) * pull;
  const heat = ip(f, [40, dur], [0.15, 0.9]);
  const arrows = ip(f, [48, 70], [0, 1], easeOut);
  const breathe = arrows >= 1 ? 4 + 4 * Math.sin((f - 70) * 0.25) : 0;
  const cuffs = [
    [195, 718],
    [745, 718],
    [310, 1215],
    [625, 1215],
  ];
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1.06, 1]}>
        <ShotImage src={src} />
        {/* stretch the bed/body region outward (tension pull ~12px each side) */}
        <AbsoluteFill style={{ clipPath: "inset(26.5% 0 0 0)" }}>
          <ShotImage src={src} style={{ transform: `scaleX(${stretch})`, transformOrigin: "50% 50%" }} />
        </AbsoluteFill>
        {cuffs.map(([x, y], i) => (
          <Glow key={i} iw={IW} ih={IH} x={x} y={y} rx={110} ry={70} opacity={heat * (0.8 + 0.2 * Math.sin(f * 0.4 + i))} />
        ))}
        <Overlay iw={IW} ih={IH} id="s6">
          <g stroke={C.copper} strokeWidth={5} fill="none" filter="url(#s6-glow)" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M 450 410 H ${450 - 220 * arrows - breathe}`} opacity={arrows > 0 ? 1 : 0} />
            <path d={`M 490 410 H ${490 + 220 * arrows + breathe}`} opacity={arrows > 0 ? 1 : 0} />
            {arrows > 0.3 ? (
              <>
                <path d={`M ${450 - 220 * arrows - breathe + 16} 397 L ${450 - 220 * arrows - breathe} 410 L ${450 - 220 * arrows - breathe + 16} 423`} />
                <path d={`M ${490 + 220 * arrows + breathe - 16} 397 L ${490 + 220 * arrows + breathe} 410 L ${490 + 220 * arrows + breathe - 16} 423`} />
              </>
            ) : null}
          </g>
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.08, x1: 0.93, y0: 0.042, y1: 0.136 }} start={4} dur={16} />
        <TextReveal src={src} band={{ x0: 0.08, x1: 0.93, y0: 0.14, y1: 0.219 }} start={45} dur={14} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4A */
const THUDS = [18, 52, 86];
export const Shot4A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s07.png";
  const bump = THUDS.reduce((acc, t) => acc + (f >= t ? Math.exp(-(f - t) / 5) : 0), 0);
  const frame = ip(f, [12, 56], [0, 1], easeInOut);
  const plates = [545, 935, 1243];
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1, 1.05]} extraScale={1 - 0.012 * bump} origin="50% 60%">
        <ShotImage src={src} />
        {plates.flatMap((y, i) => [
          <Glow key={`l${i}`} iw={IW} ih={IH} x={270} y={y} rx={210} ry={70} opacity={0.25 + 0.6 * bump} />,
          <Glow key={`r${i}`} iw={IW} ih={IH} x={762} y={y} rx={210} ry={70} opacity={0.25 + 0.6 * bump} />,
        ])}
        <Overlay iw={IW} ih={IH} id="s7">
          <rect
            x={52}
            y={72}
            width={836}
            height={306}
            rx={8}
            fill="none"
            stroke={C.copper}
            strokeWidth={4}
            filter="url(#s7-glow)"
            style={dash(2284, frame)}
          />
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.07, x1: 0.94, y0: 0.047, y1: 0.143 }} start={8} dur={16} />
        <TextReveal src={src} band={{ x0: 0.07, x1: 0.94, y0: 0.146, y1: 0.222 }} start={48} dur={16} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4B */
export const Shot4B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s08.png";
  const band = { x0: 0.1, x1: 0.92, y0: 0.04, y1: 0.18 };
  const sweep = ((f * 0.012) % 1.4) - 0.2;
  const lamps = [
    [385, 600, 1],
    [612, 652, 0.7],
    [716, 682, 0.5],
  ];
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1.04, 1.04]} x={[-20, 20]}>
        <ShotImage src={src} />
        {lamps.map(([x, y, s], i) => (
          <Glow key={i} iw={IW} ih={IH} x={x} y={y + 40 * s} rx={160 * s} ry={110 * s} opacity={0.35 + 0.08 * Math.sin(f * 0.5 + i * 2) + (random(`fl${Math.floor(f / 3)}${i}`) > 0.93 ? -0.25 : 0)} />
        ))}
        {/* cold light gliding along the row */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(115deg, transparent ${sweep * 100 - 8}%, rgba(241,243,245,0.10) ${sweep * 100}%, transparent ${sweep * 100 + 8}%)`,
            mixBlendMode: "screen",
            clipPath: "inset(44% 0 0 0)",
          }}
        />
        {/* echo fade behind the title */}
        {[0, 1, 2].map((i) => {
          const s = 24 + i * 12;
          const e = ip(f, [s, s + 30], [0, 1], easeOut);
          if (f < s || e >= 1) return null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: band.x0 * 1080,
                top: band.y0 * 1920,
                width: (band.x1 - band.x0) * 1080,
                height: (band.y1 - band.y0) * 1920,
                overflow: "hidden",
                opacity: 0.35 * (1 - e),
                transform: `scale(${1 + 0.16 * e})`,
                mixBlendMode: "screen",
              }}
            >
              <Img
                src={staticFile(src)}
                style={{ position: "absolute", left: -band.x0 * 1080, top: -band.y0 * 1920, width: 1080, height: 1920 }}
              />
            </div>
          );
        })}
        <TextReveal src={src} band={band} start={6} dur={16} />
        <TextReveal src={src} band={{ x0: 0.1, x1: 0.92, y0: 0.183, y1: 0.268 }} start={45} dur={16} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 5A */
export const Shot5A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const src = "shots/s09.png";
  const shaft = ip(f, [18, 50], [0, 1], easeInOut);
  const tipY = 1235 - 690 * shaft;
  const warn = f > 52 ? 0.5 + 0.5 * Math.sin((f - 52) * 0.45) : 0;
  const xPop = spring({ frame: f - 74, fps, config: { damping: 10, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1.03, 1.03]} y={[15, -15]}>
        <ShotImage src={src} />
        <Overlay iw={IW} ih={IH} id="s9">
          <path d="M 676 1235 L 676 545" stroke="#ffb37a" strokeWidth={9} fill="none" filter="url(#s9-glow)" style={dash(690, shaft)} />
          {shaft > 0 && shaft < 1 ? <circle cx={676} cy={tipY} r={10} fill="#fff1e4" filter="url(#s9-glow)" /> : null}
          {f >= 50 ? (
            <>
              <path d="M 640 552 L 676 478 L 712 552 Z" fill="#ffb37a" filter="url(#s9-glow)" opacity={ip(f, [50, 54], [0, 1])} />
              <circle cx={676} cy={505} r={70} fill="#ff7a1a" opacity={warn * 0.55} filter="url(#s9-soft)" />
            </>
          ) : null}
          {f >= 74 ? (
            <g transform={`translate(560 1150) scale(${xPop}) rotate(${(1 - xPop) * 40})`} stroke={C.copper} strokeWidth={9} strokeLinecap="round" filter="url(#s9-glow)">
              <path d="M -26 -26 L 26 26 M 26 -26 L -26 26" />
            </g>
          ) : null}
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.08, x1: 0.93, y0: 0.048, y1: 0.152 }} start={8} dur={16} />
        <TextReveal src={src} band={{ x0: 0.08, x1: 0.93, y0: 0.155, y1: 0.262 }} start={52} dur={16} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 5B */
export const Shot5B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s10.png";
  const under = ip(f, [44, 74], [0, 1], easeOut);
  const streaks = [
    { y: 1100, a: 40, d: 0 },
    { y: 1230, a: 55, d: 1.3 },
    { y: 1340, a: 35, d: 2.1 },
    { y: 1010, a: 30, d: 3.0 },
    { y: 1450, a: 45, d: 0.7 },
  ];
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1.04, 1.04]} x={[-15, 15]}>
        <ShotImage src={src} />
        <Glow iw={IW} ih={IH} x={540} y={900} rx={420} ry={260} opacity={0.3 + 0.1 * Math.sin(f * 0.2)} color="rgba(255,170,100,0.8)" />
        <Overlay iw={IW} ih={IH} id="s10">
          {streaks.map((s, i) => {
            const ph = f * 0.08 + s.d;
            const d = `M -40 ${s.y} C 200 ${s.y - s.a * Math.sin(ph)}, 600 ${s.y + s.a * Math.cos(ph)}, 980 ${s.y - s.a * 0.5}`;
            return (
              <path
                key={i}
                d={d}
                stroke={i % 2 ? "#ffd7b0" : C.copper}
                strokeWidth={i % 2 ? 2 : 3}
                fill="none"
                strokeDasharray="160 340"
                strokeDashoffset={f * 14 + i * 90}
                opacity={0.65}
                filter="url(#s10-glow)"
              />
            );
          })}
          {new Array(14).fill(0).map((_, i) => {
            const life = 70;
            const tt = ((f + random(`b${i}`) * life) % life) / life;
            const x = 80 + random(`bx${i}`) * 360 + Math.sin(tt * 8 + i) * 10;
            const y = 1350 - tt * 600;
            return <circle key={i} cx={x} cy={y} r={3 + random(`br${i}`) * 6} fill="none" stroke="#f1f3f5" strokeWidth={1.5} opacity={Math.sin(Math.PI * tt) * 0.6} />;
          })}
          <path d="M 820 402 L 130 402" stroke="#ffb37a" strokeWidth={5} filter="url(#s10-glow)" style={dash(690, under)} />
          {under > 0 && under < 1 ? <circle cx={820 - 690 * under} cy={402} r={9} fill="#fff1e4" filter="url(#s10-glow)" /> : null}
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.08, x1: 0.95, y0: 0.048, y1: 0.138 }} start={6} dur={16} />
        <TextReveal src={src} band={{ x0: 0.08, x1: 0.95, y0: 0.14, y1: 0.235 }} start={40} dur={16} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 6A */
// crack through the bed, lower region only (text untouched)
const CRACK = [
  [380, 455],
  [500, 850],
  [470, 1100],
  [560, 1672],
];
const pct = (x: number, y: number) => `${(x / IW) * 100}% ${(y / IH) * 100}%`;
const LEFT_POLY = `polygon(0% ${(455 / IH) * 100}%, ${CRACK.map(([x, y]) => pct(x, y)).join(", ")}, 0% 100%)`;
const RIGHT_POLY = `polygon(100% ${(455 / IH) * 100}%, ${CRACK.map(([x, y]) => pct(x, y)).join(", ")}, 100% 100%)`;

export const Shot6A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s11.png";
  const sep = ip(f, [6, dur], [0, 1], easeOut);
  const burst = ip(f, [0, 10, dur], [0.4, 1, 0.85]);
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur + 10} s={[1, 1.06]} origin="50% 52%">
        <ShotImage src={src} />
        <AbsoluteFill
          style={{
            clipPath: "inset(27% 0 0 0)",
            background: "radial-gradient(ellipse 45% 35% at 47% 47%, #fff6ea 0%, #ffb36b 35%, rgba(232,93,4,0.6) 60%, transparent 80%)",
            opacity: burst,
          }}
        />
        <AbsoluteFill style={{ clipPath: LEFT_POLY, transform: `translate(${-10 * sep}px, ${-4 * sep}px)` }}>
          <ShotImage src={src} />
        </AbsoluteFill>
        <AbsoluteFill style={{ clipPath: RIGHT_POLY, transform: `translate(${10 * sep}px, ${4 * sep}px)` }}>
          <ShotImage src={src} />
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            background: `conic-gradient(from ${f * 0.6}deg at 47% 50%, transparent 0deg, rgba(255,200,150,0.18) 8deg, transparent 18deg, transparent 40deg, rgba(255,170,100,0.14) 48deg, transparent 60deg, transparent 100deg, rgba(255,220,180,0.16) 108deg, transparent 120deg, transparent 170deg, rgba(255,170,100,0.14) 180deg, transparent 192deg, transparent 240deg, rgba(255,200,150,0.18) 250deg, transparent 262deg, transparent 300deg, rgba(255,170,100,0.12) 310deg, transparent 320deg)`,
            mixBlendMode: "screen",
            WebkitMaskImage: "radial-gradient(circle at 47% 50%, black 10%, transparent 60%)",
            maskImage: "radial-gradient(circle at 47% 50%, black 10%, transparent 60%)",
            clipPath: "inset(26% 0 0 0)",
          }}
        />
        <Glow iw={IW} ih={IH} x={470} y={880} rx={320} ry={320} opacity={0.35 * burst} color="rgba(255,240,220,0.9)" />
        <Overlay iw={IW} ih={IH} id="s11">
          {new Array(26).fill(0).map((_, i) => {
            const ang = random(`a${i}`) * Math.PI * 2;
            const r0 = 80 + random(`r${i}`) * 260;
            const r = r0 + f * (0.6 + random(`s${i}`) * 1.4);
            const x = 470 + Math.cos(ang) * r;
            const y = 880 + Math.sin(ang) * r * 1.2;
            if (y < 470) return null;
            const sz = 5 + random(`z${i}`) * 14;
            const rot = f * (random(`q${i}`) - 0.5) * 4 + i * 30;
            return (
              <rect
                key={i}
                x={x - sz / 2}
                y={y - sz / 2}
                width={sz}
                height={sz * 0.7}
                fill="#2a2d31"
                stroke="#ff8a3d"
                strokeWidth={1.5}
                transform={`rotate(${rot} ${x} ${y})`}
                opacity={0.9}
              />
            );
          })}
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.04, x1: 0.97, y0: 0.045, y1: 0.146 }} start={8} dur={20} mode="expand" />
        <TextReveal src={src} band={{ x0: 0.1, x1: 0.92, y0: 0.146, y1: 0.19 }} start={24} dur={14} mode="ltr" edge={false} />
      </Camera>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 6B */
const PUNCH = 82;
export const Shot6B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const src = "shots/s12.png";
  const arch = ip(f, [0, 40], [0, 1], easeInOut);
  const warm = 0.45 + 0.25 * (0.5 + 0.5 * Math.sin(f * 0.12)) + ip(f, [PUNCH, PUNCH + 4, PUNCH + 30], [0, 0.5, 0]);
  const kash = ip(f, [PUNCH + 3, PUNCH + 32], [0, 1], easeOut);
  const end = ip(f, [dur - 16, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.steel }}>
      <Camera dur={dur} s={[1.06, 1]}>
        <ShotImage src={src} />
        <Glow iw={IW} ih={IH} x={472} y={1000} rx={420} ry={560} opacity={warm * 0.45} />
        <Overlay iw={IW} ih={IH} id="s12">
          <path
            d="M 125 1400 V 835 A 347 347 0 0 1 819 835 V 1400"
            fill="none"
            stroke={C.copper}
            strokeWidth={7}
            filter="url(#s12-glow)"
            opacity={warm}
            style={dash(2220, arch)}
          />
          <path d={`M 640 388 L ${640 - 340 * kash} 388`} stroke="#ffb37a" strokeWidth={6} strokeLinecap="round" filter="url(#s12-glow)" opacity={kash > 0 ? 0.85 : 0} />
          {kash > 0 && kash < 1 ? <circle cx={640 - 340 * kash} cy={388} r={10} fill="#fff1e4" filter="url(#s12-glow)" /> : null}
        </Overlay>
        <TextReveal src={src} band={{ x0: 0.1, x1: 0.93, y0: 0.048, y1: 0.123 }} start={4} dur={16} />
        <TextReveal src={src} band={{ x0: 0.25, x1: 0.76, y0: 0.123, y1: 0.188 }} start={28} dur={14} />
        <TextReveal src={src} band={{ x0: 0.14, x1: 0.87, y0: 0.188, y1: 0.256 }} start={PUNCH} dur={30} />
      </Camera>
      <AbsoluteFill style={{ background: "#ffb070", mixBlendMode: "screen", opacity: ip(f, [PUNCH, PUNCH + 2, PUNCH + 12], [0, 0.16, 0]) }} />
      <AbsoluteFill style={{ background: C.steel, opacity: end }} />
    </AbsoluteFill>
  );
};

export { FULL };
