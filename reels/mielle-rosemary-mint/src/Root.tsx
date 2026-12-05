import React from "react";
import { Composition } from "remotion";
import { MielleReel, MIELLE_DURATION } from "./MielleReel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Mielle-Reedit" component={MielleReel} durationInFrames={MIELLE_DURATION} fps={30} width={1080} height={1920} />
  </>
);
