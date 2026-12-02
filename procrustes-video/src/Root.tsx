import { Composition } from "remotion";
import { Procrustes } from "./Procrustes";
import { FPS, TOTAL } from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ProcrustesBed"
      component={Procrustes}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
