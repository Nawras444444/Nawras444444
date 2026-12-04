import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { At } from "../components/At";
import { ComicPanelFrame, PropStage } from "../components/ComicPanelFrame";
import { ArrowLeft, Fire, WaterDrop } from "../components/Icons";
import { Ronin } from "../components/Ronin";
import { SafeAssetImage } from "../components/SafeAssetImage";
import { StampBadge } from "../components/StampBadge";
import { BigTitle, DataCard, GiantNumeral } from "../components/Text";
import { f } from "../timeline";
import { C } from "../theme";
import { FILL, PANEL } from "./layout";

// Water drop -> arrow -> fire that swells three times ("الماء يزيدها اشتعالاً").
const WaterFeedsFire: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = (at: number) => spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 200 } });
  const swell = [f(11.3) - f(8.72), f(12.3) - f(8.72), f(13.2) - f(8.72)];
  const fireScale = 1 + swell.reduce((acc, at) => acc + pop(at) * (2 / 3), 0);
  return (
    <div style={{ position: "absolute", top: 830, left: 0, width: 780, height: 220, direction: "rtl", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 70 }}>
      <WaterDrop size={140} style={{ transform: `scale(${pop(4)})` }} />
      <ArrowLeft size={150} style={{ transform: `scaleX(${pop(18)})`, marginBottom: 0 }} />
      <div style={{ width: 300, height: 220, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <Fire size={110} style={{ transform: `scale(${pop(32) * fireScale}) rotate(${Math.sin(frame / 3) * 3}deg)`, transformOrigin: "50% 100%" }} />
      </div>
    </div>
  );
};

export const Section1GreekFire: React.FC = () => (
  <>
    <At s={0} until={2.72} name="Numeral 1">
      <GiantNumeral n={1} />
    </At>
    <At s={2.72} until={8.72} name="Greek fire scene">
      <ComicPanelFrame {...PANEL} rotate={-2}>
        <SafeAssetImage src="assets/scenes/scene_greek_fire.png" fit="cover" style={FILL} />
      </ComicPanelFrame>
    </At>
    <At s={8.72} until={14.76} name="Siphon + water feeds fire">
      <PropStage x={240} y={440} w={600} h={400} rotate={2} src="assets/props/prop_siphon.png" pad={30} color="#2A6377" bg={C.teal} />
      <WaterFeedsFire />
    </At>
    <At s={14.76} until={20.3} name="Byzantine secret">
      <ComicPanelFrame {...PANEL} rotate={-1.5} bg="#F4E3C1">
        <SafeAssetImage src="assets/characters/char_byzantine.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>
    <At s={20.3} until={24.2} name="Recipe lost">
      <ComicPanelFrame {...PANEL} rotate={2}>
        <SafeAssetImage src="assets/scenes/scene_locked_chest.png" fit="cover" style={FILL} />
      </ComicPanelFrame>
    </At>
    <At s={24.2} until={27} name="Scientists fail">
      <ComicPanelFrame {...PANEL} rotate={-2} bg="#DCEBEE">
        <SafeAssetImage src="assets/characters/char_scientist.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>

    <At s={0} until={27} name="Ronin">
      <Ronin start={0} side="right" poses={[{ s: 0, id: 7 }, { s: 14.76, id: 3 }]} />
    </At>

    <At s={0} until={27} name="Title">
      <BigTitle n={1} text="النار الإغريقية" />
    </At>
    <At s={3.2} until={8.72}>
      <DataCard side="left" y={1300} bg={C.ochre} fontSize={58}>القرن 7 ميلادي</DataCard>
    </At>
    <At s={5.6} until={8.72}>
      <DataCard side="left" y={1500} rotate={1.5}>سلاح بحري بيزنطي يُطلق كاللهب</DataCard>
    </At>
    <At s={11.3} until={14.76}>
      <DataCard side="left" y={1340} bg={C.orange} color="#fff" fontSize={56} font="headline">الماء يزيدها اشتعالاً!</DataCard>
    </At>
    <At s={17.78} until={20.3} name="Stamp">
      <StampBadge text="سرّ محروس بالإعدام" y={700} />
    </At>
    <At s={20.6} until={24.2}>
      <DataCard side="left" y={1320} bg={C.ink} color="#fff">سقطت الإمبراطورية… وضاعت الوصفة للأبد</DataCard>
    </At>
    <At s={24.4} until={27}>
      <DataCard side="left" y={1320} bg={C.red} color="#fff">حتى اليوم: لم ينجح العلماء في إعادة تصنيعها</DataCard>
    </At>
  </>
);

