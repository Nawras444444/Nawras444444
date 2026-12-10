// The film's single timeline: 32 shots (8 grid images x 4 panels, in brief order), their text, camera, effects and
// the join into the next shot. All times are seconds on the edited voice-over (public/audio/vo.flac, which already
// carries a 0.3 s lead-in). Positions are fractions of the 1080x1920 frame. Plain TS (no TSX) so node can read it
// with --experimental-strip-types to build the audio cue sheet.

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const END_S = 162.67;
export const f = (s: number) => Math.round(s * FPS);

export type Anim = 'rise' | 'blur' | 'scale' | 'flip' | 'drop' | 'wipe' | 'track';
export type Item = {
  text: string; // '|' forces a line break
  at: number;
  out?: number;
  times?: number[]; // per-word arrival (seconds), synced to the voice-over
  hl?: string[]; // words drawn in the accent with an underline
  seq?: boolean; // highlight moves word to word (the last one keeps it)
  size: number;
  kind?: 'head' | 'sub';
  anim?: Anim;
  row?: number; // items sharing a row replace each other in place
  color?: string;
  dot?: boolean;
};
export type Block = { x: 'center' | 'left'; v: 'top' | 'bottom' | 'mid'; y: number; w: number; items: Item[]; rule?: boolean };
export type Cam = {
  s: [number, number];
  a: [number, number]; // zoom anchor (fraction of frame)
  a1?: [number, number]; // anchor at the end (a tilt or pan)
  dx?: [number, number]; // pan, fraction of frame (clamped to the zoom's slack)
  dy?: [number, number];
  r?: [number, number]; // rotation, degrees
  curve?: 'soft' | 'push' | 'ramp' | 'log' | 'pull';
};
export type Fx =
  | { k: 'ring'; x: number; y: number; r: number; at: number; dur: number; from: number; sweep: number; w?: number }
  | { k: 'clockRing'; x: number; y: number; r: number }
  | { k: 'sand'; x: number; y0: number; y1: number; w?: number }
  | { k: 'rain'; x0: number; x1: number; y0: number; y1: number }
  | { k: 'spots'; spots: { x: number; y: number; r: number; at: number }[] }
  | { k: 'glow'; x: number; y: number; r: number; at: number; dur: number; peak?: number; color?: string; hold?: boolean }
  | { k: 'glint'; x: number; y: number; r: number; at: number; dur: number }
  | { k: 'unveil'; x: number; y: number; r: number; at: number; dur: number }
  | { k: 'grow'; x: number; y: number; r: number; at: number; dur: number; amount: number }
  | { k: 'pulses'; pts: { x: number; y: number; at: number }[]; r?: number }
  | { k: 'steam'; x: number; y: number }
  | { k: 'connect'; pts: { x: number; y: number; at: number }[] }
  | { k: 'rise'; x: number; y0: number; y1: number; at: number; dur: number }
  | { k: 'sparkles'; pts: { x: number; y: number }[]; at: number }
  | { k: 'shards'; x: number; y: number; w: number }
  | { k: 'screenGlow'; x: number; y: number }
  | { k: 'mapLines'; at: number; dur: number }
  | { k: 'double'; at: number; dur: number };
export type ScreenFx =
  | { k: 'dust'; n?: number; seed: number; color?: string; speed?: number }
  | { k: 'sweep'; at: number; dur: number; angle?: number; color?: string; strength?: number }
  | { k: 'arrow'; x: number; y: number; at: number }
  | { k: 'bokeh'; seed: number }
  | { k: 'warmSpread'; x: number; y: number; at: number; dur: number };
export type JoinKind =
  | 'zoom' | 'push' | 'match' | 'diag' | 'strips' | 'whip' | 'iris' | 'split' | 'dissolve' | 'slit' | 'light' | 'dark' | 'golden';
