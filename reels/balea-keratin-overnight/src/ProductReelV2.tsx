import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { reelData } from "./reelData";
import { buildTimeline, TimelineItem } from "./timeline";
import voTimings from "./voTimings.json";
import { CAPTIONS, KEYWORDS } from "./captions";
import { HairScene } from "./HairScene";
import {
  ACCENT,
  PRODUCT_RED,
  SAFE,
  SceneOverlay,
  fontFamily,
  sfxFor,
  MixedText,
} from "./ProductReel";

// v2: هوك بصري (شعر على المخدة بالليل) + كلام كبير بيظهر كلمة كلمة
// + منتج أكبر + ترجمة متزامنة مع الفويس بدل كروت النص الثابتة

export type ProductReelV2Props = { hookIndex: number; bgm?: boolean; showSafeZones?: boolean };

const NIGHT_BG = "linear-gradient(180deg, #161A45 0%, #262C68 60%, #333A86 100%)";
const LEAD = 0.15;

const voKey = (id: string) => (id.startsWith("hook-") ? id.slice(0, 6) : id);
const voDuration = (id: string) =>
  (voTimings as Record<string, { duration: number }>)[voKey(id)]?.duration ?? 3;

// الكلمات الإنجليزية المتتالية بتتجمع في كلمة واحدة عشان ترتيبها ما يتعكسش في RTL
const tokenize = (text: string) => {
  const out: string[] = [];
  for (const w of text.split(" ")) {
    const latin = /^[A-Za-z0-9%]+$/.test(w);
    if (latin && out.length && /^[A-Za-z0-9% ]+$/.test(out[out.length - 1])) out[out.length - 1] += " " + w;
    else out.push(w);
  }
  return out;
};

const isKeyword = (w: string) => w.split(" ").some((part) => KEYWORDS.some((k) => part.replace(/[…؟,.]/g, "") === k));

// ---------- الهوك: كلام كبير بيظهر كلمة كلمة ----------
const KineticHook: React.FC<{ text: string; local: number; voFrames: number }> = ({ text, local, voFrames }) => {
  const { fps } = useVideoConfig();
  const words = tokenize(text);
  const per = (voFrames * 0.85) / words.length;
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "6px 20px",
        direction: "rtl",
        fontSize: 92,
        fontWeight: 800,
        lineHeight: 1.25,
        color: "#FFFFFF",
      }}
    >
      {words.map((w, i) => {
        const d = Math.round(LEAD * fps + i * per);
        const p = spring({ frame: local - d, fps, config: { damping: 14, stiffness: 200 } });
        const key = isKeyword(w);
        return (
          <span
            key={i}
            style={{
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
              color: key ? "#FFB3CC" : "#FFFFFF",
              display: "inline-block",
            }}
          >
            <MixedText text={w} />
          </span>
        );
      })}
    </div>
  );
};

// ---------- الترجمة المتزامنة: 3 كلمات في المرة ----------
const Captions: React.FC<{ text: string; local: number; voFrames: number }> = ({ text, local, voFrames }) => {
  const { fps } = useVideoConfig();
  const words = tokenize(text);
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3));
  const totalChars = words.join("").length;
  const start = Math.round(LEAD * fps);
  // كل جزء بياخد وقت على قد طوله
  let acc = start;
  const windows = chunks.map((c) => {
    const len = (c.join("").length / totalChars) * voFrames;
    const w = { from: acc, to: acc + len };
    acc += len;
    return w;
  });
  const idx = Math.max(0, windows.findIndex((w) => local < w.to));
  const current = local >= acc ? chunks.length - 1 : idx;
  const w = windows[current];
  const p = spring({ frame: local - w.from, fps, config: { damping: 15, stiffness: 220 } });
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "4px 18px",
        direction: "rtl",
        transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
        opacity: interpolate(p, [0, 1], [0.3, 1]),
      }}
    >
      {chunks[current].map((word, i) => {
        const key = isKeyword(word);
        return (
          <span
            key={`${current}-${i}`}
            style={{
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.3,
              color: key ? "#FFFFFF" : "#1F1F2E",
              background: key ? PRODUCT_RED : "transparent",
              borderRadius: 18,
              padding: key ? "0 18px" : 0,
            }}
          >
            <MixedText text={word} />
          </span>
        );
      })}
    </div>
  );
};

