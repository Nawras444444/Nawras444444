// رحلة صناعة المحتوى: 8 split illustrations, 32 cuts, cut on the voice. Each half of a picture is a layer with its
// own camera (close on the character, then a pull back to the whole half); halves and scenes are joined by the
// transitions the script names. Type floats on the picture's own empty space.
import '@fontsource/cairo/500.css';
import '@fontsource/cairo/800.css';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile, useCurrentFrame } from 'remotion';
import { ease, logMix, mix } from '../../kit';
import { FPS, SCENES } from './data';
import { ShapeLayer } from './Shapes';
import { TextBlock } from './Text';
import { camAt, CUTS, DURATION, f, JOINS_T, type JoinT, type Layer, LAYERS, toScreen } from './timeline';

const W = 1080;
const H = 1920;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const glide = ease.glide;

const Picture: React.FC<{ L: Layer; sec: number }> = ({ L, sec }) => {
  const sc = SCENES[L.scene];
  const half = sc.halves[L.half];
  const { cx, cy, s } = camAt(L, sec);
  const left = 540 - cx * s;
  const top = 960 - cy * s;
  const y0 = top + half.y0 * s;
  const y1 = top + half.y1 * s;
  // the picture is placed by transform at its natural (4x) size: sub-pixel motion, never upscaled
  const fe = 80;
  const mask = `linear-gradient(to bottom, transparent 0, #000 ${fe}px, #000 calc(100% - ${fe}px), transparent 100%)`;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${half.g[0]} 0px, ${half.g[0]} ${y0}px, ${half.g[1]} ${y1}px, ${half.g[1]} ${H}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 3024, height: (half.y1 - half.y0) * 4, transform: `translate(${left}px, ${y0}px) scale(${s / 4})`, transformOrigin: '0 0', overflow: 'hidden', WebkitMaskImage: mask, maskImage: mask }}>
        <Img src={staticFile(sc.img)} style={{ position: 'absolute', left: 0, top: -half.y0 * 4, width: 3024, height: 5376, maxWidth: 'none' }} />
      </div>
    </AbsoluteFill>
  );
};

/** The join after a cut decides whether its words leave on their own (a camera move) or ride out with the picture. */
const exitOf = (cut: number) => {
  const j = JOINS_T[cut];
  return j && j.type === 'cam' ? j.start : Infinity;
};