export type Join = {
  kind: JoinKind;
  len: number; // frames
  dir?: 'left' | 'right' | 'up' | 'down';
  a?: [number, number]; // a point on the outgoing shot
  b?: [number, number]; // a point on the incoming shot
  axis?: 'h' | 'v';
};
export type Shot = {
  id: number;
  img: string;
  t0: number;
  cam: Cam;
  blocks: Block[];
  fx?: Fx[];
  screen?: ScreenFx[];
  scrim?: 'top' | 'bottom' | 'none' | 'left' | 'mid';
  join?: Join; // into the next shot
};

const BL = (y = 1490) => ({ x: 'center' as const, v: 'bottom' as const, y, w: 860 });
const BLL = (w = 760, y = 1490) => ({ x: 'left' as const, v: 'bottom' as const, y, w });
const TP = (y = 262, w = 900) => ({ x: 'center' as const, v: 'top' as const, y, w });
const TPL = (w = 640, y = 262) => ({ x: 'left' as const, v: 'top' as const, y, w });

export const SHOTS: Shot[] = [
  // ───────── Scene 01: the question ─────────
  {
    id: 1, img: 's1p1', t0: 0,
    cam: { s: [1.02, 1.2], a: [0.56, 0.3], curve: 'push' },
    blocks: [{ ...BL(1470), items: [{ text: 'لماذا نؤجل|الحياة؟', at: 0.3, times: [0.3, 1.0, 1.8], hl: ['الحياة؟'], size: 132, anim: 'rise' }] }],
    fx: [{ k: 'ring', x: 0.52, y: 0.36, r: 0.53, at: 0.0, dur: 3.2, from: 200, sweep: 150, w: 5 }],
    screen: [{ k: 'dust', seed: 1 }],
    scrim: 'bottom',
    join: { kind: 'zoom', len: 16 },
  },
  {
    id: 2, img: 's1p2', t0: 5.75,
    cam: { s: [1.0, 1.16], a: [0.76, 0.52], curve: 'push' },
    blocks: [{ ...BL(1480), items: [
      { text: 'كم مرة قلت لنفسك:|سأبدأ...', at: 6.0, out: 8.75, size: 62, kind: 'sub', anim: 'track', dot: true },
      { text: 'حتى تتحسن|الظروف؟', at: 9.08, times: [9.08, 9.72, 10.4], hl: ['الظروف؟'], size: 124, anim: 'blur' },
    ] }],
    fx: [{ k: 'sand', x: 0.765, y0: 0.515, y1: 0.635 }, { k: 'glow', x: 0.765, y: 0.66, r: 0.16, at: 6, dur: 3, peak: 0.35 }],
    scrim: 'bottom',
    join: { kind: 'push', len: 16, dir: 'left' },
  },
  {
    id: 3, img: 's1p3', t0: 12.0,
    cam: { s: [1.1, 1.12], a: [0.5, 0.5], dx: [0.035, -0.035], curve: 'soft' },
    blocks: [{ ...TP(262), items: [
      { text: 'ننتظر اللحظة المناسبة...', at: 12.2, size: 78, kind: 'head', anim: 'wipe', row: 0 },
      { text: 'عندما أجد العمل المناسب', at: 13.18, out: 15.2, size: 54, kind: 'sub', anim: 'rise', row: 1, dot: true },
      { text: 'عندما تختفي المشاكل', at: 15.38, size: 54, kind: 'sub', anim: 'rise', row: 1, dot: true },
    ] }],
    screen: [{ k: 'sweep', at: 12.4, dur: 3.4, angle: -30, strength: 0.32 }, { k: 'dust', seed: 3, speed: 0.6 }],
    scrim: 'top',
    join: { kind: 'match', len: 18, a: [0.755, 0.43], b: [0.56, 0.37] },
  },
  {
    id: 4, img: 's1p4', t0: 17.7,
    cam: { s: [1.0, 1.16], a: [0.42, 0.6], curve: 'push' },
    blocks: [{ ...TPL(600, 262), rule: true, items: [
      { text: 'لكن|متى تأتي؟', at: 17.98, times: [17.98, 18.5, 18.85], size: 124, anim: 'flip', row: 0 },
      { text: 'حياتك تمرّ|بينما أنت تنتظر', at: 20.4, hl: ['تنتظر'], size: 54, kind: 'sub', anim: 'rise', row: 1 },
    ] }],
    screen: [{ k: 'arrow', x: 0.2, y: 0.6, at: 19.0 }],
    scrim: 'top',
    join: { kind: 'diag', len: 20 },
  },
  // ───────── Scene 02: waiting for perfect conditions ─────────
  {
    id: 5, img: 's2p1', t0: 24.5,
    cam: { s: [1.0, 1.12], a: [0.45, 0.33], curve: 'push' },
    blocks: [{ ...BL(1480), items: [{ text: 'ننتظر|الاستقرار المالي', at: 24.72, times: [24.72, 25.42, 25.95], hl: ['الاستقرار'], size: 118, anim: 'rise' }] }],
    fx: [{ k: 'screenGlow', x: 0.72, y: 0.66 }],
    scrim: 'bottom',
    join: { kind: 'strips', len: 18 },
  },
  {
    id: 6, img: 's2p2', t0: 28.85,
    cam: { s: [1.2, 1.0], a: [0.5, 0.5], curve: 'pull' },
    blocks: [{ x: 'center', v: 'mid', y: 800, w: 760, items: [
      { text: 'وننتظر النجاح|والامتلاك', at: 29.0, out: 31.85, size: 104, anim: 'scale' },
      { text: 'نؤجل السفر واللقاءات', at: 32.05, size: 60, kind: 'sub', anim: 'wipe', dot: true },
    ] }],
    fx: [
      { k: 'spots', spots: [{ x: 0.5, y: 0.24, r: 0.3, at: 28.85 }, { x: 0.56, y: 0.47, r: 0.32, at: 29.5 }, { x: 0.25, y: 0.72, r: 0.2, at: 30.15 }, { x: 0.69, y: 0.75, r: 0.2, at: 30.7 }] },
      { k: 'sparkles', pts: [{ x: 0.36, y: 0.54 }, { x: 0.52, y: 0.5 }, { x: 0.68, y: 0.55 }, { x: 0.44, y: 0.64 }, { x: 0.6, y: 0.66 }], at: 30.0 },
    ],
    scrim: 'none',
    join: { kind: 'whip', len: 10, dir: 'left' },
  },
  {
    id: 7, img: 's2p3', t0: 34.2,
    cam: { s: [1.02, 1.09], a: [0.43, 0.5], r: [0, -1.2], curve: 'soft' },
    blocks: [{ ...BL(1490), items: [{ text: 'وننتظر|الوقت المناسب', at: 34.4, times: [34.4, 34.85, 35.3], hl: ['الوقت'], size: 116, anim: 'wipe' }] }],
    fx: [{ k: 'clockRing', x: 0.432, y: 0.515, r: 0.315 }],
    scrim: 'bottom',
    join: { kind: 'push', len: 18, dir: 'down' },
  },
  {
    id: 8, img: 's2p4', t0: 38.95,
    cam: { s: [1.07, 1.07], a: [0.5, 0.5], dx: [-0.025, 0.025], curve: 'soft' },
    blocks: [{ ...BLL(720, 1490), items: [
      { text: 'وننتظر|اختفاء المشاكل', at: 39.2, size: 110, anim: 'drop', row: 0 },
      { text: 'كأن الحياة يجب أن تصبح|مثالية أولاً', at: 40.6, size: 50, kind: 'sub', anim: 'rise', row: 1 },
    ] }],
    fx: [{ k: 'rain', x0: 0.5, x1: 1.0, y0: 0.0, y1: 0.63 }],
    scrim: 'bottom',
    join: { kind: 'iris', len: 24, b: [0.865, 0.15] },
  },
  // ───────── Scene 03: the illusion of the perfect moment ─────────
  {
    id: 9, img: 's3p1', t0: 44.3,
    cam: { s: [1.0, 1.2], a: [0.84, 0.16], curve: 'log' },
    blocks: [{ ...TPL(640, 262), items: [
      { text: 'لكن الحقيقة', at: 44.5, size: 58, kind: 'sub', anim: 'track', row: 0, dot: true },
      { text: 'اللحظة|المثالية...', at: 45.6, times: [45.6, 46.15], size: 118, anim: 'rise', row: 1 },
    ] }],
    fx: [{ k: 'glow', x: 0.865, y: 0.15, r: 0.22, at: 44.3, dur: 3.4, peak: 0.55, hold: true }],
    screen: [{ k: 'dust', seed: 9, speed: 0.5 }],
    scrim: 'top',
    join: { kind: 'split', len: 18, axis: 'h' },
  },
  {
    id: 10, img: 's3p2', t0: 47.75,
    cam: { s: [1.0, 1.13], a: [0.5, 0.48], curve: 'push' },
    blocks: [
      { x: 'center', v: 'mid', y: 545, w: 520, items: [
        { text: 'قد لا تأتي', at: 47.84, times: [47.84, 48.3, 48.6], size: 84, anim: 'rise', row: 0 },
        { text: 'أبداً', at: 49.08, size: 210, anim: 'scale', row: 1, color: '#FFB347' },
      ] },
      { x: 'center', v: 'mid', y: 1215, w: 640, items: [{ text: 'كلما حققنا شرطاً،|ظهر شرط آخر', at: 50.3, size: 52, kind: 'sub', anim: 'wipe' }] },
    ],
    fx: [{ k: 'sand', x: 0.5, y0: 0.495, y1: 0.7, w: 1.4 }, { k: 'glint', x: 0.5, y: 0.32, r: 0.28, at: 48.4, dur: 1.6 }],
    scrim: 'none',
    join: { kind: 'dissolve', len: 22 },
  },
  {
    id: 11, img: 's3p3', t0: 53.45,
    cam: { s: [1.05, 1.12], a: [0.48, 0.32], curve: 'soft' },
    blocks: [{ ...BL(1480), items: [{ text: 'كلما|اقتربنا...', at: 53.6, times: [53.6, 54.5], size: 126, anim: 'blur' }] }],
    fx: [{ k: 'unveil', x: 0.74, y: 0.2, r: 0.34, at: 53.3, dur: 1.8 }, { k: 'double', at: 53.4, dur: 2.4 }],
    scrim: 'bottom',
    join: { kind: 'slit', len: 18, axis: 'v' },
  },
  {
    id: 12, img: 's3p4', t0: 55.9,
    cam: { s: [1.0, 1.32], a: [0.55, 0.46], curve: 'log' },
    blocks: [{ ...TP(282, 560), items: [{ text: 'ظهر انتظار|جديد', at: 56.1, times: [56.1, 56.5, 57.0], hl: ['انتظار'], size: 104, anim: 'rise' }] }],
    fx: [{ k: 'glow', x: 0.55, y: 0.44, r: 0.2, at: 55.9, dur: 4, peak: 0.6, hold: true }],
    scrim: 'top',
    join: { kind: 'light', len: 22 },
  },
  // ───────── Scene 04: the price of postponement ─────────
  {
    id: 13, img: 's4p1', t0: 59.95,
    cam: { s: [1.1, 1.04], a: [0.5, 0.55], r: [-2.2, 0], dy: [0.02, 0], curve: 'soft' },
    blocks: [{ ...TP(258, 940), items: [{ text: 'الذكريات لا تنتظر', at: 60.3, size: 102, anim: 'wipe' }] }],
    screen: [{ k: 'sweep', at: 60.0, dur: 2.6, angle: 24, strength: 0.28 }],
    scrim: 'top',
    join: { kind: 'iris', len: 20, b: [0.52, 0.47] },
  },
  {
    id: 14, img: 's4p2', t0: 63.95,
    cam: { s: [1.05, 1.12], a: [0.52, 0.47], r: [0, 2.6], curve: 'soft' },
    blocks: [{ ...TPL(520, 270), items: [{ text: 'الوقت|لا يعود', at: 64.1, times: [64.1, 64.6, 64.9], hl: ['لا', 'يعود'], size: 124, anim: 'flip' }] }],
    fx: [{ k: 'glint', x: 0.52, y: 0.47, r: 0.44, at: 64.4, dur: 2.0 }, { k: 'shards', x: 0.56, y: 0.86, w: 0.4 }],
    scrim: 'top',
    join: { kind: 'push', len: 16, dir: 'left' },
  },
  {
    id: 15, img: 's4p3', t0: 67.4,
    cam: { s: [1.07, 1.07], a: [0.5, 0.5], dx: [-0.03, 0.03], curve: 'soft' },
    blocks: [{ ...BLL(700, 1490), items: [{ text: 'تمرّ|السنوات...', at: 67.6, times: [67.6, 68.1], size: 126, anim: 'rise' }] }],
    fx: [{ k: 'rain', x0: 0.62, x1: 1.0, y0: 0.0, y1: 0.7 }, { k: 'glow', x: 0.79, y: 0.24, r: 0.12, at: 67.4, dur: 4, peak: 0.4, hold: true }],
    scrim: 'bottom',
    join: { kind: 'dissolve', len: 24 },
  },
  {
    id: 16, img: 's4p4', t0: 71.5,
    cam: { s: [1.0, 1.2], a: [0.75, 0.32], curve: 'push' },
    blocks: [{ ...BL(1490), items: [
      { text: 'أمضينا حياتنا|نستعد للحياة', at: 71.7, out: 74.05, size: 62, kind: 'sub', anim: 'track' },
      { text: 'وقد نندم|على ما لم نعشه', at: 74.36, times: [74.36, 74.82, 75.2, 75.5, 75.8], size: 112, anim: 'blur' },
    ] }],
    fx: [{ k: 'glow', x: 0.755, y: 0.32, r: 0.18, at: 73.6, dur: 2.4, peak: 0.42, color: '255,190,120', hold: true }],
    scrim: 'bottom',
    join: { kind: 'dark', len: 30 },
  },
  // ───────── Scene 05: fear and perfectionism ─────────
  {
    id: 17, img: 's5p1', t0: 77.6,
    cam: { s: [1.0, 1.17], a: [0.32, 0.5], curve: 'push' },
    blocks: [{ ...BL(1500), items: [{ text: 'أحياناً|المشكلة ليست الظروف', at: 78.12, times: [78.12, 78.6, 79.0, 79.58], size: 96, anim: 'rise' }] }],
    fx: [{ k: 'grow', x: 0.66, y: 0.26, r: 0.5, at: 77.4, dur: 3.6, amount: 0.09 }],
    scrim: 'bottom',
    join: { kind: 'zoom', len: 16 },
  },
  {
    id: 18, img: 's5p2', t0: 80.95,
    cam: { s: [1.0, 1.24], a: [0.5, 0.55], curve: 'ramp' },
    blocks: [{ ...BL(1500), items: [{ text: 'بل خوفنا|من الفشل', at: 81.08, times: [81.08, 81.44, 82.02, 82.18], hl: ['الفشل'], size: 124, anim: 'drop' }] }],
    scrim: 'bottom',
    join: { kind: 'diag', len: 20 },
  },
  {
    id: 19, img: 's5p3', t0: 86.0,
    cam: { s: [1.13, 1.04], a: [0.5, 0.42], dy: [0.025, -0.02], curve: 'soft' },
    blocks: [{ ...TP(262), items: [{ text: 'نخاف|من الخطأ', at: 86.2, times: [86.2, 86.5, 86.74], size: 124, anim: 'scale' }] }],
    fx: [{ k: 'mapLines', at: 86.2, dur: 3.2 }],
    scrim: 'top',
    join: { kind: 'slit', len: 18, axis: 'h' },
  },
  {
    id: 20, img: 's5p4', t0: 89.75,
    cam: { s: [1.0, 1.11], a: [0.62, 0.42], curve: 'push' },
    blocks: [{ ...TPL(560, 262), rule: true, items: [
      { text: 'فنختار|الانتظار', at: 89.92, times: [89.92, 90.44], hl: ['الانتظار'], size: 124, anim: 'rise', row: 0 },
      { text: 'لأنه يبدو أكثر أماناً|من المحاولة', at: 91.2, size: 50, kind: 'sub', anim: 'rise', row: 1 },
    ] }],
    fx: [{ k: 'glow', x: 0.14, y: 0.615, r: 0.2, at: 90.3, dur: 2.2, peak: 0.6 }],
    scrim: 'top',
    join: { kind: 'iris', len: 24, a: [0.14, 0.615], b: [0.82, 0.12] },
  },
  // ───────── Scene 06: start with what you have ─────────
  {
    id: 21, img: 's6p1', t0: 95.3,
    cam: { s: [1.03, 1.09], a: [0.5, 0.45], dx: [0.015, -0.015], curve: 'soft' },
    blocks: [{ ...TPL(700, 244), items: [
      { text: 'لا تحتاج أن تمتلك|كل شيء', at: 95.6, out: 99.45, size: 60, kind: 'sub', anim: 'wipe', dot: true },
      { text: 'ابدأ بما تملك', at: 99.86, times: [99.86, 100.66, 100.94], hl: ['ابدأ'], size: 130, anim: 'scale' },
    ] }],
    fx: [{ k: 'glow', x: 0.88, y: 0.13, r: 0.14, at: 95.3, dur: 5, peak: 0.45, hold: true }],
    scrim: 'top',
    join: { kind: 'match', len: 18, a: [0.89, 0.135], b: [0.815, 0.52] },
  },
  {
    id: 22, img: 's6p2', t0: 102.0,
    cam: { s: [1.32, 1.02], a: [0.56, 0.7], a1: [0.55, 0.5], curve: 'log' },
    blocks: [{ ...BL(1490), items: [{ text: 'حتى لو كانت|البداية صغيرة', at: 102.15, hl: ['صغيرة'], size: 106, anim: 'rise' }] }],
    fx: [{ k: 'glow', x: 0.815, y: 0.52, r: 0.2, at: 102.2, dur: 2.2, peak: 0.55, hold: true }],
    screen: [{ k: 'dust', seed: 22, speed: 0.4 }],
    scrim: 'bottom',
    join: { kind: 'push', len: 18, dir: 'up' },
  },
  {
    id: 23, img: 's6p3', t0: 104.6,
    cam: { s: [1.09, 1.09], a: [0.5, 0.5], dy: [0.035, -0.035], curve: 'soft' },
    blocks: [{ ...BL(1490), items: [{ text: 'تقدّم|خطوة بخطوة', at: 104.75, times: [104.75, 105.1, 105.45], size: 120, anim: 'flip' }] }],
    screen: [{ k: 'dust', seed: 23, n: 30, speed: 1.6 }],
    scrim: 'bottom',
    join: { kind: 'whip', len: 10, dir: 'right' },
  },
  {
    id: 24, img: 's6p4', t0: 108.3,
    cam: { s: [1.0, 1.22], a: [0.45, 0.5], dx: [0.0, 0.03], curve: 'push' },
    blocks: [{ ...TP(250, 940), items: [
      { text: 'تعلّم، حاول، ثم تطوّر', at: 108.5, times: [108.5, 109.2, 109.9, 110.2], seq: true, size: 100, anim: 'rise', row: 0 },
      { text: 'بل عندما تقرر ألا تنتظر أكثر', at: 110.8, size: 52, kind: 'sub', anim: 'track', row: 1 },
    ] }],
    fx: [{ k: 'connect', pts: [{ x: 0.42, y: 0.745, at: 108.5 }, { x: 0.31, y: 0.6, at: 109.2 }, { x: 0.6, y: 0.33, at: 109.9 }] }],
    // the decision: a band of warm light crosses the desk under «بل عندما تقرر»
    screen: [{ k: 'sweep', at: 111.2, dur: 3.6, angle: -30, strength: 0.26 }],
    scrim: 'top',
    join: { kind: 'push', len: 22, dir: 'up' },
  },
  // ───────── Scene 07: live now ─────────
  {
    id: 25, img: 's7p1', t0: 115.0,
    cam: { s: [1.0, 1.1], a: [0.42, 0.3], curve: 'push' },
    blocks: [{ ...BL(1480), items: [{ text: 'عِش|اللحظة', at: 116.45, times: [116.45, 116.95], hl: ['اللحظة'], size: 152, anim: 'blur' }] }],
    screen: [{ k: 'sweep', at: 115.2, dur: 3.2, angle: -18, color: '255,170,80', strength: 0.3 }],
    scrim: 'bottom',
    join: { kind: 'diag', len: 20 },
  },
  {
    id: 26, img: 's7p2', t0: 118.35,
    cam: { s: [1.0, 1.08], a: [0.4, 0.62], curve: 'push' },
    blocks: [{ ...TPL(560, 258), items: [{ text: 'السعادة|في التفاصيل|الصغيرة', at: 118.5, size: 94, anim: 'rise' }] }],
    fx: [
      { k: 'steam', x: 0.83, y: 0.22 },
      { k: 'pulses', r: 0.075, pts: [{ x: 0.115, y: 0.585, at: 119.6 }, { x: 0.19, y: 0.652, at: 120.3 }, { x: 0.27, y: 0.72, at: 121.0 }, { x: 0.37, y: 0.79, at: 121.7 }] },
    ],
    scrim: 'top',
    join: { kind: 'split', len: 18, axis: 'v' },
  },
  {
    id: 27, img: 's7p3', t0: 122.3,
    cam: { s: [1.36, 1.0], a: [0.5, 0.3], curve: 'pull' },
    blocks: [{ ...BL(1490), items: [
      { text: 'اكتشف، جرّب،|واستمتع', at: 122.44, out: 127.1, times: [122.44, 123.2, 124.0], size: 112, anim: 'scale' },
      { text: 'لا تجعل سعادتك|مؤجلة', at: 127.43, size: 72, kind: 'sub', anim: 'wipe' },
    ] }],
    fx: [{ k: 'glow', x: 0.82, y: 0.36, r: 0.2, at: 122.3, dur: 5, peak: 0.5, hold: true }],
    scrim: 'bottom',
    join: { kind: 'zoom', len: 16 },
  },
  {
    id: 28, img: 's7p4', t0: 130.9,
    cam: { s: [1.0, 1.1], a: [0.62, 0.34], curve: 'soft' },
    blocks: [{ x: 'left', v: 'mid', y: 745, w: 560, items: [
      { text: 'اصنع مستقبلك|من اليوم', at: 131.1, out: 134.9, size: 106, anim: 'rise' },
      { text: 'فالحياة لحظات|نعيشها في الطريق', at: 135.2, size: 66, kind: 'sub', anim: 'track' },
    ] }],
    fx: [
      { k: 'rise', x: 0.61, y0: 0.54, y1: 0.1, at: 131.6, dur: 3.2 },
      { k: 'sparkles', pts: [{ x: 0.66, y: 0.56 }, { x: 0.74, y: 0.6 }, { x: 0.62, y: 0.7 }, { x: 0.78, y: 0.72 }, { x: 0.3, y: 0.83 }], at: 133.0 },
    ],
    scrim: 'left',
    join: { kind: 'golden', len: 30 },
  },
  // ───────── Scene 08: conclusion ─────────
  {
    id: 29, img: 's8p1', t0: 138.85,
    cam: { s: [1.0, 1.15], a: [0.45, 0.3], curve: 'push' },
    blocks: [{ ...BL(1480), items: [
      { text: 'تذكّر دائماً...', at: 139.0, out: 140.4, size: 64, kind: 'sub', anim: 'track', dot: true },
      { text: 'لا تنتظر|الحياة', at: 140.65, times: [140.65, 141.0, 142.05], hl: ['الحياة'], size: 132, anim: 'rise' },
    ] }],
    fx: [{ k: 'glow', x: 0.84, y: 0.5, r: 0.26, at: 139.6, dur: 2.5, peak: 0.45, hold: true }],
    screen: [{ k: 'bokeh', seed: 29 }],
    scrim: 'bottom',
    join: { kind: 'dissolve', len: 24 },
  },
  {
    id: 30, img: 's8p2', t0: 143.25,
    cam: { s: [1.26, 1.0], a: [0.5, 0.55], curve: 'pull' },
    blocks: [{ x: 'left', v: 'mid', y: 660, w: 660, items: [{ text: 'حتى تصبح|مثالية', at: 143.35, times: [143.35, 143.7, 144.1], size: 120, anim: 'blur' }] }],
    fx: [{ k: 'glow', x: 0.7, y: 0.52, r: 0.2, at: 143.2, dur: 3, peak: 0.5, hold: true }],
    scrim: 'mid',
    join: { kind: 'strips', len: 18 },
  },
  {
    id: 31, img: 's8p3', t0: 146.1,
    cam: { s: [1.0, 1.08], a: [0.4, 0.38], curve: 'push' },
    blocks: [{ ...BL(1490), items: [{ text: 'كل يوم|فرصة جديدة', at: 146.4, times: [146.4, 146.75, 147.3, 147.7], size: 122, anim: 'rise' }] }],
    fx: [
      { k: 'pulses', r: 0.05, pts: [0.11, 0.19, 0.28, 0.36, 0.44].flatMap((x, i) => [
        { x, y: 0.333, at: 146.7 + i * 0.32 },
        { x: x + 0.005, y: 0.425, at: 148.3 + i * 0.32 },
      ]) },
      { k: 'sand', x: 0.875, y0: 0.425, y1: 0.49, w: 1 },
    ],
    scrim: 'bottom',
    join: { kind: 'light', len: 24 },
  },
  {
    id: 32, img: 's8p4', t0: 151.95,
    cam: { s: [1.42, 1.0], a: [0.5, 0.36], curve: 'pull' },
    blocks: [
      { ...TP(242, 960), items: [{ text: 'الحياة تحدث الآن', at: 156.29, times: [156.29, 157.51, 158.05], hl: ['الآن'], size: 128, anim: 'scale' }] },
      { ...BL(1480), items: [
        { text: 'فالحياة لا تنتظر|أن تتحسن الظروف', at: 152.1, out: 155.75, size: 64, kind: 'sub', anim: 'wipe' },
        { text: 'عِش بما تملك،|وابدأ من حيث أنت.', at: 158.7, size: 64, kind: 'sub', anim: 'rise' },
      ] },
    ],
    screen: [{ k: 'warmSpread', x: 0.8, y: 0.57, at: 153.0, dur: 6.5 }],
    scrim: 'bottom',
  },
];

// shot i runs [t0_i, t0_{i+1}); the last one runs to END_S
export const shotEnd = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : END_S);

// Scenes, for the music's energy plan and the cue sheet
export const SCENES = [0, 24.5, 44.3, 59.95, 77.6, 95.3, 115.0, 138.85, END_S];
