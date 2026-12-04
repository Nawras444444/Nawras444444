import { Html5Audio, interpolate, staticFile, useVideoConfig } from "remotion";
import { hasStatic } from "./SafeAssetImage";

const VOICEOVER = "audio/voiceover.mp3";
const MUSIC = "audio/music.mp3";

// Voiceover + optional music bed. Missing files are skipped instead of failing the render.
export const AudioLayer: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <>
      {hasStatic(VOICEOVER) && <Html5Audio src={staticFile(VOICEOVER)} />}
      {hasStatic(MUSIC) && (
        <Html5Audio
          src={staticFile(MUSIC)}
          loop
          volume={(fr) =>
            0.12 * interpolate(fr, [durationInFrames - 20, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      )}
    </>
  );
};

type SfxName = "whoosh" | "sword_whoosh" | "stamp" | "pop" | "tick";

// One-shot sound effect, played from the start of the surrounding <Sequence>.
export const Sfx: React.FC<{ name: SfxName; volume?: number }> = ({ name, volume = 0.5 }) => {
  const src = `audio/sfx/${name}.mp3`;
  return hasStatic(src) ? <Html5Audio src={staticFile(src)} volume={volume} /> : null;
};
