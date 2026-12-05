import React from "react";
import { Composition } from "remotion";
import { ProductReel } from "./ProductReel";
import { ProductReelV2 } from "./ProductReelV2";
import { ShowcaseReel, SHOWCASE_DURATION } from "./ShowcaseReel";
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
    {/* v2: هوك بصري + ترجمة متزامنة */}
    {HOOK_LABELS.map((label, hookIndex) => (
      <Composition
        key={`v2-${label}`}
        id={`ProductReelV2-Hook${label}`}
        component={ProductReelV2}
        durationInFrames={totalFrames(hookIndex)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ hookIndex, bgm: true, showSafeZones: false }}
      />
    ))}
    {/* Showcase: فيديو واحد بأفكار حركة وصوت جديدة، والقطعات على الـ beat */}
    <Composition id="Showcase" component={ShowcaseReel} durationInFrames={SHOWCASE_DURATION} fps={FPS} width={1080} height={1920} />
  </>
);
