// Every frame the film keys to, read off the voiceover (src/films/main/timing.json, VO placed at frame 6).
// A scene starts 8 frames before its ordinal is spoken; ord / title / sub / accent are the VO sentences it shows.
export const VO_AT = 6;
export const END = 2655;

export const SC = {
  intro: { start: 0, end: 184, title: 2, sub: 69, q: 112, zoom: 164 },
  s1: { start: 184, end: 388, ord: 192, title: 218, sub: 272, accent: 326, wind: 368 },
  s2: { start: 388, end: 595, ord: 396, title: 417, sub: 483, accent: 536, wobble: 574 },
  s3: { start: 595, end: 806, ord: 603, title: 631, sub: 706, accent: 753, machine: 791 },
  s4: { start: 806, end: 1009, ord: 814, title: 843, sub: 910, accent: 937, show: 998 },
  s5: { start: 1009, end: 1251, ord: 1017, title: 1049, sub: 1131, accent: 1181, dream: 1195 },
  s6: { start: 1251, end: 1480, ord: 1259, title: 1293, sub: 1359, accent: 1428, auto: 1462 },
  s7: { start: 1480, end: 1676, ord: 1488, title: 1507, sub: 1563, accent: 1620, face: 1664 },
  s8: { start: 1676, end: 1915, ord: 1684, title: 1713, sub: 1780, accent: 1828, ground: 1897 },
  s9: { start: 1915, end: 2139, ord: 1923, title: 1962, sub: 2006, accent: 2050, gears: 2072, regret: 2086 },
  s10: { start: 2139, end: 2349, ord: 2147, title: 2175, sub: 2247, accent: 2289, self: 2341 },
  outro: { start: 2349, end: END, smart: 2357, you: 2395, end1: 2416, noDevice: 2459, follow: 2534, voEnd: 2597 },
} as const;

/** The scene's frames made local to its Sequence. */
export const local = <K extends keyof typeof SC>(k: K) => {
  const s = SC[k];
  const o: Record<string, number> = {};
  for (const [key, v] of Object.entries(s)) o[key] = (v as number) - s.start;
  return o as { [P in keyof (typeof SC)[K]]: number };
};
