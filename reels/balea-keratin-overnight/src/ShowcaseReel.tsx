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
import { reelData } from "./reelData";
import { HairScene } from "./HairScene";
import { fontFamily, MixedText } from "./ProductReel";
import sfxKit from "./sfxKit.json";

// ===================================================================
// Showcase: فيديو واحد فيه أفكار حركة وصوت جديدة
// - القطعات على الـ beat بتاع الموسيقى (123 BPM)
// - انتقالات مختلفة بين المشاهد: iris / whip pan / wipe / zoom-through / flash
// - مشهد ماكرو لشعرة (القشور المفتوحة بتتقفل بالكيراتين والببتيدات)
// - المنتج بحركة 3D + zoom على الليبل
// - ساعة الليل من 11 بالليل لـ 7 الصبح
// - مؤثرات صوت SoundKit (CC0) متزامنة على لحظة الضربة (public/audio/kit)
// ===================================================================

const FPS = 30;
const BEAT = 0.48765; // ثانية (من تحليل الموسيقى)
const FIRST_BEAT = 0.093;
const B = (n: number) => Math.round((FIRST_BEAT + n * BEAT) * FPS);

const NAVY = "#262C68";
const PINK = "#C9577E";
const SOFT = "#FBF2F5";
const OVERLAP = 10; // كل مشهد بيفضل تحت اللي بعده لحد ما الانتقال يخلص

const SCENES = {
  hook: [0, 6],
  macro: [6, 18],
  reveal: [18, 26],
  night: [26, 36],
  how: [36, 44],
  badges: [44, 52],
  cta: [52, 62],
} as const;

export const SHOWCASE_DURATION = B(62) + 20;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const beatPulse = (frame: number) => {
  const phase = (((frame / FPS - FIRST_BEAT) / BEAT) % 1 + 1) % 1;
  return 1 + 0.035 * Math.exp(-phase * 7);
};

// كلمة بتنزل بقوة (slam)
const Slam: React.FC<{ text: string; at: number; size: number; color?: string }> = ({ text, at, size, color = "#fff" }) => {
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
        lineHeight: 1.15,
        transform: `scale(${interpolate(p, [0, 1], [2.4, 1])})`,
        filter: `blur(${interpolate(p, [0, 1], [12, 0])}px)`,
        opacity: interpolate(p, [0, 0.2], [0, 1], clamp),
      }}
    >
      <MixedText text={text} />
    </span>
  );
};

// ---------------- 1) الهوك ----------------
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shakeOn = frame >= B(3) && frame < B(3) + 10;
  const shake = shakeOn ? Math.sin(frame * 3.1) * 14 * (1 - (frame - B(3)) / 10) : 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#12153A 0%,#262C68 70%,#333A86 100%)" }}>
      {Array.from({ length: 30 }, (_, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: (k * 397) % 1080,
            top: 100 + ((k * 211) % 800),
            width: 4,
            height: 4,
            borderRadius: 9,
            background: "#fff",
            opacity: 0.2 + 0.5 * Math.abs(Math.sin(frame / 12 + k)),
          }}
        />
      ))}
      <div style={{ position: "absolute", top: 300, left: 60, right: 150, transform: `translate(${shake}px, ${shake * 0.4}px)`, direction: "rtl" }}>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
          <Slam text="كل" at={B(0)} size={110} />
          <Slam text="ليلة…" at={B(1)} size={110} />
        </div>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginTop: 10 }}>
          <Slam text="شعرك" at={B(2)} size={110} />
          <Slam text="بيحتك" at={B(3)} size={110} color="#FFB3CC" />
        </div>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap", marginTop: 10 }}>
          <Slam text="بالمخدة" at={B(4)} size={110} />
          <Slam text="لحد الصبح" at={B(5)} size={110} color="#FFB3CC" />
        </div>
      </div>
      <div style={{ position: "absolute", left: -80, top: 980 }}>
        <HairScene theme="night" width={1240} height={769} local={frame} dur={B(6)} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 2) ماكرو: الشعرة من جوه ----------------
