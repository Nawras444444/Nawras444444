import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { At } from "../components/At";
import { ComicPanelFrame } from "../components/ComicPanelFrame";
import { Eclipse, Orbit, Planet } from "../components/Icons";
import { RadarScannerSVG } from "../components/RadarScannerSVG";
import { Ronin } from "../components/Ronin";
import { SafeAssetImage } from "../components/SafeAssetImage";
import { StampBadge } from "../components/StampBadge";
import { BigTitle, CounterCard } from "../components/Text";
import { f } from "../timeline";
import { C, TAJAWAL } from "../theme";
import { FILL, PANEL } from "./layout";

// Bronze mechanism over the blueprint, ringed by rotating astronomical circles.
const Mechanism: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 6, fps, config: { damping: 12, stiffness: 150 } });
  return (
    <ComicPanelFrame {...PANEL} rotate={-1.5} bg={C.teal}>
      <SafeAssetImage src="assets/scenes/scene_gears_blueprint.png" fit="cover" style={{ ...FILL, opacity: 0.45 }} />
      <RadarScannerSVG cx={PANEL.w / 2} cy={PANEL.h / 2} size={660} variant="astro" color={C.ochre} />
      <div style={{ position: "absolute", left: PANEL.w / 2 - 210, top: PANEL.h / 2 - 210, width: 420, height: 420, transform: `scale(${p}) rotate(${Math.sin(frame / 25) * 6}deg)` }}>
        <SafeAssetImage src="assets/props/prop_antikythera.png" style={{ ...FILL, filter: "drop-shadow(10px 10px 0 rgba(17,17,17,0.6))" }} />
      </div>
    </ComicPanelFrame>
  );
};

const ICONS = [
  { at: 90.72, label: "كسوف", Icon: Eclipse },
  { at: 92.96, label: "كواكب", Icon: Planet },
  { at: 94.0, label: "مدار", Icon: Orbit },
];

// Three icon tiles that pop in one after another, on their spoken words.
const IconRow: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 1580, right: 40, width: 500, display: "flex", gap: 16, direction: "rtl" }}>
      {ICONS.map(({ at, label, Icon }) => {
        const p = spring({ frame: frame - (f(at) - f(start)), fps, config: { damping: 10, stiffness: 200 } });
        return (
          <div
            key={label}
            style={{
              flex: 1,
              background: "#fff",
              border: `5px solid ${C.ink}`,
              boxShadow: `6px 6px 0 ${C.ink}`,
              padding: "14px 0 8px",
              textAlign: "center",
              transform: `scale(${p}) rotate(${interpolate(p, [0, 1], [-20, 0])}deg)`,
              fontFamily: TAJAWAL,
              fontWeight: 700,
              fontSize: 36,
            }}
          >
            <Icon size={100} />
            <div>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Section4Antikythera: React.FC = () => (
  <>
    <At s={78.3} until={86.64} name="Shipwreck dive">
      <ComicPanelFrame {...PANEL} rotate={2}>
        <SafeAssetImage src="assets/scenes/scene_shipwreck_dive.png" fit="cover" style={FILL} />
      </ComicPanelFrame>
    </At>
    <At s={86.64} until={104.8} name="Antikythera mechanism">
      <Mechanism />
    </At>

    <At s={78.3} until={104.8} name="Ronin">
      <Ronin start={78.3} side="left" poses={[{ s: 78.3, id: 6 }, { s: 95.42, id: 2 }]} />
    </At>

    <At s={78.3} until={104.8} name="Title">
      <BigTitle n={4} text="آلية أنتيكيثيرا" />
    </At>
    <At s={81.3} until={86.64} name="Age counter">
      <CounterCard side="right" y={1300} to={2000} dur={f(85.9) - f(81.3)} prefix="+" suffix=" عام" label="عمر الحطام" />
    </At>
    <At s={87.4} until={95.42} name="Gear counter">
      <CounterCard side="right" y={1250} to={30} dur={f(88.7) - f(87.4)} suffix="+" label="ترساً دقيقاً" color={C.ochre} />
    </At>
    <At s={90.72} until={95.42} name="Icons">
      <IconRow start={90.72} />
    </At>
    <At s={96.6} until={104.8} name="Stamp">
      <StampBadge text={"أول كمبيوتر ميكانيكي\nفي التاريخ!"} y={760} variant="hazard" fontSize={70} rotate={-5} width={1020} />
    </At>
    <At s={100.6} until={104.8} name="1000 years">
      <CounterCard side="right" y={1300} to={1000} dur={f(102.8) - f(100.6)} suffix=" عام" label="حتى ظهرت تقنية بدقتها" color={C.teal} />
    </At>
  </>
);
