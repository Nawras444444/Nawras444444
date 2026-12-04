import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadTajawal } from "@remotion/google-fonts/Tajawal";

export const CAIRO = loadCairo("normal", { weights: ["900"], subsets: ["arabic", "latin"] }).fontFamily;
export const TAJAWAL = loadTajawal("normal", { weights: ["700"], subsets: ["arabic", "latin"] }).fontFamily;

export const C = {
  bg: "#FFFFFF",
  ink: "#111111",
  ochre: "#E9B44C",
  orange: "#D95D39",
  teal: "#1F4E5F",
  red: "#C81D25",
} as const;

// Thick comic outline for Cairo headlines.
export const strokeText = (px = 8): React.CSSProperties => ({
  fontFamily: CAIRO,
  fontWeight: 900,
  WebkitTextStroke: `${px}px ${C.ink}`,
  paintOrder: "stroke fill",
});
