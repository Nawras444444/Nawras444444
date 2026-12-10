// The timeline, derived from the voice: each join starts once the last word of the outgoing cut has been heard and
// ends as the first word of the next cut is spoken. Every frame number in the film comes from here.
import { chain } from '../../kit';
import { type Cam, type Cut, END_S, FPS, type InterT, type IntraT, SCENES } from './data';

export type JoinType = 'cam' | IntraT | InterT;

const DUR: Record<JoinType, number> = {
  cam: 0.95,
  wipeH: 0.7, crossZoom: 0.7, iris: 0.8, slideUp: 0.7, wipeDiag: 0.7, dissolveDown: 0.75, zoomThrough: 0.9, wipeUp: 0.75,
  slideH: 0.7, bands: 0.95, blinds: 0.85, shape: 0.85, slideV: 0.7, split: 0.8, crossZoomTwist: 0.75,
};

export type CutT = { scene: number; idx: number; cut: Cut; t: number[]; exit: number };
export type JoinT = { type: JoinType; start: number; dur: number; from: number; to: number };

const cuts: CutT[] = [];
SCENES.forEach((sc, si) => sc.cuts.forEach((cut, idx) => cuts.push({ scene: si, idx, cut, t: cut.text.flatMap((x) => x.t), exit: Infinity })));

const joins: JoinT[] = [];
for (let k = 0; k < cuts.length - 1; k++) {
  const a = cuts[k];
  const b = cuts[k + 1];
  const sc = SCENES[a.scene];
  const type: JoinType = a.idx === 1 ? sc.intra : a.idx === 3 ? sc.outro! : 'cam';
  const dur = DUR[type];
  const last = a.t[a.t.length - 1];
  // the outgoing last word is still being spoken until the next phrase starts: leave late, land early
  const start = Math.max(last + 0.5, b.t[0] - dur * 0.62);
  // the incoming words wait until the new picture is mostly there
  let prev = start + dur * 0.45 - 0.12;
  b.t = b.t.map((w) => (prev = Math.max(w, prev + 0.12)));
  a.exit = start;
  joins.push({ type, start, dur, from: k, to: k + 1 });
}

// cut.text holds one or two blocks: split the shifted times back onto them
export const CUTS = cuts.map((c) => {
  let i = 0;
  const text = c.cut.text.map((x) => ({ ...x, t: x.t.map(() => c.t[i++]) }));
  return { ...c, text };
});
export const JOINS_T = joins;

export const f = (sec: number) => Math.round(sec * FPS);
export const DURATION = f(END_S);

// A layer is one half of one scene: two cuts that share a picture and a camera.
export type Layer = { scene: number; half: 0 | 1; cuts: [number, number]; in: number; out: number; move: JoinT };
export const LAYERS: Layer[] = [];
for (let si = 0; si < SCENES.length; si++) {
  for (const half of [0, 1] as const) {
    const c0 = si * 4 + half * 2;
    const enter = joins[c0 - 1];
    const leave = joins[c0 + 1];
    LAYERS.push({
      scene: si,
      half,
      cuts: [c0, c0 + 1],
      in: enter ? enter.start : -1,
      out: leave ? leave.start + leave.dur : END_S + 1,
      move: joins[c0],
    });
  }
}

/** The camera of a layer at a time (seconds): source point at the frame's centre and the scale. */
export const camAt = (L: Layer, sec: number) => {
  const [a, b] = [CUTS[L.cuts[0]].cut.cam, CUTS[L.cuts[1]].cut.cam];
  const toC = ([fx, fy, sx, sy, s]: Cam) => [fx - (sx - 540) / s, fy - (sy - 960) / s, Math.log(s)] as const;
  const k = [
    [L.in - 0.3, toC(a[0])],
    [L.move.start, toC(a[1])],
    [L.move.start + L.move.dur, toC(b[0])],
    [L.out + 0.3, toC(b[1])],
  ] as const;
  const v = (i: number) => chain(sec, k.map(([t, c]) => [t, c[i]] as const));
  const s = Math.exp(v(2));
  // a slow handheld drift in screen px on top of the keys, so no hold is ever still
  const ph = L.scene * 1.7 + L.half * 2.3;
  const dx = 10 * Math.sin(sec / 3.1 + ph) + 4 * Math.sin(sec / 1.9 + ph * 2);
  const dy = 7 * Math.sin(sec / 3.7 + ph * 1.3) + 3 * Math.sin(sec / 2.3 + ph);
  return { cx: v(0) + dx / s, cy: v(1) + dy / s, s: s * (1 + 0.006 * Math.sin(sec / 4.3 + ph)) };
};

/** A source point of a layer to the screen at a time. */
export const toScreen = (L: Layer, sec: number, x: number, y: number) => {
  const c = camAt(L, sec);
  return [540 + (x - c.cx) * c.s, 960 + (y - c.cy) * c.s] as const;
};
