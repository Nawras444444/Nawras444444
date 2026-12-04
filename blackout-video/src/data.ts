// Timeline synced to public/voiceover.wav (129.1s). Frames at 30fps.
export const FPS = 30;
export const DURATION = 3900;

// Assets cut out on pure white: blended with multiply, no card frame.
export const ISO = new Set([
  "p02", "p07", "p08", "p10", "p11", "p12", "p13", "p14", "p15", "p16", "p17", "p18", "p24",
  "s01", "s04", "s05", "s06", "s10", "s13", "s14", "s15", "s16", "s17", "s18", "s19", "s20",
]);

export type Seg = string | { hl: string };
export type Headline = { at: number; lines: Seg[][] };
export type Slot = "bl" | "br" | "tr" | "tl";
export type Hud =
  | { type: "status"; text: string; at: number }
  | { type: "meter"; label: string; from: number; to: number; note: string; at: number }
  | { type: "compare"; at: number; items: { label: string; value: number }[] }
  | { type: "cta"; text: string; at: number };

export type Shot = {
  start: number;
  end: number;
  chapter: string;
  accent: string;
  accent2: string;
  headlines: Headline[];
  scenes: { id: string; at: number }[];
  props: { id: string; at: number; slot: Slot }[];
  hud: Hud;
};

const BLUE = "#1E88FF", RED = "#F0323C", ORANGE = "#FF7A00", YELLOW = "#F2B705",
  BROWN = "#A0522D", AMBER = "#E39B17", GREEN = "#0FA968", SKY = "#2BA8E0", GOLD = "#E8A800";

