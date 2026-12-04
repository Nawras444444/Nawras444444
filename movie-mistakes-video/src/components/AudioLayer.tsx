import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Sfx } from '../timeline';
import { hasStaticFile } from './FramelessAsset';

/** Plays only the audio files that exist in public/audio, so a missing file never breaks a render. */
export const AudioLayer: React.FC<{ sfx: { file: Sfx; at: number; volume?: number }[]; bgmVolume?: number }> = ({ sfx, bgmVolume = 0.12 }) => {
  const { durationInFrames } = useVideoConfig();
  const vo = 'audio/voiceover.mp3';
  const bgm = 'audio/bgm.mp3';
  return (
    <>
      {hasStaticFile(vo) ? <Audio src={staticFile(vo)} /> : null}
      {hasStaticFile(bgm) ? (
        <Audio
          src={staticFile(bgm)}
          loop
          volume={(f) => bgmVolume * interpolate(f, [0, 20, durationInFrames - 20, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        />
      ) : null}
      {sfx.map((s, i) => {
        const path = `audio/${s.file}.mp3`;
        return hasStaticFile(path) ? (
          <Sequence key={i} from={s.at} durationInFrames={60} layout="none">
            <Audio src={staticFile(path)} volume={s.volume ?? 0.55} />
          </Sequence>
        ) : null;
      })}
    </>
  );
};
