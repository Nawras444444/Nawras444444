import { loadFont as loadAlexandria } from '@remotion/google-fonts/Alexandria';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
// The recorded voiceover is 145.3s (the brief planned 120s), so the video follows the audio.
export const TOTAL_FRAMES = 4380;

const alexandria = loadAlexandria('normal', { weights: ['700', '900'], subsets: ['arabic', 'latin'] });
const cairo = loadCairo('normal', { weights: ['900'], subsets: ['arabic', 'latin'] });
export const FONT = `${alexandria.fontFamily}, ${cairo.fontFamily}, sans-serif`;

export const SAFE_TOP = 160;
export const SAFE_BOTTOM = 260;

export const C = {
  bg: '#FFFFFF',
  ink: '#111111',
  red: '#D90429',
  red2: '#FF4D6D',
  gold: '#E09F3E',
  gold2: '#FFD166',
  teal: '#008080',
  green: '#06D6A0',
};

export type Tone = 'red' | 'gold' | 'green' | 'ink' | 'fire';

export const TONE: Record<Tone, { grad: string; glow: string; solid: string }> = {
  red: { grad: `linear-gradient(180deg, ${C.red2} 0%, ${C.red} 70%)`, glow: 'rgba(217,4,41,0.35)', solid: C.red },
  gold: { grad: `linear-gradient(180deg, ${C.gold2} 0%, ${C.gold} 75%)`, glow: 'rgba(224,159,62,0.45)', solid: C.gold },
  green: { grad: `linear-gradient(180deg, ${C.green} 0%, ${C.teal} 80%)`, glow: 'rgba(6,214,160,0.35)', solid: C.teal },
  fire: { grad: `linear-gradient(180deg, ${C.gold2} 0%, ${C.gold} 40%, ${C.red} 100%)`, glow: 'rgba(224,120,40,0.45)', solid: C.red },
  ink: { grad: `linear-gradient(180deg, #3a3a3a 0%, ${C.ink} 70%)`, glow: 'rgba(0,0,0,0.12)', solid: C.ink },
};
