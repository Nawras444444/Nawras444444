// Every shot of the film: 8 scenes x 4 cuts. Cameras are in the source image's pixels (756x1344, the upload's size;
// the served file is a 4x upscale). A camera puts source point f on screen point at with scale s (screen px per
// source px). Word times are the voiceover's own (whisper word timestamps, seconds).

export type Cam = readonly [fx: number, fy: number, sx: number, sy: number, s: number];

export type Fx =
  | 'shake' | 'underline' | 'pop' | 'glow' | 'marker' | 'circle' | 'ghost' | 'scatter' | 'stamp' | 'erase'
  | 'arrow' | 'star' | 'check' | 'sheen' | 'drop' | 'droop' | 'dim' | 'impact';

export type Pos = 'tl' | 'tr' | 'tc' | 'bl' | 'br' | 'bc';

export type Txt = {
  kind: 'h' | 's' | 'xl';
  words: string[];
  t: number[];
  key: readonly [number, number];
  color: string;
  fx: Fx;
  pos: Pos;
  /** top of the block (tl/tr/tc) or bottom of the block (bl/br/bc), screen px */
  y: number;
  ink?: string;
  dark?: boolean;
};

export type ShapeKind =
  | 'ring' | 'dashArc' | 'dots' | 'sparkle' | 'sun' | 'trendDown' | 'bars' | 'confetti' | 'focus' | 'wave'
  | 'shards' | 'rings' | 'lamp' | 'floaters' | 'links' | 'arrowsFly' | 'chevrons' | 'rays' | 'plus';

export type Shape = { kind: ShapeKind; x: number; y: number; size: number; color: string; delay?: number; pts?: number[][]; src?: boolean };

export type Cut = { cam: readonly [Cam, Cam]; text: Txt[]; shapes?: Shape[] };

export type Half = { y0: number; y1: number; g: readonly [string, string] };

export type IntraT = 'wipeH' | 'crossZoom' | 'iris' | 'slideUp' | 'wipeDiag' | 'dissolveDown' | 'zoomThrough' | 'wipeUp';
export type InterT = 'slideH' | 'bands' | 'blinds' | 'shape' | 'slideV' | 'split' | 'crossZoomTwist';

export type Scene = {
  img: string;
  halves: readonly [Half, Half];
  cuts: readonly [Cut, Cut, Cut, Cut];
  intra: IntraT;
  /** where the intra transition centres, source px: iris on the incoming face, zoomThrough on the outgoing screen */
  origin?: readonly [number, number];
  accent: string;
  outro?: InterT;
};

export const C = {
  navy: '#1E2A44',
  cream: '#FFF6E8',
  amber: '#D98A1F',
  coral: '#E5674F',
  teal: '#17807F',
  saffron: '#E2A100',
  cobalt: '#2F58CF',
  mint: '#2E9E7A',
  mauve: '#9A6A8E',
  slate: '#5E6884',
  violet: '#4E3A86',
  terracotta: '#C45A37',
  royal: '#3253B4',
  gold: '#C98700',
  greyViolet: '#7A6A9A',
  blueGrey: '#64748C',
  sage: '#4F8A57',
  fadedViolet: '#BBA8F5',
  crimson: '#A3233A',
  orange: '#F2A65A',
} as const;

const h = (words: string, t: number[], key: [number, number], color: string, fx: Fx, pos: Pos, y: number, o: Partial<Txt> = {}): Txt => ({
  kind: 'h', words: words.split(' '), t, key, color, fx, pos, y, ...o,
});
const s = (words: string, t: number[], key: [number, number], color: string, fx: Fx, pos: Pos, y: number, o: Partial<Txt> = {}): Txt => ({
  kind: 's', words: words.split(' '), t, key, color, fx, pos, y, ...o,
});

const CREAM = '#FAF6EC';

