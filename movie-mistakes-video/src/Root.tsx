import { Composition } from 'remotion';
import { MovieMistakes } from './MovieMistakes';
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MovieMistakes"
    component={MovieMistakes}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