export const SHOTS: Shot[] = [
  {
    start: 0, end: 408, chapter: "01 / 07 — الانقطاع المفاجئ", accent: "#3DA9FF", accent2: RED,
    headlines: [
      { at: 0, lines: [["عام كامل بلا ", { hl: "كهرباء" }], ["ولا ", { hl: "إنترنت" }, "!"]] },
      { at: 288, lines: [["ماذا سيحدث"], ["لحياتك ", { hl: "وللعالم" }, "؟"]] },
    ],
    scenes: [{ id: "s01", at: 0 }],
    props: [{ id: "p01", at: 66, slot: "bl" }, { id: "p02", at: 105, slot: "tr" }],
    hud: { type: "status", text: "الحالة: انهيار الشبكة العالمية", at: 75 },
  },
  {
    start: 408, end: 756, chapter: "02 / 07 — الساعة الأولى", accent: BLUE, accent2: RED,
    headlines: [{ at: 0, lines: [["تتوقف ", { hl: "الشاشات" }], ["وتفقد ", { hl: "بطاقاتك" }, " قيمتها"]] }],
    scenes: [{ id: "s02", at: 0 }, { id: "s03", at: 174 }],
    props: [
      { id: "p03", at: 123, slot: "bl" },
      { id: "p05", at: 174, slot: "tr" },
      { id: "p06", at: 237, slot: "br" },
    ],
    hud: { type: "meter", label: "مقياس الاتصال", from: 10, to: 0, note: "منقطع تماما", at: 20 },
  },
  {
    start: 756, end: 945, chapter: "02 / 07 — الساعة الأولى", accent: BLUE, accent2: RED,
    headlines: [{ at: 0, lines: [["أموالك مجرد ", { hl: "أرقام" }], ["داخل ", { hl: "خوادم" }, " صامتة"]] }],
    scenes: [{ id: "s04", at: 0 }],
    props: [{ id: "p04", at: 40, slot: "tl" }],
    hud: { type: "status", text: "الخوادم السحابية: متوقفة", at: 25 },
  },
  {
    start: 945, end: 1254, chapter: "03 / 07 — بعد 3 أيام", accent: ORANGE, accent2: YELLOW,
    headlines: [{ at: 0, lines: [["تتوقف ", { hl: "مضخات المياه" }], ["وتفرغ ", { hl: "رفوف المتاجر" }]] }],
    scenes: [{ id: "s05", at: 0 }, { id: "s07", at: 114 }, { id: "s06", at: 201 }],
    props: [{ id: "p07", at: 120, slot: "bl" }],
    hud: { type: "meter", label: "إمدادات المياه", from: 10, to: 2, note: "خطر الجفاف", at: 114 },
  },
  {
    start: 1254, end: 1452, chapter: "03 / 07 — بعد 3 أيام", accent: ORANGE, accent2: YELLOW,
    headlines: [{ at: 0, lines: [[{ hl: "مولدات الديزل" }], ["تنقذ المستشفيات"]] }],
    scenes: [{ id: "s08", at: 0 }],
    props: [{ id: "p10", at: 40, slot: "tl" }, { id: "p11", at: 80, slot: "br" }],
    hud: { type: "status", text: "الاحتياطي: 72 ساعة فقط", at: 30 },
  },
  {
    start: 1452, end: 1965, chapter: "04 / 07 — بعد أسبوعين", accent: BROWN, accent2: AMBER,
    headlines: [{ at: 0, lines: [["ينفد ", { hl: "الوقود" }, " ويعود"], ["العالم إلى ", { hl: "المقايضة" }]] }],
    scenes: [{ id: "s09", at: 0 }, { id: "s10", at: 120 }, { id: "s11", at: 243 }, { id: "s12", at: 393 }],
    props: [
      { id: "p08", at: 20, slot: "bl" },
      { id: "p09", at: 243, slot: "tr" },
      { id: "p12", at: 318, slot: "br" },
    ],
    hud: { type: "compare", at: 330, items: [{ label: "النقل الحديث", value: 0 }, { label: "المقايضة", value: 100 }] },
  },
  {
    start: 1965, end: 2496, chapter: "05 / 07 — بعد شهر واحد", accent: BROWN, accent2: AMBER,
    headlines: [{ at: 0, lines: [["ولادة ", { hl: "عالم ورقي" }, " جديد"], ["بالخرائط و", { hl: "الدراجات" }]] }],
    scenes: [{ id: "s13", at: 0 }, { id: "s14", at: 114 }, { id: "s15", at: 243 }, { id: "s16", at: 357 }],
    props: [
      { id: "p14", at: 114, slot: "tl" },
      { id: "p18", at: 243, slot: "br" },
      { id: "p13", at: 357, slot: "bl" },
      { id: "p17", at: 410, slot: "tr" },
    ],
    hud: { type: "status", text: "الوسيلة الأولى: الدراجة والورق", at: 250 },
  },
  {
    start: 2496, end: 3009, chapter: "06 / 07 — بعد 6 أشهر", accent: GREEN, accent2: SKY,
    headlines: [{ at: 0, lines: [["الأرض ", { hl: "تتنفس" }, " من جديد"], ["وتعود ", { hl: "النجوم" }, " للسماء"]] }],
    scenes: [{ id: "s20", at: 0 }, { id: "s18", at: 129 }, { id: "s19", at: 210 }, { id: "s17", at: 372 }],
    props: [
      { id: "p19", at: 20, slot: "bl" },
      { id: "p20", at: 129, slot: "tr" },
      { id: "p21", at: 210, slot: "br" },
    ],
    hud: { type: "meter", label: "نقاء الهواء", from: 3, to: 10, note: "أقصى نقاء", at: 60 },
  },
  {
    start: 3009, end: 3510, chapter: "07 / 07 — اليوم 365", accent: GOLD, accent2: GREEN,
    headlines: [
      { at: 0, lines: [["بعد عام كامل"], ["تكتشف البشرية ", { hl: "حقيقة" }]] },
      { at: 234, lines: [["استعدنا ", { hl: "هدوء عقولنا" }], ["و", { hl: "التواصل الحقيقي" }]] },
    ],
    scenes: [{ id: "s23", at: 0 }, { id: "s22", at: 162 }, { id: "s21", at: 321 }],
    props: [
      { id: "p16", at: 162, slot: "tl" },
      { id: "p15", at: 200, slot: "br" },
      { id: "p22", at: 321, slot: "bl" },
      { id: "p23", at: 360, slot: "tr" },
    ],
    hud: { type: "compare", at: 250, items: [{ label: "التقنية", value: 0 }, { label: "الحياة", value: 100 }] },
  },
  {
    start: 3510, end: DURATION, chapter: "07 / 07 — السؤال لك", accent: GOLD, accent2: GREEN,
    headlines: [
      { at: 0, lines: [["هل كنت ", { hl: "ستنجو" }], ["بلا ", { hl: "هاتف" }, "؟"]] },
      { at: 285, lines: [["اكتب رأيك في"], [{ hl: "التعليقات" }]] },
    ],
    scenes: [{ id: "s24", at: 0 }],
    props: [{ id: "p24", at: 30, slot: "br" }],
    hud: { type: "cta", text: "شاركنا رأيك في التعليقات", at: 285 },
  },
];

// Background darkness: the first blackout flickers the white stage to #0E1116, then returns.
export const darkness = (f: number) => {
  if (f < 45) return 0;
  if (f < 66) return [0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1][f - 45];
  if (f < 396) return 1;
  return Math.max(0, 1 - (f - 396) / 18);
};
