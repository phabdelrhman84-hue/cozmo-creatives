import React from "react";
import { Composition } from "remotion";
import { Reel, FPS, totalFrames } from "./Reel";

const HOOKS = ["A", "B", "C"] as const;

// مدة كل نسخة من مدة الفويس أوفر بتاعها (src/voData.json)
export const RemotionRoot: React.FC = () => (
  <>
    {HOOKS.map((hook) => (
      <Composition
        key={hook}
        id={`TheOrdinary-Hook${hook}`}
        component={Reel}
        durationInFrames={totalFrames(hook)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ hook }}
      />
    ))}
  </>
);
