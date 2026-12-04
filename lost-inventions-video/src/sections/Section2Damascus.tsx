import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { At } from "../components/At";
import { Sfx } from "../components/AudioLayer";
import { ComicPanelFrame, PropStage } from "../components/ComicPanelFrame";
import { Ronin } from "../components/Ronin";
import { SafeAssetImage } from "../components/SafeAssetImage";
import { StampBadge } from "../components/StampBadge";
import { BigTitle, DataCard, useCount } from "../components/Text";
import { f } from "../timeline";
import { C, strokeText } from "../theme";
import { FILL, PANEL } from "./layout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// The sword cuts diagonally across the whole frame, leaving a slash streak.
const SwordSlash: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 9], [0, 1], clamp);
  const streak = interpolate(frame, [0, 8], [1, 0], clamp);
  const fade = interpolate(frame, [10, 18], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: fade }}>
        <path d="M1200 120 L-120 1600" stroke={C.ink} strokeWidth={34} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={streak} />
        <path d="M1200 120 L-120 1600" stroke="#fff" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={streak} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: interpolate(t, [0, 1], [1100, -700]),
          top: interpolate(t, [0, 1], [-300, 1300]),
          width: 620,
          height: 580,
          opacity: frame < 10 ? 1 : 0,
          filter: "blur(1.5px)",
        }}
      >
        <SafeAssetImage src="assets/props/prop_sword.png" style={FILL} />
      </div>
      <Sfx name="sword_whoosh" volume={0.7} />
    </AbsoluteFill>
  );
};

// Magnifier lens over the nanotube panel (real magnification of the same image).
const NanoLens: React.FC = () => {
  const frame = useCurrentFrame();
  const k = 2.2;
  const r = 170;
  const cx = 460 + Math.sin(frame / 30) * 140;
  const cy = 360 + Math.cos(frame / 38) * 90;
  const show = interpolate(frame, [10, 22], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        overflow: "hidden",
        border: `10px solid ${C.ink}`,
        boxShadow: `0 0 0 8px ${C.ochre}, 8px 8px 0 10px ${C.ink}`,
        transform: `scale(${show})`,
      }}
    >
      <SafeAssetImage
        src="assets/props/detail_nanotubes.png"
        fit="cover"
        style={{ position: "absolute", width: PANEL.w * k, height: PANEL.h * k, left: r - cx * k, top: r - cy * k, maxWidth: "none" }}
      />
    </div>
  );
};

// Century counter over a forge panel that drains to grey ("lost forever").
const CenturyCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const n = useCount(9, 18, 0, f(48.58) - f(46.36));
  return (
    <>
      <ComicPanelFrame {...PANEL} rotate={1.5} sfx={false}>
        <SafeAssetImage
          src="assets/scenes/scene_damascus_forge.png"
          fit="cover"
          style={{ ...FILL, filter: `grayscale(${interpolate(frame, [70, 140], [0, 1], clamp)}) contrast(1.1)` }}
        />
      </ComicPanelFrame>
      <div
        style={{
          position: "absolute",
          top: 980,
          left: 240,
          width: 600,
          background: C.ink,
          border: `6px solid ${C.ink}`,
          boxShadow: `8px 8px 0 ${C.ochre}`,
          textAlign: "center",
          direction: "rtl",
          transform: "rotate(-2deg)",
        }}
      >
        <span style={{ ...strokeText(0), color: C.ochre, fontSize: 120, lineHeight: 1.3 }}>القرن {n}</span>
      </div>
    </>
  );
};

export const Section2Damascus: React.FC = () => (
  <>
    <At s={27.0} until={30.46} name="Forge scene">
      <ComicPanelFrame {...PANEL} rotate={2}>
        <SafeAssetImage src="assets/scenes/scene_damascus_forge.png" fit="cover" style={FILL} />
      </ComicPanelFrame>
    </At>
    <At s={30.7} until={35.5} name="Sword on burst">
      <PropStage {...PANEL} rotate={-2} src="assets/props/prop_sword.png" color={C.ochre} bg="#F6D58E" pad={40} />
    </At>
    <At s={35.5} until={40.12} name="Smith">
      <ComicPanelFrame {...PANEL} rotate={1.5} bg="#F1DDBA">
        <SafeAssetImage src="assets/characters/char_smith.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>
    <At s={40.12} until={42.28} name="Scientist">
      <ComicPanelFrame {...PANEL} rotate={-2} bg="#DCEBEE">
        <SafeAssetImage src="assets/characters/char_scientist.png" fit="contain" style={{ ...FILL, objectPosition: "50% 100%" }} />
      </ComicPanelFrame>
    </At>
    <At s={42.28} until={46.36} name="Nanotubes">
      <ComicPanelFrame {...PANEL} rotate={2} zoom={false}>
        <SafeAssetImage src="assets/props/detail_nanotubes.png" fit="cover" style={FILL} />
        <NanoLens />
      </ComicPanelFrame>
    </At>
    <At s={46.36} until={53.9} name="Century counter">
      <CenturyCounter />
    </At>

    <At s={27.0} until={53.9} name="Ronin">
      <Ronin start={27.0} side="left" enter="side" poses={[{ s: 27.0, id: 6 }, { s: 40.12, id: 8 }]} />
    </At>

    <At s={27.0} until={53.9} name="Title">
      <BigTitle n={2} text="الفولاذ الدمشقي" />
    </At>
    <At s={30.46} until={31.2} name="Slash">
      <SwordSlash />
    </At>
    <At s={32.4} until={35.5}>
      <DataCard side="right" y={1300} bg={C.ochre}>نقوش تشبه أمواج الماء</DataCard>
    </At>
    <At s={35.5} until={40.12}>
      <DataCard side="right" y={1280} rotate={2}>يقطع الحرير في الهواء</DataCard>
    </At>
    <At s={38.76} until={40.12}>
      <DataCard side="right" y={1480} bg={C.red} color="#fff">يكسر السيوف الأوروبية</DataCard>
    </At>
    <At s={44.16} until={46.36}>
      <DataCard side="right" y={1300} bg={C.teal} color="#fff" dir="ltr" fontSize={44}>
        Carbon Nanotubes
        <div style={{ fontSize: 72, color: C.ochre }}>
          10<sup>-9</sup> m
        </div>
      </DataCard>
    </At>
    <At s={49.0} until={53.9} name="Stamp">
      <StampBadge text="اختفى للأبد" y={620} fontSize={120} />
    </At>
    <At s={51.18} until={53.9}>
      <DataCard side="right" y={1320} bg={C.ink} color="#fff">لا مصنع حديث يقلّد النسخة الأصلية</DataCard>
    </At>
  </>
);
