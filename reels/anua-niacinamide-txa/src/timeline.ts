import voTimings from "./voTimings.json";
import { getScenes, SceneItem } from "./reelData";

export const FPS = 30;
// الفويس بيبدأ بعد LEAD من أول المشهد، وبنسيب TAIL نفس بعد ما الجملة تخلص
const LEAD = 0.15;
const TAIL = 0.35;
const CTA_HOLD = 1.2; // وقفة في الآخر عشان الـ CTA يتقري
const MIN_SCENE = 2.5;

type VoEntry = { duration: number; file: string | null };
const vo = voTimings as Record<string, VoEntry>;

// كل مشهد بيتربط بملف الفويس بتاعه بالـ id (الهوكس: hook-a / hook-b / hook-c)
const voKey = (scene: SceneItem) =>
  scene.id.startsWith("hook-") ? scene.id.slice(0, 6) : scene.id;

export type TimelineItem = {
  scene: SceneItem;
  from: number;
  durationInFrames: number;
  voFile: string | null;
  voFrom: number; // بداية الفويس جوه المشهد بالفريمات
};

export const buildTimeline = (hookIndex: number): TimelineItem[] => {
  const items: TimelineItem[] = [];
  let from = 0;
  for (const scene of getScenes(hookIndex)) {
    const entry = vo[voKey(scene)];
    const voDur = entry?.duration ?? scene.durationInSeconds;
    const seconds = Math.max(
      MIN_SCENE,
      LEAD + voDur + TAIL + (scene.isCta ? CTA_HOLD : 0)
    );
    const durationInFrames = Math.round(seconds * FPS);
    items.push({
      scene,
      from,
      durationInFrames,
      voFile: entry?.file ?? null,
      voFrom: Math.round(LEAD * FPS),
    });
    from += durationInFrames;
  }
  return items;
};

export const totalFrames = (hookIndex: number) =>
  buildTimeline(hookIndex).reduce((a, t) => a + t.durationInFrames, 0);