const LayerView: React.FC<{ L: Layer; sec: number }> = ({ L, sec }) => (
  <AbsoluteFill>
    <Picture L={L} sec={sec} />
    {L.cuts.map((ci) => {
      const c = CUTS[ci];
      const exit = exitOf(ci);
      const start = f(c.t[0]);
      return (
        <React.Fragment key={ci}>
          {(c.cut.shapes ?? []).map((sh, i) => (
            <ShapeLayer key={`s${i}`} sh={sh} start={start} exit={Number.isFinite(exit) ? f(exit) : 1e9} scr={(x, y) => toScreen(L, sec, x, y)} />
          ))}
          {c.text.map((tx, i) => (
            <TextBlock key={`t${i}`} txt={tx} exit={exit} seed={ci * 3 + i} />
          ))}
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);

const Blur: React.FC<{ id: string; x: number; y: number }> = ({ id, x, y }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
    </filter>
  </svg>
);

const peak = (p: number) => Math.pow(4 * p * (1 - p), 3);

const Transition: React.FC<{ J: JoinT; A: React.ReactNode; B: React.ReactNode; p: number; sec: number }> = ({ J, A, B, p, sec }) => {
  const ka = Math.floor(J.from / 2);
  const kb = Math.floor(J.to / 2);
  const sc = SCENES[LAYERS[ka].scene];
  const abs = (style: React.CSSProperties, node: React.ReactNode, key?: string) => (
    <AbsoluteFill key={key} style={style}>
      {node}
    </AbsoluteFill>
  );
  switch (J.type) {
    case 'wipeH': {
      const e = glide(p);
      const x = W * (1 - e);
      return (
        <AbsoluteFill>
          {abs({ transform: `translateX(${-90 * e}px)` }, A)}
          {abs({ clipPath: `inset(0 0 0 ${x}px)` }, abs({ transform: `translateX(${120 * (1 - e)}px)` }, B))}
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: x - 30, width: 30, background: sc.accent }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: x - 58, width: 12, background: '#E2A100' }} />
        </AbsoluteFill>
      );
    }
    case 'crossZoom':
    case 'crossZoomTwist': {
      const ea = ease.in(clamp(p / 0.58));
      const eb = ease.out(clamp((p - 0.4) / 0.6));
      const xf = clamp((p - 0.4) / 0.2);
      const tw = J.type === 'crossZoomTwist';
      return (
        <AbsoluteFill>
          {abs({ transform: `scale(${logMix(ea, 1, 2.5)}) rotate(${tw ? 7 * ea : 0}deg)`, filter: `blur(${26 * ea}px)` }, A)}
          {abs({ opacity: xf, transform: `scale(${logMix(eb, 2.3, 1)}) rotate(${tw ? -7 * (1 - eb) : 0}deg)`, filter: `blur(${26 * (1 - eb)}px)` }, B)}
        </AbsoluteFill>
      );
    }
    case 'iris': {
      const [ox, oy] = toScreen(LAYERS[kb], sec, sc.origin![0], sc.origin![1]);
      const r = logMix(glide(p), 4, 2300) - 4;
      return (
        <AbsoluteFill>
          {abs({ transform: `scale(${1 + 0.06 * glide(p)})`, transformOrigin: `${ox}px ${oy}px` }, A)}
          {abs({ clipPath: `circle(${r}px at ${ox}px ${oy}px)` }, B)}
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={ox} cy={oy} r={r + 10} fill="none" stroke={sc.accent} strokeWidth={14} opacity={1 - clamp((p - 0.7) / 0.3)} />
            <circle cx={ox} cy={oy} r={Math.max(0, r - 26)} fill="none" stroke="#E5674F" strokeWidth={5} opacity={1 - clamp((p - 0.6) / 0.3)} />
          </svg>
        </AbsoluteFill>
      );
    }
    case 'slideUp':
    case 'slideV': {
      const e = ease.inOut(p);
      const b = 46 * peak(p);
      const dir = J.type === 'slideUp' ? -1 : 1;
      const seam = dir < 0 ? H * (1 - e) : H * e;
      return (
        <AbsoluteFill>
          <Blur id="mbv" x={0} y={b} />
          {abs({ transform: `translateY(${dir * H * e}px)`, filter: 'url(#mbv)' }, A)}
          {abs({ transform: `translateY(${-dir * H * (1 - e)}px)`, filter: 'url(#mbv)' }, B)}
          <div style={{ position: 'absolute', left: 0, right: 0, top: seam - 7, height: 14, background: sc.accent }} />
        </AbsoluteFill>
      );
    }
    case 'slideH': {
      const e = ease.inOut(p);
      const b = 52 * peak(p);
      return (
        <AbsoluteFill>
          <Blur id="mbh" x={b} y={0} />
          {abs({ transform: `translateX(${W * e}px)`, filter: 'url(#mbh)' }, A)}
          {abs({ transform: `translateX(${-W * (1 - e)}px)`, filter: 'url(#mbh)' }, B)}
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: W * e - 9, width: 18, background: sc.accent }} />
        </AbsoluteFill>
      );
    }
    case 'wipeDiag': {
      const e = glide(p);
      const xt = mix(e, W + 780, -80);
      const band = (o: number, w: number, c: string) => (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <polygon points={`${xt - o - w},0 ${xt - o},0 ${xt - o - 700},${H} ${xt - o - w - 700},${H}`} fill={c} />
        </svg>
      );
      return (
        <AbsoluteFill>
          {abs({ transform: `translateX(${-60 * e}px)` }, A)}
          {abs({ clipPath: `polygon(${xt}px 0, ${W + 900}px 0, ${W + 900}px ${H}px, ${xt - 700}px ${H}px)` }, abs({ transform: `translateX(${80 * (1 - e)}px)` }, B))}
          {band(0, 46, sc.accent)}
          {band(62, 16, '#1E2A44')}
        </AbsoluteFill>
      );
    }
    case 'dissolveDown': {
      const e = ease.inOut(p) * 0.6 + glide(p) * 0.4;
      return (
        <AbsoluteFill>
          {abs({ transform: `translateY(${90 * e}px) scale(${1 + 0.03 * e})` }, A)}
          {abs({ opacity: e, transform: `translateY(${-110 * (1 - e)}px) scale(${1.04 - 0.04 * e})` }, B)}
        </AbsoluteFill>
      );
    }
    case 'zoomThrough': {
      const [ox, oy] = toScreen(LAYERS[ka], J.start, sc.origin![0], sc.origin![1]);
      const ea = ease.in(clamp(p / 0.78));
      const z = logMix(ea, 1, 9);
      const cx = mix(ea, ox, 540);
      const cy = mix(ea, oy, 960);
      const hw = 74 * z;
      const hh = 84 * z;
      const eb = ease.out(clamp(p / 1));
      return (
        <AbsoluteFill>
          {abs({ transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px` }, A)}
          {abs(
            { clipPath: `inset(${cy - hh}px ${W - cx - hw}px ${H - cy - hh}px ${cx - hw}px round ${Math.min(60, 14 * z)}px)`, opacity: clamp(p * 5) },
            abs({ transform: `scale(${logMix(eb, 1.4, 1)})` }, B),
          )}
        </AbsoluteFill>
      );
    }
    case 'wipeUp': {
      const e = (Math.pow(p, 2.2) / (Math.pow(p, 2.2) + Math.pow(1 - p, 2.2)));
      const yE = mix(e, H + 300, -60);
      const bar = (a: number, b: number, c: string) => <div style={{ position: 'absolute', left: 0, right: 0, top: yE - b, height: b - a, background: c }} />;
      return (
        <AbsoluteFill>
          {abs({ transform: `translateY(${-150 * e}px)`, filter: `blur(${6 * peak(p)}px)` }, A)}
          {abs({ clipPath: `inset(${yE}px 0 0 0)` }, abs({ transform: `translateY(${120 * (1 - e)}px)` }, B))}
          {bar(0, 120, '#F2B632')}
          {bar(150, 210, '#2A9D8F')}
          {bar(236, 266, '#2F58CF')}
        </AbsoluteFill>
      );
    }
    case 'bands': {
      const cols = ['#1E2A44', '#E2A100', '#E5674F', '#17807F'];
      return (
        <AbsoluteFill>
          {p < 0.55 ? A : B}
          {cols.map((c, k) => {
            const L = W * (1 - ease.inOut(clamp((p - k * 0.06) / 0.36)));
            const R = W * (1 - ease.inOut(clamp((p - 0.56 - (3 - k) * 0.05) / 0.28)));
            return R > L ? <div key={k} style={{ position: 'absolute', top: 0, bottom: 0, left: L, width: R - L, background: c }} /> : null;
          })}
        </AbsoluteFill>
      );
    }
    case 'blinds': {
      const n = 8;
      const hgt = H / n;
      const stops: string[] = [];
      for (let i = 0; i < n; i++) {
        const q = ease.inOut(clamp((p - i * 0.045) / 0.62));
        const g = hgt * q;
        const a = i * hgt + (hgt - g) / 2;
        stops.push(`transparent ${a.toFixed(1)}px`, `#000 ${a.toFixed(1)}px`, `#000 ${(a + g + 0.6).toFixed(1)}px`, `transparent ${(a + g + 0.6).toFixed(1)}px`);
      }
      const m = `linear-gradient(to bottom, ${stops.join(', ')})`;
      return (
        <AbsoluteFill>
          {abs({ transform: `scale(${1 + 0.05 * glide(p)})` }, A)}
          {abs({ WebkitMaskImage: m, maskImage: m, transform: `scale(${1.05 - 0.05 * glide(p)})` }, B)}
        </AbsoluteFill>
      );
    }
    case 'shape': {
      const e = ease.inOut(p);
      const S = logMix(e, 30, 2900);
      const th = 45 + 135 * e;
      return (
        <AbsoluteFill>
          {abs({ transform: `scale(${1 + 0.08 * e})` }, A)}
          <div style={{ position: 'absolute', left: 540 - S / 2, top: 960 - S / 2, width: S, height: S, transform: `rotate(${th}deg)`, borderRadius: S * 0.16, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: S / 2 - 540, top: S / 2 - 960, width: W, height: H, transform: `rotate(${-th}deg)`, transformOrigin: '540px 960px' }}>{B}</div>
          </div>
          <div style={{ position: 'absolute', left: 540 - S * 0.56, top: 960 - S * 0.56, width: S * 1.12, height: S * 1.12, transform: `rotate(${th + 10}deg)`, borderRadius: S * 0.18, border: `12px solid ${sc.accent}`, opacity: 1 - clamp((p - 0.6) / 0.35) }} />
        </AbsoluteFill>
      );
    }
    case 'split': {
      const line = ease.out(clamp(p / 0.3));
      const e = ease.inOut(clamp((p - 0.18) / 0.82));
      return (
        <AbsoluteFill>
          {abs({ transform: `scale(${logMix(e, 1.2, 1)})` }, B)}
          {abs({ clipPath: 'inset(0 0 50% 0)', transform: `translateY(${-H * 0.5 * e}px)` }, A, 'a1')}
          {abs({ clipPath: 'inset(50% 0 0 0)', transform: `translateY(${H * 0.5 * e}px)` }, A, 'a2')}
          <div style={{ position: 'absolute', left: W * (1 - line), right: 0, top: 960 - 6 - H * 0.5 * e, height: 12, background: sc.accent, opacity: 1 - e }} />
          <div style={{ position: 'absolute', left: W * (1 - line), right: 0, top: 960 - 6 + H * 0.5 * e, height: 12, background: sc.accent, opacity: 1 - e }} />
        </AbsoluteFill>
      );
    }
    default:
      return <>{B}</>;
  }
};

const useFonts = () => {
  const [handle] = useState(() => delayRender('Cairo'));
  useEffect(() => {
    Promise.all([document.fonts.load('800 100px Cairo', 'ابدأ'), document.fonts.load('500 66px Cairo', 'ابدأ')])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

export const Film: React.FC = () => {
  useFonts();
  const fr = useCurrentFrame();
  const sec = fr / FPS;
  const J = JOINS_T.find((j) => j.type !== 'cam' && sec >= j.start && sec < j.start + j.dur);
  let body: React.ReactNode;
  if (J) {
    const A = <LayerView L={LAYERS[Math.floor(J.from / 2)]} sec={sec} />;
    const B = <LayerView L={LAYERS[Math.floor(J.to / 2)]} sec={sec} />;
    body = <Transition J={J} A={A} B={B} p={(sec - J.start) / J.dur} sec={sec} />;
  } else {
    const L = LAYERS.find((l) => sec >= l.in && sec < l.out) ?? LAYERS[LAYERS.length - 1];
    body = <LayerView L={L} sec={sec} />;
  }
  return (
    <AbsoluteFill style={{ background: '#FAF6EC', overflow: 'hidden' }}>
      {body}
      <Audio src={staticFile('voice.wav')} />
    </AbsoluteFill>
  );
};

export const duration = DURATION;
// every join's first frame and length, for frames.mjs joins
export const JOINS = JOINS_T.map((j) => ({ at: f(j.start), len: Math.round(j.dur * FPS) }));
