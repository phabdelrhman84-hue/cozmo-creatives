import React from "react";
import { Composition } from "remotion";
import { ProductReel } from "./ProductReel";
import { FPS, totalFrames } from "./timeline";

const HOOK_LABELS = ["A", "B", "C"];

// مدة كل نسخة بتتحسب من مدة الفويس أوفر (src/voTimings.json)
export const RemotionRoot: React.FC = () => (
  <>
    {HOOK_LABELS.map((label, hookIndex) => (
      <Composition
        key={label}
        id={`ProductReel-Hook${label}`}
        component={ProductReel}
        durationInFrames={totalFrames(hookIndex)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ hookIndex, bgm: true, showSafeZones: false }}
      />
    ))}
  </>
);
