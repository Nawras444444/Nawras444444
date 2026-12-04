import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { At } from "../components/At";
import { ArrowDown } from "../components/Icons";
import { Ronin } from "../components/Ronin";
import { SafeAssetImage } from "../components/SafeAssetImage";
import { BigCaption, DataCard } from "../components/Text";
import { C, CAIRO } from "../theme";

const OPTIONS = ["prop_siphon", "prop_sword", "prop_concrete", "prop_antikythera", "prop_flexible_glass"];

// The five inventions as numbered vote tiles.
const VoteRow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 560, left: 30, right: 30, display: "flex", gap: 14, direction: "rtl" }}>
      {OPTIONS.map((name, i) => {
        const p = spring({ frame: frame - 8 - i * 5, fps, config: { damping: 10, stiffness: 200 } });
        return (
          <div
            key={name}
            style={{
              flex: 1,
              height: 250,
              position: "relative",
              background: i % 2 ? "#FFF3D6" : "#E4EEF0",
              border: `5px solid ${C.ink}`,
              boxShadow: `6px 6px 0 ${C.ink}`,
              transform: `scale(${p}) rotate(${i % 2 ? 2 : -2}deg)`,
            }}
          >
            <SafeAssetImage src={`assets/props/${name}.png`} style={{ position: "absolute", inset: 14, width: "calc(100% - 28px)", height: "calc(100% - 28px)", minWidth: 0, minHeight: 0 }} />
            <div
              style={{
                position: "absolute",
                top: -26,
                right: -14,
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: C.orange,
                color: "#fff",
                border: `5px solid ${C.ink}`,
                fontFamily: CAIRO,
                fontWeight: 900,
                fontSize: 36,
                lineHeight: "54px",
                textAlign: "center",
              }}
            >
              {i + 1}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const BouncingArrow: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateY(${Math.abs(Math.sin(frame / 6)) * 26}px)` }}>
      <ArrowDown size={110} />
    </div>
  );
};

export const Outro: React.FC = () => (
  <>
    <At s={133.3} until={141.67} name="Question">
      <BigCaption y={250} color="#fff" fontSize={104}>أي اختراع تتمنى عودته؟</BigCaption>
    </At>
    <At s={133.5} until={141.67} name="Vote row">
      <VoteRow />
    </At>
    <At s={133.3} until={141.67} name="Ronin">
      <Ronin start={133.3} side="center" poses={[{ s: 133.3, id: 1 }]} />
    </At>
    <At s={137.36} until={141.67} name="CTA">
      <BigCaption y={880} color={C.red} fontSize={84}>اكتب رأيك في التعليقات</BigCaption>
      <BouncingArrow />
    </At>
    <At s={139.0} until={141.67}>
      <DataCard side="right" y={1050} w={330} bg={C.ochre} fontSize={40} rotate={4}>تابعنا للجزء الثاني</DataCard>
    </At>
  </>
);