export const SCENES: Scene[] = [
  {
    img: 'img/scene1.jpg',
    halves: [{ y0: 0, y1: 692, g: [CREAM, CREAM] }, { y0: 700, y1: 1344, g: [CREAM, '#F9F5EC'] }],
    accent: C.teal,
    intra: 'wipeH',
    outro: 'slideH',
    cuts: [
      {
        cam: [[380, 345, 560, 1190, 3.2], [382, 345, 560, 1190, 3.5]],
        text: [h('تنتظر المعدات المثالية؟', [0.0, 0.54, 1.22], [2, 2], C.amber, 'shake', 'tl', 180)],
        shapes: [{ kind: 'ring', x: 900, y: 300, size: 90, color: C.amber, delay: 0.3 }, { kind: 'dashArc', x: 860, y: 620, size: 220, color: C.coral, delay: 0.6 }],
      },
      {
        cam: [[378, 366, 540, 1066, 1.62], [378, 366, 540, 1058, 1.69]],
        text: [s('التعقيد يسرق منك البداية', [2.62, 3.36, 4.22, 4.56], [3, 3], C.coral, 'underline', 'tl', 330)],
      },
      {
        cam: [[245, 905, 430, 1060, 3.0], [245, 905, 430, 1060, 3.25]],
        text: [h('ابدأ بما تملك الآن', [5.59, 6.14, 6.46, 6.88], [3, 3], C.teal, 'pop', 'tr', 190)],
        shapes: [{ kind: 'plus', x: 130, y: 600, size: 54, color: C.teal, delay: 1.2 }],
      },
      {
        cam: [[368, 1000, 540, 692, 1.62], [376, 1000, 540, 684, 1.69]],
        text: [s('هاتفك وضوء النهار يكفيان لصناعة الأثر', [7.38, 8.5, 8.98, 9.6, 10.66, 11.4], [5, 5], C.saffron, 'glow', 'bc', 1585)],
        shapes: [{ kind: 'sun', x: 615, y: 765, size: 150, color: C.saffron, delay: 0.1, src: true }],
      },
    ],
  },
  {
    img: 'img/scene2.jpg',
    halves: [{ y0: 0, y1: 686, g: ['#FAF6ED', '#FAF6ED'] }, { y0: 690, y1: 1344, g: ['#FAF6ED', '#FAF6EC'] }],
    accent: C.cobalt,
    intra: 'crossZoom',
    outro: 'bands',
    cuts: [
      {
        cam: [[325, 245, 400, 1160, 3.2], [325, 245, 400, 1160, 3.45]],
        text: [h('صفر مشاهدات في البداية؟', [13.07, 13.42, 14.04, 14.24], [0, 0], C.coral, 'stamp', 'tr', 190)],
      },
      {
        cam: [[395, 411, 540, 1028, 1.64], [395, 411, 540, 1046, 1.70]],
        text: [s('الجميع يتوقف هنا.. إلا المستمرون', [15.26, 15.76, 16.4, 17.3, 17.64], [3, 4], C.teal, 'marker', 'tl', 330)],
        shapes: [{ kind: 'trendDown', x: 560, y: 860, size: 300, color: C.slate, delay: 0.1 }],
      },
      {
        cam: [[280, 860, 640, 1010, 3.0], [280, 860, 640, 1010, 3.22]],
        text: [h('طوّر مهاراتك مع كل فيديو', [19.2, 19.84, 20.6, 20.8, 21.06], [0, 0], C.cobalt, 'arrow', 'tl', 190)],
        shapes: [{ kind: 'sparkle', x: 900, y: 560, size: 70, color: C.saffron, delay: 0.5 }],
      },
      {
        cam: [[375, 1042, 540, 725, 1.64], [375, 1042, 540, 716, 1.70]],
        text: [s('النتائج العظيمة تُبنى بالتراكم', [21.66, 22.58, 23.72, 24.14], [3, 3], C.mint, 'underline', 'bl', 1585)],
        shapes: [{ kind: 'bars', x: 790, y: 1330, size: 160, color: C.mint, delay: 0.2 }],
      },
    ],
  },
  {
    img: 'img/scene3.jpg',
    halves: [{ y0: 0, y1: 664, g: ['#F7F3EA', '#F7F3E8'] }, { y0: 680, y1: 1344, g: ['#F7F3E8', '#F7F3EA'] }],
    accent: C.saffron,
    intra: 'iris',
    origin: [370, 895],
    outro: 'blinds',
    cuts: [
      {
        cam: [[375, 370, 560, 1200, 3.0], [375, 362, 560, 1200, 3.25]],
        text: [h('لا تكن نسخة مكررة', [25.88, 26.16, 26.56, 27.22], [2, 2], C.mauve, 'ghost', 'tl', 180)],
      },
      {
        cam: [[378, 377, 540, 689, 1.6], [378, 377, 540, 680, 1.67]],
        text: [s('التقليد الأعمى يمحو هويتك', [28.32, 29.0, 29.58, 30.25], [3, 3], C.slate, 'erase', 'br', 1560)],
      },
      {
        cam: [[370, 895, 470, 1190, 2.8], [370, 895, 470, 1190, 3.02]],
        text: [h('اصنع بصمتك الخاصة', [31.44, 32.12, 32.74], [1, 1], C.saffron, 'star', 'tr', 190)],
        shapes: [{ kind: 'sparkle', x: 170, y: 560, size: 60, color: C.coral, delay: 1.0 }],
      },
      {
        cam: [[390, 1037, 540, 701, 1.6], [390, 1037, 540, 692, 1.67]],
        text: [s('الجمهور يبحث عن أصالتك أنت', [33.76, 34.48, 35.34, 35.54, 36.34], [3, 3], C.coral, 'marker', 'bc', 1570)],
        shapes: [{ kind: 'confetti', x: 540, y: 1230, size: 520, color: C.saffron, delay: 1.8 }],
      },
    ],
  },
  {
    img: 'img/scene4.jpg',
    halves: [{ y0: 0, y1: 668, g: ['#FAF7F0', '#F8F6EF'] }, { y0: 678, y1: 1344, g: ['#F8F7F0', '#F8F6EF'] }],
    accent: C.terracotta,
    intra: 'slideUp',
    outro: 'shape',
    cuts: [
      {
        cam: [[400, 290, 540, 1010, 2.3], [410, 290, 540, 1010, 2.5]],
        text: [h('رهبة الكاميرا طبيعية', [37.69, 38.02, 38.58], [0, 0], C.violet, 'glow', 'tr', 190)],
        shapes: [{ kind: 'focus', x: 300, y: 268, size: 340, color: C.violet, delay: 0.3, src: true }],
      },
      {
        cam: [[378, 364, 540, 1076, 1.6], [368, 364, 540, 1068, 1.67]],
        text: [s('لكن الخوف لن يبني لك رسالة', [39.78, 40.04, 40.68, 41.26, 41.54, 41.76], [5, 5], C.violet, 'underline', 'tl', 330)],
      },
      {
        cam: [[330, 870, 600, 1160, 2.8], [330, 870, 600, 1160, 3.02]],
        text: [h('تحدث وكأنك تخاطب صديقاً', [42.72, 43.48, 44.08, 44.64], [3, 3], C.terracotta, 'pop', 'tl', 190)],
      },
      {
        cam: [[378, 1032, 540, 709, 1.6], [378, 1032, 540, 700, 1.67]],
        text: [s('الثقة تولد من الممارسة اليومية', [45.38, 46.2, 46.96, 47.22, 48.06], [3, 3], C.royal, 'marker', 'bl', 1580)],
        shapes: [{ kind: 'wave', x: 445, y: 905, size: 140, color: C.terracotta, delay: 0.2, src: true }],
      },
    ],
  },
  {
    img: 'img/scene5.jpg',
    halves: [{ y0: 0, y1: 660, g: ['#F8F4E8', '#F8F4E9'] }, { y0: 680, y1: 1344, g: ['#F8F4E8', '#F8F4E9'] }],
    accent: C.gold,
    intra: 'wipeDiag',
    outro: 'slideV',
    cuts: [
      {
        cam: [[330, 300, 540, 980, 2.4], [330, 300, 540, 980, 2.62]],
        text: [h('التشتت عدو النجاح', [49.62, 50.38, 51.06], [0, 0], C.coral, 'scatter', 'tl', 180)],
        shapes: [{ kind: 'shards', x: 540, y: 980, size: 520, color: C.greyViolet, delay: 0.0 }],
      },
      {
        cam: [[365, 368, 540, 711, 1.8], [365, 368, 540, 702, 1.88]],
        text: [s('محاولة إرضاء الجميع تعني خسارة الجميع', [52.28, 52.98, 53.38, 54.38, 54.76, 55.56], [5, 5], C.greyViolet, 'drop', 'br', 1580)],
      },
      {
        cam: [[195, 870, 360, 1170, 2.8], [195, 870, 360, 1170, 3.02]],
        text: [h('ركز على تخصص واحد', [56.58, 57.28, 57.56, 58.2], [3, 3], C.gold, 'circle', 'tr', 190)],
      },
      {
        cam: [[385, 1005, 540, 667, 1.65], [385, 1005, 540, 658, 1.72]],
        text: [s('الوضوح يجذب جمهورك الحقيقي', [58.72, 59.92, 60.78, 61.42], [3, 3], C.teal, 'underline', 'bc', 1580)],
        shapes: [{ kind: 'rings', x: 500, y: 822, size: 120, color: C.gold, delay: 0.1, src: true }],
      },
    ],
  },
  {
    img: 'img/scene6.jpg',
    halves: [{ y0: 0, y1: 670, g: ['#F0E8D7', '#D6CAB8'] }, { y0: 676, y1: 1344, g: ['#FBF3E3', '#E2CAA7'] }],
    accent: C.sage,
    intra: 'dissolveDown',
    outro: 'split',
    cuts: [
      {
        cam: [[370, 345, 540, 980, 3.0], [370, 352, 540, 980, 3.22]],
        text: [h('المزاجية تقتل الاستمرارية', [63.11, 64.16, 64.9], [0, 0], C.blueGrey, 'droop', 'tr', 180)],
      },
      {
        cam: [[378, 405, 540, 1024, 1.6], [378, 405, 540, 1018, 1.67]],
        text: [s('النشر المتقطع يطفئ حماس متابعيك', [66.12, 66.68, 67.56, 68.28, 68.7], [3, 3], C.amber, 'dim', 'tl', 330)],
      },
      {
        cam: [[420, 1000, 540, 980, 3.0], [420, 1000, 540, 980, 3.22]],
        text: [h('التزم بجدول واضح', [69.91, 70.66, 71.18], [0, 0], C.sage, 'check', 'tl', 180)],
      },
      {
        cam: [[378, 1042, 540, 713, 1.6], [378, 1042, 540, 704, 1.67]],
        text: [s('الانضباط يتفوق دائماً على الحماس المؤقت', [71.78, 72.84, 73.56, 74.12, 74.76, 75.48], [4, 5], C.amber, 'marker', 'bl', 1585)],
        shapes: [{ kind: 'lamp', x: 205, y: 832, size: 170, color: '#F6C453', delay: 0, src: true }, { kind: 'sparkle', x: 930, y: 1300, size: 60, color: C.sage, delay: 1.2 }],
      },
    ],
  },
  {
    img: 'img/scene7.jpg',
    halves: [{ y0: 0, y1: 670, g: ['#575175', '#646383'] }, { y0: 676, y1: 1344, g: ['#F0B795', '#7C6C65'] }],
    accent: C.coral,
    intra: 'zoomThrough',
    origin: [465, 428],
    outro: 'crossZoomTwist',
    cuts: [
      {
        cam: [[290, 300, 540, 980, 3.0], [285, 295, 540, 980, 3.24]],
        text: [h('لا تلاحق الأرقام الفارغة', [76.98, 77.16, 77.72, 78.16], [2, 2], C.fadedViolet, 'glow', 'tl', 180, { ink: C.cream, dark: true })],
        shapes: [{ kind: 'floaters', x: 820, y: 900, size: 260, color: '#CFC3FF', delay: 0.2 }],
      },
      {
        cam: [[378, 400, 540, 652, 1.6], [378, 400, 540, 644, 1.67]],
        text: [s('المشاهدات العابرة لا تصنع قيمة', [79.16, 79.98, 80.54, 80.98, 81.34], [4, 4], C.orange, 'underline', 'br', 1575, { ink: C.cream, dark: true })],
      },
      {
        cam: [[360, 990, 540, 900, 2.8], [360, 990, 540, 900, 3.02]],
        text: [h('ابنِ مجتمعاً حقيقياً', [82.25, 82.66, 83.38], [1, 1], C.coral, 'pop', 'tr', 190)],
      },
      {
        cam: [[378, 676, 540, 700, 1.85], [378, 676, 540, 688, 1.91]],
        text: [s('التأثير الحقيقي يُقاس بمن غيّرت حياتهم', [84.72, 85.42, 86.6, 87.14, 87.46, 88.1], [3, 5], C.teal, 'marker', 'tc', 220)],
        shapes: [{ kind: 'links', x: 0, y: 0, size: 1, color: C.cream, delay: 0.3, pts: [[150, 870], [270, 885], [365, 925], [480, 878], [552, 958], [690, 975], [118, 1010], [215, 980], [600, 1060]] }],
      },
    ],
  },
  {
    img: 'img/scene8.jpg',
    halves: [{ y0: 0, y1: 660, g: ['#F8F4E8', '#F8F4E9'] }, { y0: 680, y1: 1344, g: ['#F8F4E8', '#28405A'] }],
    accent: C.gold,
    intra: 'wipeUp',
    cuts: [
      {
        cam: [[420, 200, 540, 990, 2.8], [420, 212, 540, 990, 3.05]],
        text: [h('الانتقادات ضريبة الظهور', [89.7, 90.54, 91.12], [0, 0], C.crimson, 'impact', 'tr', 180)],
        shapes: [{ kind: 'arrowsFly', x: 0, y: 0, size: 1, color: '#5A2A34', delay: 0 }],
      },
      {
        cam: [[385, 345, 540, 1040, 1.6], [385, 345, 540, 1032, 1.67]],
        text: [s('لا تسمح لكلمة سلبية أن توقف مسيرتك', [91.74, 92.44, 92.86, 93.4, 93.94, 94.3, 94.84], [6, 6], C.teal, 'underline', 'tl', 330)],
      },
      {
        cam: [[400, 820, 540, 770, 2.6], [400, 814, 540, 770, 2.82]],
        text: [h('استمر حتى تصل للقمة', [95.6, 96.72, 97.52, 97.98], [3, 3], C.gold, 'sheen', 'tl', 180)],
        shapes: [{ kind: 'chevrons', x: 950, y: 520, size: 120, color: C.gold, delay: 0.3 }],
      },
      {
        cam: [[378, 680, 540, 590, 1.6], [378, 680, 540, 570, 1.68]],
        text: [
          s('العالم ينتظر قصتك..', [98.66, 99.78, 100.96], [2, 2], C.gold, 'glow', 'tc', 175),
          { kind: 'xl', words: ['ابدأ', 'اليوم!'], t: [102.41, 102.78], key: [0, 1], color: C.coral, fx: 'stamp', pos: 'tc', y: 290 },
        ],
        shapes: [{ kind: 'rays', x: 390, y: 800, size: 1, color: '#F6C453', delay: 0, src: true }, { kind: 'sparkle', x: 880, y: 640, size: 70, color: C.gold, delay: 0.8 }, { kind: 'sparkle', x: 200, y: 760, size: 50, color: C.teal, delay: 1.4 }],
      },
    ],
  },
];

export const FPS = 30;
export const END_S = 105.5;
