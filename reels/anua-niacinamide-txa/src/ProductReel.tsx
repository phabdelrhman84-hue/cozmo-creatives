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
import { loadFont } from "@remotion/google-fonts/Cairo";
import { reelData, SceneItem } from "./reelData";
import { buildTimeline, TimelineItem } from "./timeline";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700", "800"],
  subsets: ["arabic", "latin"],
});

// مسافات الأمان حسب البريف
export const SAFE = { top: 220, bottom: 320, right: 150, left: 60 };
const ACCENT = reelData.accentColor;
const PRODUCT_RED = "#D2264A";

export type ProductReelProps = {
  hookIndex: number;
  bgm?: boolean; // false = نسخة من غير موسيقى (فويس + مؤثرات بس)
  showSafeZones?: boolean;
};

// الأرقام والكلام الإنجليزي جوه جملة عربية بيتلخبط ترتيبهم (bidi)
const LTR_RUN = /([A-Za-z0-9][A-Za-z0-9%.\-]*(?:\s*\+\s*[A-Za-z0-9][A-Za-z0-9%.\-]*|\s+[A-Za-z0-9][A-Za-z0-9%.\-]*)*)/g;
const MixedText: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(LTR_RUN).map((part, i) =>
      i % 2 === 1 ? (
        <bdi key={i} dir="ltr" style={{ whiteSpace: "nowrap" }}>
          {part}
        </bdi>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    )}
  </>
);

// الكلمة اللي بنعلّم عليها بالماركر في كل مشهد
const HIGHLIGHT: Record<string, string> = {
  "hook-a-ingredient": "سيروم واحد",
  "hook-b-mistake": "نص مفعوله",
  "hook-c-trust": "الأصلي",
  ingredient: "المكون الأساسي",
  benefit: "البقع الداكنة",
  "how-to-use": "قبل المرطب",
  trust: "أصلي",
  cta: "كوزمو ستيشن",
};

// ---------- وضعيات المنتج في كل مشهد (حركة كاميرا ناعمة بين المشاهد) ----------
type Pose = { x: number; y: number; scale: number; rotate: number };
const POSES: Record<string, Pose> = {
  hook: { x: 0, y: 0, scale: 1, rotate: 0 },
  ingredient: { x: 190, y: 10, scale: 0.86, rotate: 4 },
  benefit: { x: 190, y: 0, scale: 0.9, rotate: -3 },
  "how-to-use": { x: 230, y: 10, scale: 0.8, rotate: -38 },
  trust: { x: 0, y: 0, scale: 1.04, rotate: 0 },
  cta: { x: 0, y: -60, scale: 0.9, rotate: 0 },
};
const poseOf = (s: SceneItem) => POSES[s.isHook ? "hook" : s.id] ?? POSES.hook;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const useProductPose = (timeline: TimelineItem[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let idx = 0;
  timeline.forEach((t, i) => {
    if (frame >= t.from) idx = i;
  });
  const cur = poseOf(timeline[idx].scene);
  const prev = idx > 0 ? poseOf(timeline[idx - 1].scene) : cur;
  const t = spring({
    frame: frame - timeline[idx].from,
    fps,
    config: { damping: 16, stiffness: 110 },
  });
  return {
    x: lerp(prev.x, cur.x, t),
    y: lerp(prev.y, cur.y, t),
    scale: lerp(prev.scale, cur.scale, t),
    rotate: lerp(prev.rotate, cur.rotate, t),
  };
};

// ---------- كارت النص ----------
const Headline: React.FC<{ text: string; mark?: string; progress: number }> = ({
  text,
  mark,
  progress,
}) => {
  if (!mark || !text.includes(mark)) return <MixedText text={text} />;
  const [before, after] = text.split(mark);
  return (
    <>
      <MixedText text={before} />
      <span
        style={{
          backgroundImage: `linear-gradient(transparent 58%, rgba(210,38,74,0.28) 58%)`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right bottom",
          backgroundSize: `${progress * 100}% 100%`,
          padding: "0 4px",
        }}
      >
        {mark}
      </span>
      <MixedText text={after} />
    </>
  );
};

const SceneCard: React.FC<{ scene: SceneItem; durationInFrames: number }> = ({
  scene,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const subIn = spring({ frame: frame - 8, fps, config: { damping: 16, stiffness: 110 } });
  const exit = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const markProgress = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        opacity: Math.min(entrance, exit),
        transform: `translateY(${interpolate(entrance, [0, 1], [40, 0])}px)`,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        textAlign: "right",
      }}
    >
      {scene.isHook && (
        <span
          style={{
            alignSelf: "flex-start",
            backgroundColor: ACCENT,
            color: "#FFFFFF",
            padding: "8px 22px",
            borderRadius: 999,
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          نصيحة صيدلانية
        </span>
      )}
      <h1
        style={{
          margin: 0,
          fontSize: scene.isHook ? 58 : 52,
          fontWeight: 800,
          lineHeight: 1.35,
          color: scene.isCta ? ACCENT : "#1A1A1A",
        }}
      >
        <Headline text={scene.headline} mark={HIGHLIGHT[scene.id]} progress={markProgress} />
      </h1>
      {scene.subtext && (
        <p
          style={{
            margin: 0,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.5,
            color: "#4A4A4A",
            opacity: subIn,
            transform: `translateY(${interpolate(subIn, [0, 1], [16, 0])}px)`,
          }}
        >
          <MixedText text={scene.subtext} />
        </p>
      )}
    </div>
  );
};

// ---------- عناصر المشاهد فوق منطقة المنتج ----------
const pop = (frame: number, fps: number, delay: number) =>
  spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 160 } });

