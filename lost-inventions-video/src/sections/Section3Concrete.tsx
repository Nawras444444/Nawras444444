import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { At } from "../components/At";
import { ComicPanelFrame, PropStage } from "../components/ComicPanelFrame";
import { ComparisonBarChart } from "../components/ComparisonBarChart";
import { RadarScannerSVG } from "../components/RadarScannerSVG";
import { Ronin } from "../components/Ronin";
import { SafeAssetImage } from "../components/SafeAssetImage";
import { BigCaption, BigTitle, DataCard, GiantNumeral } from "../components/Text";
import { f } from "../timeline";
import { C } from "../theme";
import { FILL, PANEL } from "./layout";

// Golden glow that pulses on the crack and swells when it "heals".
const CrackGlow: React.FC<{ healAt: number }> = ({ healAt }) => {
  const frame = useCurrentFrame();
  const heal = interpolate(frame, [healAt, healAt + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = 0.25 + 0.15 * Math.sin(frame / 6) + heal * 0.45;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(233,180,76,${o}) 0%, rgba(233,180,76,0) 45%)`, mixBlendMode: "screen" }} />;
};

export const Section3Concrete: React.FC = () => (
  <>
    <At s={53.9} until={56.74} name="Numeral 3">
      <GiantNumeral n={3} />
    </At>
    <At s={56.74} until={60.72} name="Modern bridge decays">
      <ComicPanelFrame {...PANEL} rotate={-2}>
        <SafeAssetImage src="assets/scenes/scene_bridge_collapse.png" fit="cover" style={FILL} />
      </ComicPanelFrame>
    </At>
    <At s={60.72} until={66.58} name="Roman harbor">
      <ComicPanelFrame {...PANEL} rotate={2}>
        <SafeAssetImage src="assets/scenes/scene_roman_harbor.png" fit="cover" style={FILL} />
      </ComicPanelFrame>
    </At>
    <At s={66.58} until={75.66} name="Concrete + radar">
      <PropStage {...PANEL} rotate={-1.5} src="assets/props/prop_concrete.png" pad={60}>
        <CrackGlow healAt={f(74.36) - f(66.58)} />
        <RadarScannerSVG cx={PANEL.w / 2 - 6} cy={PANEL.h / 2 - 6} size={560} />
      </PropStage>
    </At>
    <At s={75.66} until={78.3} name="Roman engineer">
      <ComicPanelFrame {...PANEL} rotate={2} bg="#E9E1CC">
        <SafeAssetImage src="assets/characters/char_roman.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>

    <At s={53.9} until={78.3} name="Ronin">
      <Ronin start={53.9} side="right" poses={[{ s: 53.9, id: 10 }, { s: 71.06, id: 5 }]} />
    </At>

    <At s={53.9} until={78.3} name="Title">
      <BigTitle n={3} text="الخرسانة الرومانية" />
    </At>
    <At s={58.4} until={66.58} name="ComparisonBarChart">
      <ComparisonBarChart
        x={40}
        y={1230}
        w={500}
        h={640}
        title="كم تصمد؟"
        bars={[
          { label: "خرسانة اليوم", value: 50, suffix: " سنة", color: C.red, at: f(59.34) - f(58.4) },
          { label: "خرسانة روما", value: 2000, suffix: "+ سنة", color: C.teal, at: f(63.6) - f(58.4) },
        ]}
      />
    </At>
    <At s={68.18} until={71.06}>
      <DataCard side="left" y={1320} bg={C.ochre}>تزداد صلابة مع الوقت</DataCard>
    </At>
    <At s={71.06} until={75.66}>
      <DataCard side="left" y={1320} rotate={2}>رماد بركاني + جير حي</DataCard>
    </At>
    <At s={74.36} until={75.66}>
      <BigCaption y={1120} fontSize={92}>تُغلق شقوقها تلقائياً!</BigCaption>
    </At>
    <At s={76.02} until={78.3}>
      <DataCard side="left" y={1320} bg={C.ink} color="#fff">تقنية عبقرية نسيناها لقرون</DataCard>
    </At>
  </>
);
