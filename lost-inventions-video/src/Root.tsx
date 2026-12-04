import { Composition } from "remotion";
import { DURATION, FPS, HEIGHT, WIDTH } from "./timeline";
import { LostInventions } from "./Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="LostInventions" component={LostInventions} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
);