const POSES: Record<string, { x: number; y: number; scale: number; rotate: number }> = {
  ingredient: { x: 170, y: 0, scale: 0.92, rotate: 4 },
  benefit: { x: 170, y: 0, scale: 0.95, rotate: -3 },
  "how-to-use": { x: 250, y: -20, scale: 0.8, rotate: -6 },
  trust: { x: 0, y: 0, scale: 1.08, rotate: 0 },
  cta: { x: 0, y: -40, scale: 0.98, rotate: 0 },
};

const useBodyPose = (timeline: TimelineItem[], frame: number, fps: number) => {
  let idx = 1;
  timeline.forEach((t, i) => {
    if (i > 0 && frame >= t.from) idx = i;
  });
  const cur = POSES[timeline[idx].scene.id] ?? POSES.trust;
  const prev = idx > 1 ? POSES[timeline[idx - 1].scene.id] ?? cur : cur;
  const t = spring({ frame: frame - timeline[idx].from, fps, config: { damping: 18, stiffness: 90 } });
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return { x: lerp(prev.x, cur.x), y: lerp(prev.y, cur.y), scale: lerp(prev.scale, cur.scale), rotate: lerp(prev.rotate, cur.rotate) };
};

export const ProductReelV2: React.FC<ProductReelV2Props> = ({ hookIndex, bgm = true, showSafeZones = false }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeline = buildTimeline(hookIndex);
  const hook = timeline[0];
  const hookEnd = hook.durationInFrames;
  const current = timeline.reduce((acc, t) => (frame >= t.from ? t : acc), timeline[0]);
  const local = frame - current.from;
  const pose = useBodyPose(timeline, frame, fps);

  // الانتقال من مشهد الليل للمنتج
  const nightOpacity = interpolate(frame, [hookEnd - 6, hookEnd + 4], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const productIn = spring({ frame: frame - (hookEnd - 4), fps, config: { damping: 12, stiffness: 120 } });
  const floatY = Math.sin(frame / 18) * 10;
  const progress = frame / (durationInFrames - 1);
  const bgmVolume = (f: number) =>
    interpolate(f, [0, 8, durationInFrames - 30, durationInFrames - 1], [0, 0.09, 0.09, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: reelData.bgColor, fontFamily, direction: "rtl" }}>
      {/* ---------------- الصوت (نفس v1) ---------------- */}
      {bgm && reelData.audioFile ? <Audio src={staticFile(reelData.audioFile)} volume={bgmVolume} /> : null}
      {timeline.map((t, i) => (
        <Sequence key={`a-${t.scene.id}`} from={t.from} durationInFrames={t.durationInFrames} layout="none">
          {t.voFile ? (
            <Sequence from={t.voFrom} layout="none">
              <Audio src={staticFile(t.voFile)} volume={1} />
            </Sequence>
          ) : null}
          {sfxFor(t, i).map((s, k) => (
            <Sequence key={k} from={s.at} layout="none">
              <Audio src={staticFile(`audio/sfx/${s.file}`)} volume={s.volume} />
            </Sequence>
          ))}
        </Sequence>
      ))}

      {/* ---------------- جسم الإعلان ---------------- */}
      {frame >= hookEnd - 6 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 540 - 430 + pose.x * 0.6,
              top: 280 + Math.sin(frame / 40) * 14,
              width: 860,
              height: 860,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(201,87,126,0.16) 0%, rgba(201,87,126,0.05) 45%, rgba(251,242,245,0) 70%)",
            }}
          />

          {/* الهيدر */}
          <div style={{ position: "absolute", top: SAFE.top, left: SAFE.left, right: SAFE.right, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `2px solid ${ACCENT}`,
                  color: ACCENT,
                  padding: "6px 18px",
                  borderRadius: 12,
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                ✓ <MixedText text={reelData.badgeText} />
              </span>
              <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: 2, color: ACCENT, direction: "ltr" }}>{reelData.brandName}</span>
            </div>
            <div style={{ height: 6, borderRadius: 999, background: "rgba(38,44,104,0.12)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progress * 100}%`, background: ACCENT, borderRadius: 999 }} />
            </div>
          </div>

          {/* منطقة المنتج */}
          <div style={{ position: "absolute", top: 320, left: SAFE.left, right: SAFE.right, height: 840 }}>
            {/* الشعر في مشهد طريقة الاستخدام */}
            {timeline.map((t) =>
              t.scene.id === "how-to-use" ? (
                <Sequence key="hair-day" from={t.from} durationInFrames={t.durationInFrames} layout="none">
                  <div
                    style={{
                      position: "absolute",
                      left: -60,
                      top: 400,
                      opacity: interpolate(frame - t.from, [0, 8, t.durationInFrames - 8, t.durationInFrames], [0, 1, 1, 0], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }),
                    }}
                  >
                    <HairScene theme="day" width={700} height={434} local={frame - t.from} dur={t.durationInFrames} />
                  </div>
                </Sequence>
              ) : null
            )}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                transform: `translate(${pose.x}px, ${pose.y + floatY}px) scale(${pose.scale * interpolate(productIn, [0, 1], [1.4, 1])}) rotate(${pose.rotate}deg)`,
                opacity: productIn,
              }}
            >
              <Img src={staticFile(reelData.productImage)} style={{ height: 800, filter: "drop-shadow(0px 30px 40px rgba(0,0,0,0.18))" }} />
            </div>
            {timeline.slice(1).map((t) => (
              <Sequence key={`o-${t.scene.id}`} from={t.from} durationInFrames={t.durationInFrames} layout="none">
                <div style={{ position: "absolute", inset: 0, direction: "rtl" }}>
                  <SceneOverlay scene={t.scene} dur={t.durationInFrames} />
                </div>
              </Sequence>
            ))}
          </div>

          {/* الترجمة */}
          <div style={{ position: "absolute", top: 1220, left: SAFE.left + 20, right: SAFE.right - 40, height: 360, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {timeline.slice(1).map((t) => (
              <Sequence key={`c-${t.scene.id}`} from={t.from} durationInFrames={t.durationInFrames} layout="none">
                <Captions text={CAPTIONS[voKey(t.scene.id)] ?? t.scene.headline} local={frame - t.from} voFrames={voDuration(t.scene.id) * fps} />
              </Sequence>
            ))}
          </div>
        </>
      )}

      {/* ---------------- الهوك: مشهد الليل ---------------- */}
      {nightOpacity > 0 && (
        <AbsoluteFill style={{ background: NIGHT_BG, opacity: nightOpacity }}>
          {/* نجوم وقمر */}
          {Array.from({ length: 26 }, (_, k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                left: (k * 397) % 1080,
                top: 120 + ((k * 211) % 640),
                width: 4 + (k % 3),
                height: 4 + (k % 3),
                borderRadius: 999,
                background: "#FFFFFF",
                opacity: 0.25 + 0.5 * Math.abs(Math.sin(frame / 14 + k)),
              }}
            />
          ))}
          <div style={{ position: "absolute", left: 90, top: 210, fontSize: 90, opacity: 0.95 }}>🌙</div>

          <div style={{ position: "absolute", top: SAFE.top + 110, left: SAFE.left + 20, right: SAFE.right }}>
            <KineticHook text={CAPTIONS[voKey(hook.scene.id)] ?? hook.scene.headline} local={frame} voFrames={voDuration(hook.scene.id) * fps} />
          </div>

          <div
            style={{
              position: "absolute",
              left: -80,
              top: 820,
              transform: `scale(${interpolate(frame, [0, hookEnd], [1.08, 1], { easing: Easing.out(Easing.quad), extrapolateRight: "clamp" })})`,
            }}
          >
            <HairScene theme="night" width={1240} height={769} local={frame} dur={hookEnd} />
          </div>
        </AbsoluteFill>
      )}

      {showSafeZones && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: SAFE.top, background: "rgba(255,0,0,0.25)" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: SAFE.bottom, background: "rgba(255,0,0,0.25)" }} />
          <div style={{ position: "absolute", top: SAFE.top, bottom: SAFE.bottom, right: 0, width: SAFE.right, background: "rgba(255,0,0,0.25)" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