const fadeOut = (frame: number, dur: number) =>
  interpolate(frame, [dur - 8, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const StatCard: React.FC<{ value: number; label: string; sub: string; delay: number; dur: number }> = ({
  value,
  label,
  sub,
  delay,
  dur,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay);
  const count = Math.round(
    interpolate(frame, [delay, delay + 18], [0, value], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })
  );
  return (
    <div
      style={{
        opacity: Math.min(p, fadeOut(frame, dur)),
        transform: `scale(${interpolate(p, [0, 1], [0.6, 1])}) translateX(${interpolate(p, [0, 1], [-40, 0])}px)`,
        background: "#FFFFFF",
        borderRadius: 28,
        padding: "22px 30px",
        boxShadow: "0 18px 40px rgba(30,58,52,0.12)",
        borderRight: `8px solid ${PRODUCT_RED}`,
        width: 380,
        direction: "ltr",
        textAlign: "left",
      }}
    >
      <div style={{ fontSize: 92, fontWeight: 800, color: PRODUCT_RED, lineHeight: 1 }}>{count}%</div>
      <div style={{ fontSize: 36, fontWeight: 800, color: "#1A1A1A", marginTop: 6 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 600, color: "#6A6A6A", direction: "rtl", textAlign: "left" }}>{sub}</div>
    </div>
  );
};

const Pill: React.FC<{ text: string; delay: number; dur: number }> = ({ text, delay, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay);
  return (
    <div
      style={{
        opacity: Math.min(p, fadeOut(frame, dur)),
        transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)`,
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "#FFFFFF",
        borderRadius: 999,
        padding: "16px 28px",
        boxShadow: "0 12px 30px rgba(30,58,52,0.10)",
        fontSize: 32,
        fontWeight: 700,
        color: ACCENT,
        alignSelf: "flex-end",
      }}
    >
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: 999,
          background: ACCENT,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 24,
        }}
      >
        ✓
      </span>
      {text}
    </div>
  );
};

const Drop: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const splash = interpolate(frame, [delay + 16, delay + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame < delay) return null;
  return (
    <>
      <svg
        width="34"
        height="48"
        viewBox="0 0 34 48"
        style={{
          position: "absolute",
          left: 0,
          top: interpolate(t, [0, 1], [0, 240]),
          opacity: 1 - splash,
        }}
      >
        <path d="M17 0 C17 0 0 22 0 31 a17 17 0 0 0 34 0 C34 22 17 0 17 0Z" fill="rgba(247,214,160,0.95)" stroke="#E4B97A" strokeWidth="2" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 17 - 40 * splash,
          top: 282,
          width: 80 * splash + 1,
          height: 14,
          borderRadius: 999,
          background: "rgba(247,214,160,0.6)",
          opacity: splash > 0 ? 1 - splash * 0.6 : 0,
        }}
      />
    </>
  );
};

const HowTo: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sun = pop(frame, fps, Math.round(dur * 0.5));
  const label = pop(frame, fps, 6);
  const out = fadeOut(frame, dur);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      {/* النقط بتنزل من فوهة القطارة على "البشرة" */}
      <div style={{ position: "absolute", left: 495, top: 141, width: 40, height: 320 }}>
        <Drop delay={8} />
        <Drop delay={22} />
        <Drop delay={36} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 330,
          top: 428,
          width: 240,
          height: 34,
          borderRadius: 999,
          background: "linear-gradient(90deg,#F3D9C4,#EBC7AE)",
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          opacity: label,
          transform: `scale(${interpolate(label, [0, 1], [0.7, 1])})`,
          background: "#FFFFFF",
          borderRadius: 24,
          padding: "14px 26px",
          fontSize: 44,
          fontWeight: 800,
          color: ACCENT,
          boxShadow: "0 12px 30px rgba(30,58,52,0.10)",
        }}
      >
        <bdi dir="ltr">2–3</bdi> نقط
      </div>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 570,
          opacity: sun,
          transform: `translateY(${interpolate(sun, [0, 1], [30, 0])}px)`,
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "#FFF6DD",
          border: "2px solid #F2C14E",
          borderRadius: 999,
          padding: "12px 26px",
          fontSize: 30,
          fontWeight: 700,
          color: "#7A5A00",
        }}
      >
        ☀️ صن بلوك الصبح
      </div>
    </div>
  );
};

const TrustStamp: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 10, fps, config: { damping: 9, stiffness: 140 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 70,
        width: 230,
        height: 230,
        borderRadius: 999,
        border: `6px solid ${ACCENT}`,
        background: "rgba(255,255,255,0.92)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: ACCENT,
        opacity: Math.min(p, fadeOut(frame, dur)),
        transform: `scale(${interpolate(p, [0, 1], [1.8, 1])}) rotate(${interpolate(p, [0, 1], [-30, -12])}deg)`,
        boxShadow: "0 14px 34px rgba(30,58,52,0.15)",
      }}
    >
      <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1, direction: "ltr" }}>100%</div>
      <div style={{ fontSize: 40, fontWeight: 800 }}>أصلي</div>
      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 3, direction: "ltr" }}>ORIGINAL</div>
    </div>
  );
};

// لمعة بتعدي على المنتج (مرة واحدة في مشهد الثقة)
const Shine: React.FC<{ active: boolean; local: number }> = ({ active, local }) => {
  if (!active) return null;
  const x = interpolate(local, [12, 34], [-120, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (local < 12 || local > 34) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(105deg, transparent ${45 + x / 4}%, rgba(255,255,255,0.65) ${50 + x / 4}%, transparent ${55 + x / 4}%)`,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

const CtaButton: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 10);
  const pulse = 1 + Math.max(0, Math.sin((frame - 20) / 7)) * 0.04;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: -70,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
      }}
    >
      <div
        style={{
          background: ACCENT,
          color: "#FFFFFF",
          fontSize: 40,
          fontWeight: 800,
          padding: "18px 54px",
          borderRadius: 999,
          transform: `scale(${frame > 20 ? pulse : 1})`,
          boxShadow: "0 16px 36px rgba(30,58,52,0.30)",
        }}
      >
        اطلبي دلوقتي ←
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: ACCENT, direction: "ltr", letterSpacing: 1 }}>
        cozmostation.com
      </div>
    </div>
  );
};

