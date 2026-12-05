import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import sfxKit from "./sfxKit.json";

// ===================================================================
// Mielle Rosemary Mint Oil: إعادة مونتاج إعلان الـ 15 ثانية
// القطعات على الـ beat (123 BPM)، ومؤثرات SoundKit (CC0)
// الكلام مأخوذ من ليبل المنتج: Biotin، Scalp & Hair Strengthening،
// Daily use / Scalp treatment / Split end care، و59 مل
// ===================================================================

export const fontFamily = "Cairo";
for (const weight of ["600", "700", "800"]) {
  for (const subset of ["arabic", "latin"]) {
    loadFont({ family: fontFamily, url: staticFile(`fonts/cairo-${subset}-${weight}-normal.woff2`), weight });
  }
}

const FPS = 30;
const BEAT = 0.48765;
const FIRST_BEAT = 0.093;
const B = (n: number) => Math.round((FIRST_BEAT + n * BEAT) * FPS);

// ألوان قريبة من علبة Mielle
const DEEP = "#0C3325";
const GREEN = "#1D5A41";
const MINT = "#86E3B9";
const CREAM = "#F2F6EE";
const INK = "#10261C";

const PRODUCT = "images/mielle-rosemary-mint.png";
const HERBS = "images/herbs.jpg";
const OLD_PRICE = 1305;
const NEW_PRICE = 1134;

const OVERLAP = 10;
const SCENES = {
  hook: [0, 5],
  reveal: [5, 10],
  formula: [10, 15],
  benefits: [15, 20],
  price: [20, 25],
  cta: [25, 31],
} as const;
export const MIELLE_DURATION = B(31) + 20;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (n: number) => n.toLocaleString("en-US");
const beatPulse = (frame: number) => {
  const phase = (((frame / FPS - FIRST_BEAT) / BEAT) % 1 + 1) % 1;
  return 1 + 0.035 * Math.exp(-phase * 7);
};

// خلفية الأعشاب (من الفيديو الأصلي) بحركة كاميرا بطيئة
const HerbBg: React.FC<{ dark?: number; blur?: number; zoomFrom?: number; zoomTo?: number; dur: number }> = ({
  dark = 0.55,
  blur = 6,
  zoomFrom = 1.1,
  zoomTo = 1.25,
  dur,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: DEEP }}>
      <Img
        src={staticFile(HERBS)}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${interpolate(frame, [0, dur], [zoomFrom, zoomTo])}) translateY(${interpolate(frame, [0, dur], [0, -30])}px)`,
          filter: `blur(${blur}px) saturate(1.1)`,
        }}
      />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(12,51,37,${dark + 0.15}) 0%, rgba(12,51,37,${dark}) 50%, rgba(12,51,37,${dark + 0.2}) 100%)` }} />
    </AbsoluteFill>
  );
};

// ورق نعناع بيقع
const Leaves: React.FC<{ count?: number }> = ({ count = 10 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, k) => {
        const speed = 2 + random(`sp${k}`) * 3;
        const y = ((frame * speed + random(`y${k}`) * 2200) % 2200) - 200;
        const x = random(`x${k}`) * 1000 + Math.sin(frame / 20 + k) * 30;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              fontSize: 40 + random(`s${k}`) * 30,
              transform: `rotate(${frame * (random(`r${k}`) - 0.5) * 4}deg)`,
              opacity: 0.55,
            }}
          >
            🍃
          </div>
        );
      })}
    </>
  );
};

const Slam: React.FC<{ text: string; at: number; size: number; color?: string; bg?: string }> = ({ text, at, size, color = "#fff", bg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 260 } });
  if (frame < at) return null;
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: size,
        fontWeight: 800,
        color,
        lineHeight: 1.18,
        transform: `scale(${interpolate(p, [0, 1], [2.3, 1])})`,
        filter: `blur(${interpolate(p, [0, 1], [12, 0])}px)`,
        opacity: interpolate(p, [0, 0.2], [0, 1], clamp),
        background: bg,
        borderRadius: bg ? 24 : 0,
        padding: bg ? "0 30px" : 0,
      }}
    >
      {text}
    </span>
  );
};

