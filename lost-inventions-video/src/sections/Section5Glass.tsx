import { interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { At } from "../components/At";
import { Sfx } from "../components/AudioLayer";
import { ComicPanelFrame } from "../components/ComicPanelFrame";
import { Vignette } from "../components/Effects";
import { Coin, Hammer } from "../components/Icons";
import { Ronin } from "../components/Ronin";
import { SafeAssetImage } from "../components/SafeAssetImage";
import { BigCaption, BigTitle, DataCard, GiantNumeral } from "../components/Text";
import { f } from "../timeline";
import { C } from "../theme";
import { FILL, PANEL } from "./layout";

const FLOOR = 1120;
const GLASS_H = 470;
const START = 113.3;
const IMPACT = f(115.0) - f(START);
const TAPS = [0, 10, 20].map((d) => f(120.88) - f(START) + d);

// Drop with gravity + two damped bounces; the impact frame lands on the word "الأرض".
const glassY = (frame: number) => {
  const H = 1500;
  const g = (2 * H) / (IMPACT * IMPACT);
  let y = -H;
  let v = 0;
  for (let i = 0; i < frame; i++) {
    v += g;
    y += v;
    if (y > 0) {
      y = 0;
      v = -v * 0.32;
    }
  }
  return y;
};

const GlassDrop: React.FC = () => {
  const frame = useCurrentFrame();
  const hit = frame >= IMPACT;
  // Dented on impact, hammered back to shape in three taps.
  const restored = TAPS.filter((t) => frame >= t).length / TAPS.length;
  const dent = hit ? 1 - restored : 0;
  const hammerSwing = TAPS.reduce((acc, t) => {
    const d = frame - t;
    return d >= -6 && d < 4 ? (d < 0 ? interpolate(d, [-6, 0], [-50, 10]) : interpolate(d, [0, 4], [10, -20])) : acc;
  }, -35);
  const showHammer = frame >= TAPS[0] - 20;
  return (
    <>
      <div style={{ position: "absolute", left: 120, right: 120, top: FLOOR, height: 12, background: C.ink, borderRadius: 6 }} />
      <div
        style={{
          position: "absolute",
          left: 540 - 170,
          top: FLOOR - GLASS_H + glassY(frame),
          width: 340,
          height: GLASS_H,
          transformOrigin: "50% 100%",
          transform: `scale(${1 + 0.12 * dent}, ${1 - 0.14 * dent}) skewX(${6 * dent}deg)`,
        }}
      >
        <SafeAssetImage src="assets/props/prop_flexible_glass.png" style={{ ...FILL, filter: "drop-shadow(10px 10px 0 rgba(17,17,17,0.45))" }} />
      </div>
      {showHammer && (
        <div style={{ position: "absolute", left: 590, top: FLOOR - 420, transformOrigin: "50% 90%", transform: `rotate(${hammerSwing}deg)` }}>
          <Hammer size={220} />
        </div>
      )}
      <Sequence from={IMPACT} layout="none">
        <Sfx name="stamp" volume={0.7} />
      </Sequence>
      {TAPS.map((t) => (
        <Sequence key={t} from={t} layout="none">
          <Sfx name="tick" volume={0.7} />
        </Sequence>
      ))}
    </>
  );
};

// Gold and silver coins that drop in and spin.
const Coins: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 560, left: 0, width: 1080, display: "flex", justifyContent: "center", gap: 80 }}>
      {(["gold", "silver"] as const).map((metal, i) => {
        const p = spring({ frame: frame - i * 6, fps, config: { damping: 8, stiffness: 120 } });
        return (
          <div key={metal} style={{ transform: `translateY(${interpolate(p, [0, 1], [-700, 0])}px) scaleX(${0.35 + 0.65 * Math.abs(Math.cos(frame / 12 + i))})` }}>
            <Coin metal={metal} label={metal === "gold" ? "ذهب" : "فضة"} size={300} />
          </div>
        );
      })}
    </div>
  );
};

export const Section5Glass: React.FC = () => (
  <>
    <At s={104.8} until={108.02} name="Numeral 5">
      <GiantNumeral n={5} />
    </At>
    <At s={108.02} until={113.3} name="Tiberius">
      <ComicPanelFrame {...PANEL} rotate={-2} bg="#E9E1CC">
        <SafeAssetImage src="assets/characters/char_roman.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>
    <At s={START} until={122.42} name="Glass drop">
      <GlassDrop />
    </At>
    <At s={122.42} until={133.3} name="Vignette">
      <Vignette strength={0.55} />
    </At>
    <At s={122.42} until={129.64} name="Emperor asks">
      <ComicPanelFrame {...PANEL} rotate={2} bg="#D8CBB0">
        <SafeAssetImage src="assets/characters/char_roman.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>
    <At s={129.64} until={133.3} name="Gold & silver">
      <Coins />
    </At>

    <At s={104.8} until={133.3} name="Ronin">
      <Ronin start={104.8} side="right" poses={[{ s: 104.8, id: 4 }, { s: 122.42, id: 9 }]} />
    </At>

    <At s={104.8} until={133.3} name="Title">
      <BigTitle n={5} text="الزجاج المرن" />
    </At>
    <At s={109.0} until={113.3}>
      <DataCard side="left" y={1300} bg={C.ochre}>الإمبراطور تيبيريوس</DataCard>
    </At>
    <At s={111.2} until={113.3}>
      <DataCard side="left" y={1480} rotate={1.5}>مخترع… وكأس زجاجي</DataCard>
    </At>
    <At s={117.86} until={122.42}>
      <DataCard side="left" y={1320} bg={C.ochre} font="headline" fontSize={58}>انبعج ولم ينكسر!</DataCard>
    </At>
    <At s={123.6} until={127.22}>
      <DataCard side="left" y={1300} rotate={2}>«هل يعرف أحد غيرك هذا السر؟»</DataCard>
    </At>
    <At s={127.22} until={129.64}>
      <BigCaption y={880} color={C.red} fontSize={100}>أمر الإمبراطور بقطع رأسه فوراً!</BigCaption>
    </At>
    <At s={130.96} until={133.3}>
      <DataCard side="left" y={1300} bg={C.ink} color="#fff">خوفاً على قيمة الذهب والفضة</DataCard>
    </At>
  </>
);