const SceneOverlay: React.FC<{ scene: SceneItem; dur: number }> = ({ scene, dur }) => {
  switch (scene.id) {
    case "ingredient":
      return (
        <div style={{ position: "absolute", left: 30, top: 40, display: "flex", flexDirection: "column", gap: 26 }}>
          <StatCard value={10} label="Niacinamide" sub="نياسيناميد" delay={12} dur={dur} />
          <StatCard value={4} label="TXA" sub="ترانيكساميك أسيد" delay={Math.round(dur * 0.35)} dur={dur} />
        </div>
      );
    case "benefit":
      return (
        <div style={{ position: "absolute", left: 20, top: 90, display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-end" }}>
          <Pill text="مظهر البقع الداكنة" delay={10} dur={dur} />
          <Pill text="دعم حاجز البشرة" delay={Math.round(dur * 0.45)} dur={dur} />
          <Pill text="توازن مظهر المسام" delay={Math.round(dur * 0.7)} dur={dur} />
        </div>
      );
    case "how-to-use":
      return <HowTo dur={dur} />;
    case "trust":
      return <TrustStamp dur={dur} />;
    case "cta":
      return <CtaButton />;
    default:
      return null;
  }
};

// ---------- الصوت: فويس + مؤثرات + موسيقى ----------
type Sfx = { at: number; file: string; volume: number };
const sfxFor = (t: TimelineItem, i: number): Sfx[] => {
  const s = t.scene;
  const d = t.durationInFrames;
  const list: Sfx[] = [];
  if (i === 0) list.push({ at: 0, file: "impact-zoom-quick.mp3", volume: 0.35 });
  else list.push({ at: 0, file: "swoosh-quick.mp3", volume: 0.28 });
  if (s.id === "ingredient") {
    list.push({ at: 12, file: "ui-message-pop.mp3", volume: 0.3 });
    list.push({ at: Math.round(d * 0.35), file: "ui-message-pop.mp3", volume: 0.3 });
  }
  if (s.id === "benefit") {
    [10, Math.round(d * 0.45), Math.round(d * 0.7)].forEach((at) =>
      list.push({ at, file: "sparkle-touch.mp3", volume: 0.12 })
    );
  }
  if (s.id === "how-to-use") {
    [24, 38, 52].forEach((at) => list.push({ at, file: "water-bubble.mp3", volume: 0.35 }));
  }
  if (s.id === "trust") list.push({ at: 10, file: "shimmer-sparkle-sweep.mp3", volume: 0.22 });
  if (s.id === "cta") list.push({ at: 10, file: "ui-success-soft.mp3", volume: 0.3 });
  return list;
};

export const ProductReel: React.FC<ProductReelProps> = ({ hookIndex, bgm = true, showSafeZones = false }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeline = buildTimeline(hookIndex);
  const pose = useProductPose(timeline);

  // أول ظهور للمنتج: zoom-in سريع (punch) في أول الهوك
  const intro = spring({ frame, fps, config: { damping: 13, stiffness: 120 } });
  const introScale = interpolate(intro, [0, 1], [1.35, 1]);
  const floatY = Math.sin(frame / 18) * 10;

  const current = timeline.reduce((acc, t) => (frame >= t.from ? t : acc), timeline[0]);
  const local = frame - current.from;

  const progress = frame / (durationInFrames - 1);
  const bgmVolume = (f: number) =>
    interpolate(f, [0, 8, durationInFrames - 30, durationInFrames - 1], [0, 0.09, 0.09, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: reelData.bgColor, fontFamily, direction: "rtl" }}>
      {/* ---------------- الصوت ---------------- */}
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

      {/* خلفية: دايرة ناعمة بلون المنتج بتتحرك ورا الزجاجة */}
      <div
        style={{
          position: "absolute",
          left: 540 - 380 + pose.x * 0.6,
          top: 330 + Math.sin(frame / 40) * 14,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(210,38,74,0.10) 0%, rgba(210,38,74,0.04) 45%, rgba(246,244,239,0) 70%)",
        }}
      />

      <AbsoluteFill
        style={{
          paddingTop: SAFE.top,
          paddingBottom: SAFE.bottom,
          paddingRight: SAFE.right,
          paddingLeft: SAFE.left,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* الهيدر + شريط التقدم */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: 2, color: ACCENT, direction: "ltr", alignSelf: "flex-start" }}>
            {reelData.brandName}
          </span>
          <div style={{ height: 6, borderRadius: 999, background: "rgba(30,58,52,0.12)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress * 100}%`, background: ACCENT, borderRadius: 999, marginRight: 0 }} />
          </div>
        </div>

        {/* منطقة المنتج + عناصر المشهد */}
        <div style={{ position: "relative", height: 640 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              transform: `translate(${pose.x}px, ${pose.y + floatY}px) scale(${pose.scale * introScale}) rotate(${pose.rotate}deg)`,
            }}
          >
            <div style={{ position: "relative", height: 600 }}>
              <Img
                src={staticFile(reelData.productImage)}
                style={{ height: 600, filter: "drop-shadow(0px 26px 36px rgba(0,0,0,0.16))" }}
              />
              <Shine active={current.scene.id === "trust"} local={local} />
            </div>
          </div>
          {timeline.map((t) => (
            <Sequence key={`o-${t.scene.id}`} from={t.from} durationInFrames={t.durationInFrames} layout="none">
              <div style={{ position: "absolute", inset: 0, direction: "rtl" }}>
                <SceneOverlay scene={t.scene} dur={t.durationInFrames} />
              </div>
            </Sequence>
          ))}
        </div>

        {/* النصوص */}
        <div style={{ minHeight: 300, position: "relative" }}>
          {timeline.map((t) => (
            <Sequence key={t.scene.id} from={t.from} durationInFrames={t.durationInFrames} layout="none">
              <SceneCard scene={t.scene} durationInFrames={t.durationInFrames} />
            </Sequence>
          ))}
        </div>

        <div
          style={{
            alignSelf: "flex-start",
            backgroundColor: "#FFFFFF",
            border: `2px solid ${ACCENT}`,
            color: ACCENT,
            padding: "12px 28px",
            borderRadius: 16,
            fontSize: 26,
            fontWeight: 700,
            boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
          }}
        >
          ✓ <MixedText text={reelData.badgeText} />
        </div>
      </AbsoluteFill>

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