// ---------------- 1) الهوك ----------------
const HookScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const shake = frame >= B(4) && frame < B(4) + 9 ? Math.sin(frame * 3.2) * 12 * (1 - (frame - B(4)) / 9) : 0;
  return (
    <AbsoluteFill>
      <HerbBg dur={dur} dark={0.5} blur={3} zoomFrom={1.3} zoomTo={1.12} />
      <Leaves count={8} />
      <div style={{ position: "absolute", top: 420, left: 70, right: 160, direction: "rtl", transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
          <Slam text="زيت" at={B(0)} size={118} />
          <Slam text="الروزماري" at={B(1)} size={118} color={MINT} />
        </div>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginTop: 6 }}>
          <Slam text="اللي الكل" at={B(2)} size={104} />
          <Slam text="بيسأل عليه" at={B(3)} size={104} />
        </div>
        <div style={{ marginTop: 26 }}>
          <Slam text="الأصلي ✓" at={B(4)} size={92} color={DEEP} bg={MINT} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 2) ظهور المنتج ----------------
const RevealScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const whip = interpolate(frame, [0, 9], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const p = spring({ frame: frame - 3, fps, config: { damping: 11, stiffness: 120 } });
  const local = (n: number) => B(5 + n) - B(5);
  const zoomIn = interpolate(frame, [local(1.5), local(1.5) + 10, local(3.5), local(3.5) + 10], [1, 1.9, 1.9, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tilt = Math.sin(frame / 13) * 13;
  const sweep = interpolate(frame, [10, 32], [-30, 130], clamp);
  const title = spring({ frame: frame - local(3.6), fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: CREAM, transform: `translateX(${-whip * 1080}px)`, filter: `blur(${whip * 28}px)` }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 900,
          top: 800 - 900,
          width: 1800,
          height: 1800,
          borderRadius: "50%",
          background: `repeating-conic-gradient(from ${frame * 0.8}deg, rgba(29,90,65,0.10) 0deg 10deg, rgba(29,90,65,0) 10deg 22deg)`,
          WebkitMaskImage: "radial-gradient(circle, black 20%, transparent 65%)",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, height: 1000, display: "flex", justifyContent: "center", perspective: 1200 }}>
        <div
          style={{
            position: "relative",
            height: 980,
            transformOrigin: "50% 66%",
            transform: `scale(${interpolate(p, [0, 1], [0.4, 1]) * zoomIn * beatPulse(frame)}) rotateY(${tilt}deg) rotateZ(${interpolate(p, [0, 1], [20, 0])}deg)`,
          }}
        >
          <Img src={staticFile(PRODUCT)} style={{ height: 980, filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.25))" }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,255,255,0.65) ${sweep}%, transparent ${sweep + 12}%)`,
              mixBlendMode: "screen",
              WebkitMaskImage: `url(${staticFile(PRODUCT)})`,
              WebkitMaskSize: "100% 100%",
            }}
          />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1300, left: 60, right: 150, textAlign: "center", opacity: title, transform: `translateY(${interpolate(title, [0, 1], [30, 0])}px)` }}>
        <div style={{ fontSize: 84, fontWeight: 800, color: GREEN, lineHeight: 1.1, direction: "ltr" }}>Mielle Rosemary Mint</div>
        <div style={{ fontSize: 46, fontWeight: 700, color: INK, direction: "rtl" }}>زيت تقوية للشعر وفروة الراس • 59 مل</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 3) التركيبة ----------------
const Chip: React.FC<{ at: number; icon: string; ar: string; en: string; rotate: number }> = ({ at, icon, ar, en, rotate }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 200 } });
  if (frame < at) return null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 26,
        background: "rgba(242,246,238,0.94)",
        borderRadius: 32,
        padding: "26px 38px",
        boxShadow: "0 24px 50px rgba(0,0,0,0.25)",
        transform: `scale(${interpolate(p, [0, 1], [2, 1])}) rotate(${rotate}deg)`,
        opacity: interpolate(p, [0, 0.15], [0, 1], clamp),
        direction: "rtl",
        width: 640,
      }}
    >
      <span style={{ fontSize: 78 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 66, fontWeight: 800, color: GREEN, lineHeight: 1.1 }}>{ar}</div>
        <div style={{ fontSize: 36, fontWeight: 700, color: "#5B7A6B", direction: "ltr", textAlign: "right" }}>{en}</div>
      </div>
    </div>
  );
};

const FormulaScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const iris = interpolate(frame, [0, 12], [0, 150], { ...clamp, easing: Easing.in(Easing.cubic) });
  const local = (n: number) => B(10 + n) - B(10);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 55%)` }}>
      <HerbBg dur={dur} dark={0.4} blur={2} zoomFrom={1.05} zoomTo={1.2} />
      <div style={{ position: "absolute", top: 250, left: 60, right: 150, direction: "rtl" }}>
        <div style={{ fontSize: 46, fontWeight: 700, color: MINT }}>التركيبة</div>
        <div style={{ fontSize: 92, fontWeight: 800, color: "#fff", lineHeight: 1.15 }}>3 مكونات في زجاجة واحدة</div>
      </div>
      <div style={{ position: "absolute", top: 640, left: 60, right: 150, display: "flex", flexDirection: "column", gap: 46, alignItems: "flex-end" }}>
        <Chip at={local(1)} icon="🌿" ar="روزماري" en="Rosemary Oil" rotate={-2} />
        <Chip at={local(2)} icon="🍃" ar="نعناع" en="Peppermint Oil" rotate={2} />
        <Chip at={local(3)} icon="✦" ar="بيوتين" en="Biotin" rotate={-1.5} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 4) الفوايد ----------------
const BenefitsScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = interpolate(frame, [0, 10], [0, 140], { ...clamp, easing: Easing.out(Easing.cubic) });
  const local = (n: number) => B(15 + n) - B(15);
  const items = [
    { t: "بيغذي فروة الراس", at: local(1) },
    { t: "بيقوّي الشعر", at: local(2) },
    { t: "بينعّم الأطراف المتقصفة", at: local(3) },
  ];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${GREEN} 0%, ${DEEP} 100%)`, clipPath: `polygon(0 0, ${wipe}% 0, ${wipe - 40}% 100%, 0 100%)` }}>
      <Leaves count={6} />
      <Img
        src={staticFile(PRODUCT)}
        style={{
          position: "absolute",
          left: 30,
          top: 760,
          height: 900,
          transform: `rotate(-12deg) translateY(${Math.sin(frame / 15) * 12}px) scale(${beatPulse(frame)})`,
          filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.4))",
        }}
      />
      <div style={{ position: "absolute", top: 260, left: 60, right: 150, direction: "rtl" }}>
        <div style={{ fontSize: 46, fontWeight: 700, color: MINT }}>بيعمل إيه؟</div>
      </div>
      <div style={{ position: "absolute", top: 400, right: 150, display: "flex", flexDirection: "column", gap: 34, alignItems: "flex-end" }}>
        {items.map((it) => {
          const p = spring({ frame: frame - it.at, fps, config: { damping: 12, stiffness: 220 } });
          return (
            <div
              key={it.t}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                direction: "rtl",
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [-120, 0])}px)`,
              }}
            >
              <span
                style={{
                  width: 70,
                  height: 70,
                  borderRadius: 99,
                  background: MINT,
                  color: DEEP,
                  fontSize: 44,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${interpolate(p, [0, 1], [0.3, 1])})`,
                }}
              >
                ✓
              </span>
              <span style={{ fontSize: 64, fontWeight: 800, color: "#fff" }}>{it.t}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 5) السعر ----------------
const PriceScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = (n: number) => B(20 + n) - B(20);
  const zoom = interpolate(frame, [0, 10], [0.55, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  const strike = interpolate(frame, [local(1), local(1) + 8], [0, 100], clamp);
  const count = interpolate(frame, [local(1) + 4, local(3)], [OLD_PRICE, NEW_PRICE], { ...clamp, easing: Easing.out(Easing.cubic) });
  const landed = frame >= local(3);
  const land = spring({ frame: frame - local(3), fps, config: { damping: 9, stiffness: 220 } });
  const save = spring({ frame: frame - local(4), fps, config: { damping: 10, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ background: CREAM, transform: `scale(${zoom})`, opacity: interpolate(frame, [0, 6], [0, 1], clamp) }}>
      <Img src={staticFile(PRODUCT)} style={{ position: "absolute", left: 540 - 105, top: 250, height: 600, transform: `scale(${beatPulse(frame)})` }} />
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ position: "relative", fontSize: 72, fontWeight: 700, color: "#7E8F86", direction: "ltr" }}>
          {fmt(OLD_PRICE)} ج
          <div style={{ position: "absolute", left: -10, top: "52%", height: 9, width: `calc(${strike}% + 20px)`, background: "#D9534F", borderRadius: 9 }} />
        </div>
        <div
          style={{
            background: landed ? GREEN : "transparent",
            color: landed ? "#fff" : GREEN,
            borderRadius: 36,
            padding: "10px 48px",
            fontSize: 170,
            fontWeight: 800,
            lineHeight: 1.1,
            direction: "ltr",
            transform: `scale(${landed ? interpolate(land, [0, 1], [1.35, 1]) : 1})`,
            boxShadow: landed ? "0 24px 60px rgba(29,90,65,0.35)" : "none",
          }}
        >
          {fmt(Math.round(count))} <span style={{ fontSize: 90 }}>ج</span>
        </div>
        <div
          style={{
            marginTop: 26,
            background: MINT,
            color: DEEP,
            borderRadius: 999,
            padding: "14px 44px",
            fontSize: 54,
            fontWeight: 800,
            direction: "rtl",
            opacity: save,
            transform: `scale(${interpolate(save, [0, 1], [0.4, 1])}) rotate(-3deg)`,
          }}
        >
          وفّري {fmt(OLD_PRICE - NEW_PRICE)} جنيه
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 6) CTA ----------------
const CtaScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = (n: number) => B(25 + n) - B(25);
  const flash = interpolate(frame, [0, 3, 12], [0, 1, 0], clamp);
  const prod = spring({ frame: frame - 2, fps, config: { damping: 10, stiffness: 140 } });
  const tapAt = local(2.5);
  const handX = interpolate(frame, [tapAt - 18, tapAt], [900, 650], { ...clamp, easing: Easing.out(Easing.cubic) });
  const handY = interpolate(frame, [tapAt - 18, tapAt], [1720, 1262], { ...clamp, easing: Easing.out(Easing.cubic) });
  const press = interpolate(frame, [tapAt, tapAt + 4, tapAt + 10], [1, 0.9, 1], clamp);
  const ripple = interpolate(frame, [tapAt, tapAt + 22], [0, 1], clamp);
  const fadeEnd = interpolate(frame, [dur - 12, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeEnd }}>
      <HerbBg dur={dur} dark={0.62} blur={8} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 + frame / 40;
        return (
          <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * 360 - 12, top: 690 + Math.sin(a) * 360 - 12, fontSize: 32, color: MINT, opacity: 0.5 + 0.5 * Math.sin(frame / 8 + k) }}>
            ✦
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile(PRODUCT)} style={{ height: 760, transform: `scale(${interpolate(prod, [0, 1], [0.5, 1]) * beatPulse(frame)})`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.4))" }} />
      </div>
      <div style={{ position: "absolute", top: 1100, left: 40, right: 40, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontSize: 74, fontWeight: 800, color: "#fff", whiteSpace: "nowrap" }}>اطلبيه من Cozmo Station</div>
      </div>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 520,
              height: 520,
              marginLeft: -260,
              marginTop: -260,
              borderRadius: 999,
              border: `6px solid ${MINT}`,
              transform: `scale(${ripple})`,
              opacity: ripple > 0 ? 1 - ripple : 0,
            }}
          />
          <div style={{ background: MINT, color: DEEP, fontSize: 56, fontWeight: 800, padding: "24px 74px", borderRadius: 999, transform: `scale(${press})`, boxShadow: "0 18px 40px rgba(0,0,0,0.35)", direction: "rtl" }}>
            اطلبي دلوقتي ←
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1440, left: 60, right: 60, textAlign: "center", fontSize: 40, fontWeight: 700, color: "#fff", direction: "rtl" }}>
        أصلي 100% • الدفع عند الاستلام
      </div>
      <div style={{ position: "absolute", top: 1500, left: 60, right: 60, textAlign: "center", fontSize: 34, fontWeight: 700, color: MINT, direction: "ltr" }}>
        cozmostation.com
      </div>
      <div style={{ position: "absolute", left: handX, top: handY, fontSize: 110, transform: `scale(${press})`, opacity: frame > tapAt - 20 ? 1 : 0 }}>👆</div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

