// Beat frames (30fps), measured from public/audio/voiceover.mp3:
// section starts sit on the long pauses before "أولاً / ثانياً / ثالثاً / رابعاً",
// inner beats on the pause before the sentence that triggers them.
export const T = {
  intro: { start: 0, popcorn: 120 },
  m1: { start: 247, inMovies: 332, stamp: 509, plug: 616, bleed: 778, bandage: 996, phone: 1137 },
  m2: { start: 1208, myth: 1316, fangs: 1471, blood: 1601, mouth: 1688, heart: 1843, arm: 1971, hospital: 2066 },
  m3: { start: 2133, inMovies: 2260, door: 2485, bullet: 2649, engine: 2761, compare: 2971 },
  m4: { start: 3058, inMovies: 3196, running: 3413, toxic: 3624, lungs: 3718, cleanAir: 3847, crawl: 3932 },
  outro: { start: 4085, cta: 4254 },
} as const;

export type Sfx = 'whoosh' | 'pop' | 'ding' | 'stamp' | 'sparkle';

export const SFX: { file: Sfx; at: number; volume?: number }[] = [
  { file: 'whoosh', at: 0 },
  { file: 'pop', at: T.intro.popcorn },
  { file: 'whoosh', at: T.m1.start },
  { file: 'stamp', at: T.m1.stamp + 6, volume: 0.9 },
  { file: 'pop', at: T.m1.plug },
  { file: 'pop', at: T.m1.bleed },
  { file: 'pop', at: T.m1.bandage },
  { file: 'ding', at: T.m1.phone },
  { file: 'whoosh', at: T.m2.start },
  { file: 'pop', at: T.m2.fangs },
  { file: 'whoosh', at: T.m2.blood, volume: 0.6 },
  { file: 'pop', at: T.m2.mouth },
  { file: 'pop', at: T.m2.heart },
  { file: 'pop', at: T.m2.arm },
  { file: 'ding', at: T.m2.hospital },
  { file: 'whoosh', at: T.m3.start },
  { file: 'pop', at: T.m3.door },
  { file: 'whoosh', at: T.m3.bullet, volume: 0.8 },
  { file: 'ding', at: T.m3.engine + 40 },
  { file: 'pop', at: T.m3.compare },
  { file: 'whoosh', at: T.m4.start },
  { file: 'pop', at: T.m4.running },
  { file: 'pop', at: T.m4.toxic },
  { file: 'pop', at: T.m4.cleanAir },
  { file: 'sparkle', at: T.m4.crawl },
  { file: 'whoosh', at: T.outro.start },
  { file: 'pop', at: T.outro.cta },
];