const SCALES = 13;
const MacroScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // انتقال iris: دايرة بتكبر من نقطة أطراف الشعر
  const iris = interpolate(frame, [0, 12], [0, 150], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sealAt = Math.round(dur * 0.45);
  const seal = interpolate(frame, [sealAt + 18, sealAt + 40], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const gloss = interpolate(frame, [sealAt + 40, sealAt + 70], [-0.2, 1.2], clamp);
  const zoom = interpolate(frame, [0, dur], [1, 1.14]);
  const label2 = spring({ frame: frame - (sealAt + 30), fps, config: { damping: 14 } });
  const label1 = spring({ frame: frame - 14, fps, config: { damping: 14 } });

  const strandTop = 860;
  const strandLeft = 70;
  const strandW = 940;
  const scaleW = strandW / SCALES;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #3A3F8F 0%, #1B1F4D 75%)",
        clipPath: `circle(${iris}% at 78% 62%)`,
      }}
    >
      {/* النصوص */}
      <div style={{ position: "absolute", top: 240, left: 60, right: 150, direction: "rtl", color: "#fff" }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: "#FFB3CC", opacity: label1 }}>جوه الشعرة</div>
        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            lineHeight: 1.2,
            opacity: label1 * (1 - label2),
            transform: `translateY(${interpolate(label1, [0, 1], [30, 0])}px)`,
            position: "absolute",
            top: 64,
          }}
        >
          الأطراف المتضررة فيها أماكن مسامية
        </div>
        <div
          style={{
            fontSize: 84,
            fontWeight: 800,
            lineHeight: 1.2,
            opacity: label2,
            transform: `translateY(${interpolate(label2, [0, 1], [30, 0])}px)`,
            position: "absolute",
            top: 64,
          }}
        >
          كيراتين + ببتيدات بيساعدوا ينعّموها
        </div>
      </div>

      {/* الشعرة */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom}) rotate(-4deg)`, transformOrigin: "60% 55%" }}>
        <div
          style={{
            position: "absolute",
            top: strandTop,
            left: strandLeft,
            width: strandW,
            height: 150,
            borderRadius: 80,
            background: "linear-gradient(180deg,#8C6550 0%,#6B4A3A 55%,#4E3427 100%)",
            boxShadow: "0 30px 60px rgba(0,0,0,0.35)",
          }}
        />
        {Array.from({ length: SCALES }, (_, i) => {
          const damaged = i >= 6; // الأطراف
          const lift = damaged ? interpolate(seal, [0, 1], [-42 - (i - 6) * 4, 0]) : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: strandTop + 8,
                left: strandLeft + i * scaleW - 6,
                width: scaleW + 26,
                height: 134,
                borderRadius: "40% 70% 70% 40%",
                background: "linear-gradient(90deg,rgba(170,128,104,0.95),rgba(120,84,66,0.95))",
                borderRight: "3px solid rgba(255,230,210,0.35)",
                transformOrigin: "0% 100%",
                transform: `rotate(${lift}deg)`,
              }}
            />
          );
        })}
        {/* لمعة بعد القفل */}
        <div
          style={{
            position: "absolute",
            top: strandTop,
            left: strandLeft,
            width: strandW,
            height: 150,
            borderRadius: 80,
            background: `linear-gradient(90deg, transparent ${gloss * 100 - 10}%, rgba(255,240,230,0.7) ${gloss * 100}%, transparent ${gloss * 100 + 10}%)`,
            mixBlendMode: "screen",
          }}
        />
        {/* جزيئات الكيراتين والببتيدات بتطير وتدخل في الفراغات */}
        {Array.from({ length: 36 }, (_, k) => {
          const start = sealAt + Math.floor(random(`st${k}`) * 22);
          const t = interpolate(frame, [start, start + 22], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
          if (frame < start) return null;
          const tx = strandLeft + (6 + random(`tx${k}`) * 6.5) * scaleW;
          const ty = strandTop + 20 + random(`ty${k}`) * 100;
          const sx = tx + (random(`sx${k}`) - 0.5) * 900;
          const sy = ty - 500 - random(`sy${k}`) * 400;
          const keratin = k % 2 === 0;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: interpolate(t, [0, 1], [sx, tx]),
                top: interpolate(t, [0, 1], [sy, ty]),
                width: 22,
                height: 22,
                borderRadius: 99,
                background: keratin ? "#FF8FB5" : "#FFD27A",
                boxShadow: `0 0 18px ${keratin ? "#FF8FB5" : "#FFD27A"}`,
                opacity: interpolate(t, [0, 0.1, 0.92, 1], [0, 1, 1, 0], clamp),
              }}
            />
          );
        })}
      </div>

      {/* مفتاح الألوان */}
      <div
        style={{
          position: "absolute",
          top: 1180,
          left: 60,
          right: 150,
          display: "flex",
          gap: 28,
          justifyContent: "flex-start",
          direction: "ltr",
          opacity: interpolate(frame, [sealAt, sealAt + 10], [0, 1], clamp),
        }}
      >
        {[
          ["#FF8FB5", "Keratin"],
          ["#FFD27A", "Peptides"],
        ].map(([c, t]) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.1)", borderRadius: 99, padding: "12px 26px" }}>
            <span style={{ width: 22, height: 22, borderRadius: 99, background: c, boxShadow: `0 0 14px ${c}` }} />
            <span style={{ color: "#fff", fontSize: 44, fontWeight: 800 }}>{t}</span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 3) ظهور المنتج: whip pan + 3D + zoom على الليبل ----------------
const RevealScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const whip = interpolate(frame, [0, 9], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const p = spring({ frame: frame - 4, fps, config: { damping: 11, stiffness: 120 } });
  const zoomIn = interpolate(frame, [B(2), B(2) + 10, B(5), B(5) + 12], [1, 2.0, 2.0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tilt = Math.sin(frame / 14) * 14;
  const sweep = interpolate(frame, [12, 34], [-30, 130], clamp);
  return (
    <AbsoluteFill
      style={{
        background: SOFT,
        transform: `translateX(${whip * 1080}px)`,
        filter: `blur(${whip * 30}px)`,
      }}
    >
      {/* أشعة بتلف ورا المنتج */}
      <div
        style={{
          position: "absolute",
          left: 540 - 900,
          top: 820 - 900,
          width: 1800,
          height: 1800,
          borderRadius: "50%",
          background: `repeating-conic-gradient(from ${frame * 0.8}deg, rgba(201,87,126,0.10) 0deg 10deg, rgba(201,87,126,0) 10deg 22deg)`,
          maskImage: "radial-gradient(circle, black 20%, transparent 65%)",
          WebkitMaskImage: "radial-gradient(circle, black 20%, transparent 65%)",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 1000, display: "flex", justifyContent: "center", perspective: 1200 }}>
        <div
          style={{
            position: "relative",
            height: 980,
            transformOrigin: "50% 58%",
            transform: `scale(${interpolate(p, [0, 1], [0.4, 1]) * zoomIn * beatPulse(frame)}) rotateY(${tilt}deg) rotateZ(${interpolate(p, [0, 1], [-25, 0])}deg)`,
          }}
        >
          <Img src={staticFile(reelData.productImage)} style={{ height: 980, filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.22))" }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,255,255,0.7) ${sweep}%, transparent ${sweep + 12}%)`,
              mixBlendMode: "screen",
              WebkitMaskImage: `url(${staticFile(reelData.productImage)})`,
              WebkitMaskSize: "100% 100%",
            }}
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1360,
          left: 60,
          right: 150,
          textAlign: "center",
          direction: "ltr",
          opacity: interpolate(frame, [B(5) + 10, B(5) + 20], [0, 1], clamp),
        }}
      >
        <div style={{ fontSize: 84, fontWeight: 800, color: NAVY, lineHeight: 1.1 }}>Keratin Repair</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: PINK }}>Over Night Fluid • Balea Professional</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 4) ساعة الليل: 11 بالليل → 7 الصبح ----------------
const NightScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = interpolate(frame, [0, 10], [100, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const t = interpolate(frame, [8, dur - 20], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const minutes = Math.round(23 * 60 + t * 8 * 60) % (24 * 60);
  const hh = Math.floor(minutes / 60);
  const mm = Math.floor((minutes % 60) / 15) * 15;
  const h12 = ((hh + 11) % 12) + 1;
  const ampm = hh >= 12 ? "PM" : "AM";
  const sky = (a: string, b: string) => `linear-gradient(180deg, ${a} 0%, ${b} 100%)`;
  const line1 = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const line2 = spring({ frame: frame - Math.round(dur * 0.55), fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ clipPath: `inset(${enter}% 0 0 0)` }}>
      <AbsoluteFill style={{ background: sky("#12153A", "#2E347A") }} />
      <AbsoluteFill style={{ background: sky("#FFD9C2", "#FBF2F5"), opacity: t }} />
      {/* القمر بينزل والشمس بتطلع */}
      <div style={{ position: "absolute", left: 120, top: interpolate(t, [0, 0.6], [330, 1300], clamp), fontSize: 120 }}>🌙</div>
      <div
        style={{
          position: "absolute",
          right: 190,
          top: interpolate(t, [0.4, 1], [1400, 330], clamp),
          width: 170,
          height: 170,
          borderRadius: 999,
          background: "radial-gradient(circle,#FFE08A 0%,#FFB347 70%)",
          boxShadow: "0 0 80px rgba(255,179,71,0.8)",
        }}
      />
      <div style={{ position: "absolute", top: 620, left: 60, right: 150, textAlign: "center", direction: "ltr" }}>
        <div style={{ fontSize: 190, fontWeight: 800, color: t > 0.5 ? NAVY : "#FFFFFF", letterSpacing: 4, lineHeight: 1 }}>
          {h12}:{String(mm).padStart(2, "0")}
          <span style={{ fontSize: 80, marginLeft: 16 }}>{ampm}</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1000, left: 60, right: 150, direction: "rtl", textAlign: "center" }}>
        <div style={{ fontSize: 80, fontWeight: 800, color: "#FFFFFF", opacity: line1 * (1 - line2), position: "absolute", left: 0, right: 0, lineHeight: 1.25 }}>
          طول الليل بيحمي شعرك من الاحتكاك
        </div>
        <div style={{ fontSize: 80, fontWeight: 800, color: NAVY, opacity: line2, position: "absolute", left: 0, right: 0, lineHeight: 1.25 }}>
          وتصحي بشعر أنعم وأسهل في التسريح
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 5) طريقة الاستخدام: stepper على الـ beat ----------------
const HowScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 10], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const fade = interpolate(frame, [0, 8], [0, 1], clamp);
  const steps = [
    { n: "1", t: "قبل النوم", at: B(1) - B(0) },
    { n: "2", t: "على الأطوال والأطراف", at: B(3) - B(0) },
    { n: "3", t: "من غير شطف", at: B(5) - B(0) },
  ];
  const lineH = interpolate(frame, [steps[0].at, steps[2].at], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: SOFT, opacity: fade, transform: `scale(${zoom})` }}>
      <div style={{ position: "absolute", top: 240, left: 60, right: 150, direction: "rtl" }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: PINK }}>طريقة الاستخدام</div>
        <div style={{ fontSize: 88, fontWeight: 800, color: NAVY }}>3 خطوات بس</div>
      </div>
      <div style={{ position: "absolute", top: 520, right: 190, width: 8, height: 640, background: "rgba(38,44,104,0.12)", borderRadius: 9 }}>
        <div style={{ width: "100%", height: `${lineH * 100}%`, background: PINK, borderRadius: 9 }} />
      </div>
      {steps.map((s, i) => {
        const p = spring({ frame: frame - s.at, fps, config: { damping: 11, stiffness: 180 } });
        return (
          <div key={s.n} style={{ position: "absolute", top: 480 + i * 300, right: 150, display: "flex", alignItems: "center", gap: 30, direction: "rtl" }}>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 99,
                background: p > 0.05 ? PINK : "#E9D3DC",
                color: "#fff",
                fontSize: 52,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
                boxShadow: p > 0.05 ? "0 0 0 14px rgba(201,87,126,0.15)" : "none",
              }}
            >
              {s.n}
            </div>
            <div style={{ fontSize: 64, fontWeight: 800, color: NAVY, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)` }}>{s.t}</div>
          </div>
        );
      })}
      <Img
        src={staticFile(reelData.productImage)}
        style={{ position: "absolute", left: 40, top: 1080, height: 480, transform: `rotate(-14deg) translateY(${Math.sin(frame / 16) * 10}px)`, opacity: 0.95 }}
      />
    </AbsoluteFill>
  );
};

// ---------------- 6) البادجات: stamp على الـ beat ----------------
const Stamp: React.FC<{ at: number; children: React.ReactNode; rotate: number }> = ({ at, children, rotate }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 200 } });
  if (frame < at) return null;
  return (
    <div style={{ transform: `scale(${interpolate(p, [0, 1], [2.2, 1])}) rotate(${rotate}deg)`, opacity: interpolate(p, [0, 0.15], [0, 1], clamp) }}>
      {children}
    </div>
  );
};

const BadgesScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 10], [0, 140], { ...clamp, easing: Easing.out(Easing.cubic) });
  const strike = interpolate(frame, [B(1) - B(0) + 8, B(1) - B(0) + 16], [0, 100], clamp);
  const card: React.CSSProperties = {
    background: "#fff",
    borderRadius: 36,
    padding: "34px 40px",
    boxShadow: "0 20px 50px rgba(38,44,104,0.14)",
    border: `4px solid ${NAVY}`,
    textAlign: "center",
  };
  return (
    <AbsoluteFill style={{ background: "#F3E4EA", clipPath: `polygon(0 0, ${wipe}% 0, ${wipe - 40}% 100%, 0 100%)` }}>
      <div style={{ position: "absolute", top: 260, left: 60, right: 150, display: "flex", flexDirection: "column", gap: 70, alignItems: "center" }}>
        <Stamp at={B(1) - B(0)} rotate={-4}>
          <div style={card}>
            <div style={{ position: "relative", display: "inline-block", fontSize: 72, fontWeight: 800, color: "#9A9AB0", direction: "ltr" }}>
              Silicone
              <div style={{ position: "absolute", left: 0, top: "52%", height: 10, width: `${strike}%`, background: PINK, borderRadius: 9 }} />
            </div>
            <div style={{ fontSize: 64, fontWeight: 800, color: NAVY }}>من غير سيليكون</div>
          </div>
        </Stamp>
        <Stamp at={B(3) - B(0)} rotate={5}>
          <div style={{ ...card, background: NAVY, color: "#fff", borderColor: NAVY }}>
            <div style={{ fontSize: 110, fontWeight: 800, lineHeight: 1, direction: "ltr" }}>100%</div>
            <div style={{ fontSize: 64, fontWeight: 800 }}>أصلي</div>
          </div>
        </Stamp>
        <Stamp at={B(5) - B(0)} rotate={-3}>
          <div style={card}>
            <div style={{ fontSize: 64, fontWeight: 800, color: NAVY }}>من موردين موثوقين</div>
          </div>
        </Stamp>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- 7) CTA: flash + ضغطة على الزرار ----------------
const CtaScene: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flash = interpolate(frame, [0, 3, 12], [0, 1, 0], clamp);
  const prod = spring({ frame: frame - 2, fps, config: { damping: 10, stiffness: 140 } });
  const tapAt = B(3) - B(0);
  const handX = interpolate(frame, [tapAt - 20, tapAt], [900, 600], { ...clamp, easing: Easing.out(Easing.cubic) });
  const handY = interpolate(frame, [tapAt - 20, tapAt], [1700, 1290], { ...clamp, easing: Easing.out(Easing.cubic) });
  const press = interpolate(frame, [tapAt, tapAt + 4, tapAt + 10], [1, 0.9, 1], clamp);
  const ripple = interpolate(frame, [tapAt, tapAt + 22], [0, 1], clamp);
  const fadeEnd = interpolate(frame, [dur - 12, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: SOFT, opacity: fadeEnd }}>
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 + frame / 40;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 540 + Math.cos(a) * 380 - 10,
              top: 700 + Math.sin(a) * 380 - 10,
              fontSize: 34,
              opacity: 0.5 + 0.5 * Math.sin(frame / 8 + k),
              color: PINK,
            }}
          >
            ✦
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
        <Img
          src={staticFile(reelData.productImage)}
          style={{ height: 780, transform: `scale(${interpolate(prod, [0, 1], [0.5, 1]) * beatPulse(frame)})`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.2))" }}
        />
      </div>
      <div style={{ position: "absolute", top: 1100, left: 40, right: 40, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontSize: 76, fontWeight: 800, color: NAVY, whiteSpace: "nowrap" }}>اطلبيه من كوزمو ستيشن</div>
      </div>
      <div style={{ position: "absolute", top: 1250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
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
              border: `6px solid ${PINK}`,
              transform: `scale(${ripple})`,
              opacity: ripple > 0 ? 1 - ripple : 0,
            }}
          />
          <div style={{ background: PINK, color: "#fff", fontSize: 54, fontWeight: 800, padding: "24px 70px", borderRadius: 999, transform: `scale(${press})`, boxShadow: "0 18px 40px rgba(201,87,126,0.4)" }}>
            اطلبي دلوقتي ←
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1440, left: 60, right: 60, textAlign: "center", fontSize: 40, fontWeight: 700, color: NAVY, direction: "rtl" }}>
        الدفع عند الاستلام • الشحن لكل محافظات مصر
      </div>
      <div style={{ position: "absolute", left: handX, top: handY, fontSize: 110, transform: `scale(${press})`, opacity: frame > tapAt - 22 ? 1 : 0 }}>👆</div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

// ---------------- الصوت ----------------
// مؤثرات SoundKit (CC0) من assets/sfx في جذر الريبو، متنسخة في public/audio/kit
// syncMs = لحظة الضربة جوه الملف، فبنبدأ الصوت بدري بيها عشان الضربة تقع على الفريم المطلوب
type Cue = { at: number; file: string; volume: number };
const kitMeta = sfxKit as Record<string, { syncMs: number | null }>;
const k = (name: string, at: number, volume: number): Cue => ({
  at: at - Math.round(((kitMeta[name]?.syncMs ?? 0) * FPS) / 1000),
  file: `audio/kit/${name}.mp3`,
  volume,
});
const MACRO_SEAL = B(6) + Math.round((B(18) - B(6)) * 0.45);
const CUES: Cue[] = [
  // الهوك: ضربة مع كل كلمة، وriser بيوصل للانتقال، وsub drop في الانتقال
  ...[0, 1, 2, 4, 5].map((n) => k("punch-swish", B(n), 0.55)),
  k("deep-bass-thump", B(3), 0.8),
  k("reverse-impact-riser", B(6), 0.45),
  k("cinematic-sub-drop", B(6), 0.6),
  // الماكرو
  k("air-whoosh", B(6), 0.6),
  ...Array.from({ length: 7 }, (_, i) => k("bubble-pop-ui-tap", MACRO_SEAL + i * 4, 0.4)),
  k("crystal-shimmer", MACRO_SEAL + 34, 0.45),
  k("cymbal-reverse-riser", B(18), 0.35),
  // ظهور المنتج
  k("whoosh-for-whip-zoom", B(18) - 4, 0.6),
  k("explosive-impact-whoosh", B(18) + 4, 0.7),
  k("sliding-trailer-whoosh", B(20), 0.4),
  k("quick-air-whoosh", B(23), 0.35),
  // الساعة
  k("air-whoosh", B(26), 0.5),
  ...Array.from({ length: 9 }, (_, i) => k("tick-1", B(27 + i), 0.6)),
  k("glassy-shimmer", B(26) + Math.round((B(36) - B(26)) * 0.55), 0.4),
  // الخطوات
  k("quick-air-whoosh", B(36), 0.4),
  ...[1, 3, 5].map((n) => k("waterdrop-ui-click", B(36 + n), 0.7)),
  // البادجات
  k("air-whoosh", B(44), 0.45),
  ...[1, 3, 5].map((n) => k("hit-4", B(44 + n), 0.75)),
  ...[1, 3, 5].map((n) => k("deep-bass-thump", B(44 + n), 0.35)),
  k("punch-swish", B(45) + 8, 0.4),
  // CTA
  k("camera-shutter-click", B(52), 0.5),
  k("mouse-click-crisp", B(55), 0.9),
  k("uplifting-success-stinger", B(55) + 2, 0.4),
];

export const ShowcaseReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const range = (k: keyof typeof SCENES) => {
    const [a, b] = SCENES[k];
    const from = B(a);
    return { from, dur: B(b) - from + OVERLAP };
  };
  const scene = (k: keyof typeof SCENES, el: (dur: number) => React.ReactNode) => {
    const r = range(k);
    return (
      <Sequence key={k} from={r.from} durationInFrames={r.dur}>
        {el(r.dur)}
      </Sequence>
    );
  };
  const bgmVol = (f: number) => interpolate(f, [0, 6, durationInFrames - 25, durationInFrames - 1], [0, 0.14, 0.14, 0], clamp);
  const showBrand = frame >= B(6) + 12 && frame < B(52);
  return (
    <AbsoluteFill style={{ backgroundColor: SOFT, fontFamily }}>
      {reelData.audioFile ? <Audio src={staticFile(reelData.audioFile)} volume={bgmVol} /> : null}
      {CUES.map((c, i) => (
        <Sequence key={`cue${i}`} from={Math.max(0, c.at)} layout="none">
          <Audio src={staticFile(c.file)} volume={c.volume} />
        </Sequence>
      ))}

      {scene("hook", () => <HookScene />)}
      {scene("macro", (d) => <MacroScene dur={d} />)}
      {scene("reveal", (d) => <RevealScene dur={d} />)}
      {scene("night", (d) => <NightScene dur={d} />)}
      {scene("how", (d) => <HowScene dur={d} />)}
      {scene("badges", (d) => <BadgesScene dur={d} />)}
      {scene("cta", (d) => <CtaScene dur={d} />)}

      {showBrand && (
        <div style={{ position: "absolute", top: 196, left: 60, fontSize: 26, fontWeight: 800, letterSpacing: 2, color: frame < B(18) ? "rgba(255,255,255,0.8)" : NAVY, direction: "ltr" }}>
          COZMO STATION
        </div>
      )}
    </AbsoluteFill>
  );
};