// ---------------- الصوت ----------------
type Cue = { at: number; file: string; volume: number };
const kitMeta = sfxKit as Record<string, { syncMs: number | null }>;
const k = (name: string, at: number, volume: number): Cue => ({
  at: at - Math.round(((kitMeta[name]?.syncMs ?? 0) * FPS) / 1000),
  file: `audio/kit/${name}.mp3`,
  volume,
});
// كل صوت مربوط بلحظة الحركة نفسها (لحظة نزول الكلمة، نص الـ whip، نص الـ zoom...)
// مش ببداية الـ beat، و syncMs في sfxKit.json متقاسة من الملف (ذروة الصوت)
const S = (n: number) => B(n); // بداية المشهد
// أوقات التكات أثناء نزول العداد: على قد ما الرقم بيتغير (easeOutCubic بيبطّأ في الآخر)
const COUNT_FROM = B(21) + 4;
const COUNT_TO = B(23);
const countTicks = [0.25, 0.45, 0.62, 0.76, 0.87, 0.95].map((v) =>
  Math.round(COUNT_FROM + (1 - Math.cbrt(1 - v)) * (COUNT_TO - COUNT_FROM))
);
const CUES: Cue[] = [
  // 1) الهوك: الضربة لحظة ما الكلمة تنزل (حوالي 3 فريمات بعد ظهورها)
  ...[0, 1, 2, 3].map((n) => k("punch-swish", B(n) + 3, 0.55)),
  k("deep-bass-thump", B(4) + 2, 0.85),
  k("reverse-impact-riser", S(5), 0.35),
  // 2) المنتج: whoosh في نص الـ whip، وضربة لحظة ما المنتج يستقر، وswish مع كل zoom
  k("air-whoosh", S(5) + 3, 0.7),
  k("deep-bass-thump", S(5) + 12, 0.75),
  k("sliding-trailer-whoosh", B(6.5) + 5, 0.4),
  k("quick-air-whoosh", B(8.5) + 5, 0.45),
  k("short-pop", B(8.6) + 6, 0.35),
  // 3) التركيبة: whoosh مع قفلة الـ iris، وخبطة لحظة ما كل كارت ينزل
  k("air-whoosh", S(10) + 9, 0.55),
  ...[1, 2, 3].map((n) => k("hit-4", B(10 + n) + 2, 0.7)),
  ...[1, 2, 3].map((n) => k("bubble-pop-ui-tap", B(10 + n) + 2, 0.3)),
  // 4) الفوايد: whoosh مع المسحة، وsnap لحظة ما كل سطر يوصل
  k("big-whoosh-swipe", S(15) + 3, 0.4),
  ...[1, 2, 3].map((n) => k("finger-snap", B(15 + n) + 4, 0.6)),
  k("sparkle-shimmer", B(18) + 8, 0.3),
  // 5) السعر: الشطب، وتكات العداد، وboom لحظة النزول، وchime للبادج
  k("quick-air-whoosh", S(20) + 3, 0.45),
  k("punch-swish", B(21) + 4, 0.5),
  ...countTicks.map((f) => k("tick-1", f, 0.5)),
  k("deep-bass-thump", COUNT_TO + 1, 0.8),
  k("distant-bass-boom", COUNT_TO + 1, 0.45),
  k("glockenspiel-success-chime", B(24) + 3, 0.35),
  // 6) CTA: الفلاش، ودخول المنتج، والإيد، والضغطة
  k("punch-swish", S(25) + 2, 0.45),
  k("air-whoosh", S(25) + 2, 0.4),
  k("deep-bass-thump", S(25) + 12, 0.4),
  k("quick-air-whoosh", B(27.5) - 9, 0.35),
  k("mouse-click-crisp", B(27.5), 0.9),
  k("uplifting-success-stinger", B(27.5) + 2, 0.35),
];

export const MielleReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scene = (key: keyof typeof SCENES, el: (dur: number) => React.ReactNode) => {
    const [a, b] = SCENES[key];
    const from = B(a);
    const dur = B(b) - from + OVERLAP;
    return (
      <Sequence key={key} from={from} durationInFrames={dur}>
        {el(dur)}
      </Sequence>
    );
  };
  const bgmVol = (f: number) => interpolate(f, [0, 6, durationInFrames - 25, durationInFrames - 1], [0, 0.14, 0.14, 0], clamp);
  const brandOn = frame >= B(5) + 10 && frame < B(25);
  const onLight = (frame >= B(5) && frame < B(10)) || (frame >= B(20) && frame < B(25));
  return (
    <AbsoluteFill style={{ backgroundColor: DEEP, fontFamily }}>
      <Audio src={staticFile("audio/bgm.mp3")} volume={bgmVol} />
      {CUES.map((c, i) => (
        <Sequence key={`cue${i}`} from={Math.max(0, c.at)} layout="none">
          <Audio src={staticFile(c.file)} volume={c.volume} />
        </Sequence>
      ))}
      {scene("hook", (d) => <HookScene dur={d} />)}
      {scene("reveal", (d) => <RevealScene dur={d} />)}
      {scene("formula", (d) => <FormulaScene dur={d} />)}
      {scene("benefits", (d) => <BenefitsScene dur={d} />)}
      {scene("price", (d) => <PriceScene dur={d} />)}
      {scene("cta", (d) => <CtaScene dur={d} />)}
      {brandOn && (
        <div style={{ position: "absolute", top: 196, left: 60, fontSize: 26, fontWeight: 800, letterSpacing: 2, color: onLight ? GREEN : "rgba(255,255,255,0.85)", direction: "ltr" }}>
          COZMO STATION
        </div>
      )}
    </AbsoluteFill>
  );
};
