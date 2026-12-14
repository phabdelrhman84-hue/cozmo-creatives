import React from "react";
import { Composition } from "remotion";
import { Reel, FPS, totalFrames } from "./Reel";

const HOOKS = ["A", "B", "C", "C2", "C3", "P1", "P2", "P3", "B1", "B2", "B3"] as const;

// مدة كل نسخة من مدة الفويس أوفر بتاعها (src/voData.json)
export const RemotionRoot: React.FC = () => (
  <>
    {HOOKS.map((hook) => (
      <Composition
        key={hook}
        id={hook[0] === "A" || hook[0] === "C" || hook === "B" ? `TheOrdinary-Hook${hook}` : `TheOrdinary-${hook[0] === "P" ? "PAS" : "BAB"}${hook[1]}`}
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
