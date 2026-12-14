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
import { loadFont } from "@remotion/fonts";
import voData from "./voData.json";

// The Ordinary Multi-Peptide | إعلان 9:16 بصوت حقيقي + ترجمة متزامنة بالجملة
// التوقيتات من scripts/build-captions.py (تقطيع عند السكتات + توقيت تقريبي للكلمات)

export const FPS = 30;
const TAIL_MS = 700;
export type Key = "A" | "B" | "C" | "C2" | "C3" | "P1" | "P2" | "P3" | "B1" | "B2" | "B3";
type Word = { text: string; startMs: number; endMs: number };
type Page = { startMs: number; endMs: number; words: Word[] };
type Sentence = { scene: string; text: string; startMs: number; endMs: number; pages: Page[] };
type Vo = { audio: string; durationMs: number; sentences: Sentence[] };
const VO = voData as unknown as Record<Key, Vo>;

export const totalFrames = (k: Key) => {
  const ss = VO[k].sentences;
  return Math.ceil(((ss[ss.length - 1].endMs + TAIL_MS) / 1000) * FPS);
};

const fontFamily = "Cairo";
for (const subset of ["arabic", "latin"]) {
  for (const weight of ["600", "700", "800"]) {
    loadFont({ family: fontFamily, url: staticFile(`fonts/cairo-${subset}-${weight}-normal.woff2`), weight });
  }
}

const BG = "#FAF8F5";
const INK = "#2D2D2D";
const MUTED = "#6B5560";
const TEAL = "#178C85";
const PINK = "#B85C80";
const LINE = "#EBDDE3";
// مسافات الأمان: فوق 220، تحت 320، يمين 150
const SAFE = { top: 220, bottom: 320, right: 150, left: 60 };

const ms2f = (ms: number) => Math.round((ms / 1000) * FPS);
const KEYWORDS = ["أسبوعين", "غلطة", "6", "تقنيات", "الأصلي", "تعاينيه", "الاستمرار", "أصلي", "المعاينة", "أكثف",
  "بفرق", "أغلى", "تجارب", "خطوة", "واحدة", "إزازة", "دقيقة", "محتارة", "تقليد", "عاينيه", "910"];
const isKey = (t: string) => KEYWORDS.includes(t.replace(/[.،:؟]+$/, ""));
const RED = "#C0392B";

// الكلمات الإنجليزية جوه جملة عربي بتتعزل عشان الترتيب ما يتلخبطش
const W: React.FC<{ t: string; style?: React.CSSProperties }> = ({ t, style }) => {
  const latin = /[A-Za-z]/.test(t);
  return (
    <span style={{ unicodeBidi: "isolate", direction: latin ? "ltr" : "rtl", display: "inline-block", ...style }}>{t}</span>
  );
};

const pop = (frame: number, fps: number, delay = 0, damping = 13) =>
  spring({ frame: frame - delay, fps, config: { damping, stiffness: 180, mass: 0.7 } });

// ---------- صورة المنتج (خلفيتها بيضا: multiply على الكريمي) ----------
const Product: React.FC<{ h: number; x?: number; y: number; zoomFrom?: number; zoomTo?: number; dur: number; delay?: number }> = ({
  h, x = 540, y, zoomFrom = 1, zoomTo = 1.06, dur, delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay, 16);
  const z = interpolate(frame, [0, dur], [zoomFrom, zoomTo], { extrapolateRight: "clamp" });
  return (
    <Img
      src={staticFile("images/ordinary.png")}
      style={{
        position: "absolute",
        height: Math.round(h * 0.85),
        left: x,
        top: y,
        transform: `translate(-50%, 0) scale(${z * (0.85 + 0.15 * p)})`,
        transformOrigin: "50% 60%",
        opacity: p,
        filter: "drop-shadow(0 30px 40px rgba(80,40,60,0.18))",
      }}
    />
  );
};

const Title: React.FC<{ children: React.ReactNode; sub?: React.ReactNode; top?: number; size?: number }> = ({
  children, sub, top = SAFE.top + 40, size = 84,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 2);
  return (
    <div
      style={{
        position: "absolute", top, left: SAFE.left, right: SAFE.right, textAlign: "center", direction: "rtl",
        opacity: p, transform: `translateY(${(1 - p) * 40}px)`,
      }}
    >
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.25, color: INK }}>{children}</div>
      {sub ? <div style={{ fontSize: 40, fontWeight: 600, color: MUTED, marginTop: 14 }}>{sub}</div> : null}
    </div>
  );
};

const Pill: React.FC<{ t: string; delay: number; style: React.CSSProperties }> = ({ t, delay, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay, 10);
  return (
    <div
      style={{
        position: "absolute", background: "#fff", border: `3px solid ${LINE}`, borderRadius: 999, padding: "14px 30px",
        fontSize: 38, fontWeight: 700, color: INK, direction: "ltr", whiteSpace: "nowrap",
        boxShadow: "0 10px 30px rgba(184,92,128,0.12)", opacity: p, transform: `scale(${0.5 + 0.5 * p})`, ...style,
      }}
    >
      {t}
    </div>
  );
};

const Check: React.FC<{ t: React.ReactNode; delay: number }> = ({ t, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
      <div style={{ flex: "0 0 76px", height: 76, borderRadius: "50%", background: TEAL, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800 }}>✓</div>
      <div style={{ fontSize: 50, fontWeight: 700, color: INK }}>{t}</div>
    </div>
  );
};

// ---------- المشاهد ----------
type SceneProps = { s: Sentence; durF: number; hook: Key };

const HOOK_BADGE: Record<Key, { t: string; c: string }> = {
  A: { t: "✕ غلطة شائعة", c: RED },
  B: { t: "6 تقنيات", c: TEAL },
  C: { t: "✓ أصلي + معاينة", c: TEAL },
  C2: { t: "✓ عاينيه قبل ما تدفعي", c: TEAL },
  C3: { t: "60 مل · 910 جنيه", c: PINK },
  P1: { t: "جرّبتي كتير؟", c: PINK },
  P2: { t: "✕ أغلى غلطة", c: RED },
  P3: { t: "أصلي ولا تقليد؟", c: RED },
  B1: { t: "قبل ← بعد", c: TEAL },
  B2: { t: "قبل ← بعد", c: TEAL },
  B3: { t: "قبل ← بعد", c: TEAL },
};

const HookScene: React.FC<SceneProps> = ({ s, durF, hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = s.pages.flatMap((p) => p.words);
  const badge = HOOK_BADGE[hook];
  const bp = pop(frame, fps, 0, 11);
  const nChars = words.reduce((a, w) => a + w.text.length, 0);
  const size = nChars > 52 ? 70 : nChars > 40 ? 78 : 86;
  const red = hook === "A" || hook === "P2" || hook === "P3";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: SAFE.top + 10, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: badge.c, color: "#fff", fontSize: 42, fontWeight: 800, padding: "12px 36px", borderRadius: 999, direction: "rtl", transform: `scale(${bp})` }}>{badge.t}</div>
      </div>
      <div style={{ position: "absolute", top: SAFE.top + 130, left: SAFE.left + 10, right: SAFE.right - 30, direction: "rtl", textAlign: "center", fontSize: size, fontWeight: 800, lineHeight: 1.32, color: INK }}>
        {words.map((w, i) => {
          const f = ms2f(w.startMs - s.startMs) - 2;
          const p = pop(frame, fps, f, 14);
          const key = isKey(w.text);
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
              <W t={w.text} style={{ color: key ? (red ? RED : PINK) : /[A-Za-z]/.test(w.text) ? TEAL : INK }} />
            </span>
          );
        })}
      </div>
      <Product h={nChars > 52 ? 680 : 760} y={nChars > 52 ? 960 : 880} dur={durF} delay={6} zoomFrom={1} zoomTo={1.08} />
    </AbsoluteFill>
  );
};

const IntroScene: React.FC<SceneProps> = ({ durF }) => (
  <AbsoluteFill>
    <Title sub={<W t="Multi-Peptide Serum for Hair Density" style={{ fontSize: 38 }} />}>
      سيروم <W t="The Ordinary" style={{ color: TEAL }} /> للكثافة
    </Title>
    <Product h={960} y={660} dur={durF} zoomFrom={1} zoomTo={1.08} />
  </AbsoluteFill>
);

const IngredientsScene: React.FC<SceneProps> = ({ s, durF }) => {
  const names = ["Redensyl™", "Procapil™", "Capixyl™", "Baicapil™", "AnaGain™", "Caffeine"];
  const step = Math.max(6, Math.floor((durF * 0.6) / names.length));
  return (
    <AbsoluteFill>
      <Title size={64} sub="بتدعم كثافة ومظهر الشعر">ببتيدات + <span style={{ color: TEAL }}>مستخلصات نباتية</span></Title>
      <Product h={720} y={640} dur={durF} zoomFrom={1} zoomTo={1.05} />
      {names.map((n, i) => {
        const right = i % 2 === 0;
        const row = Math.floor(i / 2);
        return (
          <Pill key={n} t={n} delay={8 + i * step} style={{ top: 700 + row * 170, ...(right ? { right: SAFE.right - 40 } : { left: SAFE.left }) }} />
        );
      })}
    </AbsoluteFill>
  );
};

const HowtoScene: React.FC<SceneProps> = ({ durF }) => {
  const steps = [
    ["1", "فروة راس ناشفة", "بالليل قبل النوم"],
    ["2", "كام نقطة بالقطّارة", "ودلّكي دقيقة"],
    ["3", "من غير شطف", "مرة واحدة كل يوم"],
  ];
  const step = Math.floor((durF * 0.7) / 3);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Title sub="روتين بسيط كل ليلة">تستخدميه <span style={{ color: TEAL }}>إزاي؟</span></Title>
      <div style={{ position: "absolute", top: 640, right: SAFE.right - 40, left: SAFE.left + 20, display: "flex", flexDirection: "column", gap: 40, direction: "rtl" }}>
        {steps.map(([n, t, d], i) => {
          const p = pop(frame, fps, 4 + i * step, 13);
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 30, background: "#fff", border: `3px solid ${LINE}`, borderRadius: 34, padding: "28px 34px", opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
              <div style={{ flex: "0 0 104px", height: 104, borderRadius: "50%", background: PINK, color: "#fff", fontSize: 58, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
              <div>
                <div style={{ fontSize: 52, fontWeight: 800, color: INK }}>{t}</div>
                <div style={{ fontSize: 38, fontWeight: 600, color: MUTED }}>{d}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const ConsistencyScene: React.FC<SceneProps> = ({ durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const days = 7;
  return (
    <AbsoluteFill>
      <Title sub="الفرق بيبان مع الوقت، مش من أول أسبوع">السر في <span style={{ color: PINK }}>الاستمرار</span></Title>
      <div style={{ position: "absolute", top: 700, left: SAFE.left + 20, right: SAFE.right - 30, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
        {Array.from({ length: days }).map((_, i) => {
          const p = pop(frame, fps, 6 + i * Math.floor((durF * 0.55) / days), 12);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ width: 104, height: 104, borderRadius: 26, border: `4px solid ${p > 0.5 ? TEAL : LINE}`, background: p > 0.5 ? TEAL : "#fff", color: "#fff", fontSize: 56, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.8 + 0.2 * p})` }}>
                {p > 0.5 ? "✓" : ""}
              </div>
              <div style={{ fontSize: 30, fontWeight: 700, color: MUTED }}>ليلة {i + 1}</div>
            </div>
          );
        })}
      </div>
      <Product h={560} y={920} dur={durF} delay={10} zoomFrom={1} zoomTo={1.04} />
    </AbsoluteFill>
  );
};

const TrustScene: React.FC<SceneProps> = ({ durF }) => {
  const step = Math.floor((durF * 0.65) / 3);
  return (
    <AbsoluteFill>
      <Title>من <span style={{ color: PINK }}>Cozmo Station</span></Title>
      <div style={{ position: "absolute", top: 520, right: SAFE.right - 30, left: SAFE.left + 20, display: "flex", flexDirection: "column", gap: 48, direction: "rtl" }}>
        <Check t="أصلي من موردين موثوقين" delay={4} />
        <Check t="الدفع عند الاستلام بعد المعاينة" delay={4 + step} />
        <Check t="شحن مجاني لكل المحافظات" delay={4 + 2 * step} />
      </div>
      <Product h={520} y={960} dur={durF} delay={8} zoomFrom={1} zoomTo={1.05} />
    </AbsoluteFill>
  );
};

const CtaScene: React.FC<SceneProps> = ({ durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = pop(frame, fps, 4, 12);
  const p2 = pop(frame, fps, 9, 12);
  const pulse = 1 + 0.04 * Math.sin((frame / fps) * Math.PI * 2.2);
  const btn = pop(frame, fps, 12, 10);
  return (
    <AbsoluteFill>
      <Img src={staticFile("images/logo.png")} style={{ position: "absolute", top: SAFE.top + 10, left: "50%", height: 120, transform: "translateX(-50%)" }} />
      <Title top={SAFE.top + 160} size={80}>اطلبيه <span style={{ color: TEAL }}>الأصلي</span> دلوقتي</Title>
      <Product h={640} x={330} y={560} dur={durF} zoomFrom={1} zoomTo={1.04} />
      <div style={{ position: "absolute", top: 600, right: SAFE.right - 40, width: 400, display: "flex", flexDirection: "column", gap: 26, direction: "rtl" }}>
        <div style={{ background: TEAL, color: "#fff", borderRadius: 30, padding: "22px 10px", textAlign: "center", opacity: p1, transform: `scale(${0.7 + 0.3 * p1})` }}>
          <div style={{ fontSize: 36, fontWeight: 700 }}>60 مل · الأوفر</div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.3 }}>910 <span style={{ fontSize: 40 }}>جنيه</span></div>
        </div>
        <div style={{ background: "#fff", border: `3px solid ${LINE}`, borderRadius: 30, padding: "18px 10px", textAlign: "center", opacity: p2, transform: `scale(${0.7 + 0.3 * p2})` }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: MUTED }}>30 مل</div>
          <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.3, color: INK }}>660 <span style={{ fontSize: 34 }}>جنيه</span></div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1290, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: PINK, color: "#fff", fontSize: 54, fontWeight: 800, padding: "22px 64px", borderRadius: 999, direction: "rtl", opacity: btn, transform: `scale(${btn * pulse})`, boxShadow: "0 16px 40px rgba(184,92,128,0.35)" }}>
          الدفع عند الاستلام · شحن مجاني
        </div>
      </div>
    </AbsoluteFill>
  );
};


const Cross: React.FC<{ t: React.ReactNode; delay: number }> = ({ t, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
      <div style={{ flex: "0 0 76px", height: 76, borderRadius: "50%", background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800 }}>✕</div>
      <div style={{ fontSize: 50, fontWeight: 700, color: INK }}>{t}</div>
    </div>
  );
};

// إزايز عامة من غير براند: بتتهز وتبهت (التجارب الكتير)
const BOTTLE_COLORS = ["#D9C9D1", "#C7D9D6", "#E6D6C3", "#D2D2E6", "#E3C9C9", "#CFE0C8"];
const Clutter: React.FC<{ n: number; top: number; fadeFrom?: number; durF: number }> = ({ n, top, fadeFrom, durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const width = 1080 - SAFE.left - SAFE.right;
  return (
    <div style={{ position: "absolute", top, left: SAFE.left, width, height: 330 }}>
      {Array.from({ length: n }).map((_, i) => {
        const p = pop(frame, fps, 2 + i * 3, 11);
        const out = fadeFrom === undefined ? 1 : interpolate(frame, [fadeFrom + i * Math.floor(durF * 0.08), fadeFrom + i * Math.floor(durF * 0.08) + 8], [1, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const h = 210 + ((i * 53) % 100);
        const w = 92 + ((i * 37) % 40);
        const rot = Math.sin(frame / 6 + i) * 4 + (i % 2 ? 6 : -5);
        const x = (width / n) * i + (width / n - w) / 2;
        return (
          <div key={i} style={{ position: "absolute", left: x, bottom: 0, width: w, height: h, opacity: p * out, transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * p})`, transformOrigin: "50% 100%" }}>
            <div style={{ width: w * 0.42, height: 46, margin: "0 auto", background: "#8E7F86", borderRadius: "10px 10px 4px 4px" }} />
            <div style={{ width: "100%", height: h - 46, background: BOTTLE_COLORS[i % BOTTLE_COLORS.length], borderRadius: 22, border: `3px solid rgba(45,45,45,0.08)` }} />
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ t: string; c: string; top?: number }> = ({ t, c, top = SAFE.top + 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0, 11);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: c, color: "#fff", fontSize: 46, fontWeight: 800, padding: "10px 44px", borderRadius: 999, direction: "rtl", transform: `scale(${p})` }}>{t}</div>
    </div>
  );
};

const PainScene: React.FC<SceneProps> = ({ durF }) => {
  const step = Math.floor((durF * 0.6) / 3);
  return (
    <AbsoluteFill>
      <Title top={SAFE.top + 30}>والنتيجة<span style={{ color: RED }}>؟</span></Title>
      <Clutter n={5} top={420} fadeFrom={Math.floor(durF * 0.25)} durF={durF} />
      <div style={{ position: "absolute", top: 860, right: SAFE.right - 30, left: SAFE.left + 20, display: "flex", flexDirection: "column", gap: 44, direction: "rtl" }}>
        <Cross t="فلوس بتروح" delay={Math.floor(durF * 0.12)} />
        <Cross t="روتين بيتغيّر كل شهر" delay={Math.floor(durF * 0.12) + step} />
        <Cross t="أصلي ولا تقليد؟" delay={Math.floor(durF * 0.12) + 2 * step} />
      </div>
    </AbsoluteFill>
  );
};

const BeforeScene: React.FC<SceneProps> = ({ durF }) => {
  const step = Math.floor((durF * 0.5) / 2);
  return (
    <AbsoluteFill>
      <Tag t="قبل" c="#8E7F86" />
      <Title top={SAFE.top + 130} size={76}>كل شهر <span style={{ color: RED }}>منتج جديد</span></Title>
      <Clutter n={6} top={500} durF={durF} />
      <div style={{ position: "absolute", top: 940, right: SAFE.right - 30, left: SAFE.left + 20, display: "flex", flexDirection: "column", gap: 44, direction: "rtl" }}>
        <Cross t="فلوس بتروح" delay={Math.floor(durF * 0.25)} />
        <Cross t="روتين عمره ما ثبت" delay={Math.floor(durF * 0.25) + step} />
      </div>
    </AbsoluteFill>
  );
};

const AfterScene: React.FC<SceneProps> = ({ durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shelf = pop(frame, fps, 4, 14);
  return (
    <AbsoluteFill>
      <Tag t="بعد" c={TEAL} />
      <Title top={SAFE.top + 130} size={76}>خطوة <span style={{ color: TEAL }}>واحدة</span> كل ليلة</Title>
      <Product h={620} y={470} dur={durF} delay={4} zoomFrom={1} zoomTo={1.05} />
      <div style={{ position: "absolute", top: 1000, left: 240, right: 240, height: 14, borderRadius: 7, background: LINE, transform: `scaleX(${shelf})` }} />
      <div style={{ position: "absolute", top: 1070, right: SAFE.right - 30, left: SAFE.left + 20, display: "flex", justifyContent: "center", direction: "rtl" }}>
        <Check t="ومتطمنة إنه أصلي" delay={Math.floor(durF * 0.45)} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: HookScene, intro: IntroScene, ingredients: IngredientsScene, howto: HowtoScene,
  consistency: ConsistencyScene, trust: TrustScene, cta: CtaScene,
  pain: PainScene, before: BeforeScene, after: AfterScene,
};

// ---------- الترجمة المتزامنة (كل الجمل ما عدا الهوك والـ CTA) ----------
const Captions: React.FC<{ vo: Vo }> = ({ vo }) => {
  const frame = useCurrentFrame();
  const ms = (frame / FPS) * 1000;
  const pages = vo.sentences.filter((s) => s.scene !== "hook" && s.scene !== "cta").flatMap((s) => s.pages);
  const page = pages.find((p, i) => ms >= p.startMs - 60 && ms < (pages[i + 1]?.startMs ?? p.endMs + 400) - 60);
  if (!page) return null;
  const local = ms2f(ms - page.startMs + 60);
  const enter = spring({ frame: local, fps: FPS, config: { damping: 16, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", bottom: SAFE.bottom + 50, left: SAFE.left, right: SAFE.right - 40, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(45,45,45,0.92)", borderRadius: 26, padding: "16px 30px", direction: "rtl", textAlign: "center", fontSize: 54, fontWeight: 800, lineHeight: 1.35, opacity: enter, transform: `translateY(${(1 - enter) * 24}px)` }}>
        {page.words.map((w, i) => {
          const on = ms >= w.startMs - 40;
          return (
            <span key={i} style={{ margin: "0 7px", display: "inline-block" }}>
              <W t={w.text} style={{ color: on ? "#FFD7E6" : "rgba(255,255,255,0.55)" }} />
            </span>
          );
        })}
      </div>
    </div>
  );
};

const SFX: Record<string, string> = {
  intro: "audio/sfx/swoosh-quick.mp3",
  ingredients: "audio/sfx/swoosh-quick.mp3",
  howto: "audio/sfx/swoosh-quick.mp3",
  consistency: "audio/sfx/swoosh-quick.mp3",
  trust: "audio/sfx/swoosh-quick.mp3",
  pain: "audio/sfx/swoosh-quick.mp3",
  before: "audio/sfx/swoosh-quick.mp3",
  after: "audio/sfx/shimmer-sparkle-sweep.mp3",
  cta: "audio/kit/uplifting-success-stinger.mp3",
};

export type ReelProps = { hook: Key };

export const Reel: React.FC<ReelProps> = ({ hook }) => {
  const vo = VO[hook];
  const total = totalFrames(hook);
  const sents = vo.sentences;
  return (
    <AbsoluteFill style={{ background: BG, fontFamily }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%, #FFFFFF 0%, #FAF8F5 45%, #F3E9EE 100%)" }} />
      {sents.map((s, i) => {
        const from = i === 0 ? 0 : ms2f(s.startMs) - 3;
        const to = i === sents.length - 1 ? total : ms2f(sents[i + 1].startMs) - 3;
        const durF = to - from;
        const Scene = SCENES[s.scene];
        return (
          <Sequence key={i} from={from} durationInFrames={durF} name={s.scene}>
            <SceneWrap durF={durF} first={i === 0}>
              <Scene s={s} durF={durF} hook={hook} />
            </SceneWrap>
            {SFX[s.scene] ? <Audio src={staticFile(SFX[s.scene])} volume={s.scene === "cta" ? 0.35 : 0.25} /> : null}
          </Sequence>
        );
      })}
      <Captions vo={vo} />
      <Audio src={staticFile(vo.audio)} />
      <Audio src={staticFile("audio/bgm.mp3")} volume={(f) => interpolate(f, [0, 15, total - 20, total], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

const SceneWrap: React.FC<{ durF: number; first: boolean; children: React.ReactNode }> = ({ durF, first, children }) => {
  const frame = useCurrentFrame();
  const inP = first ? 1 : interpolate(frame, [0, 7], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const outP = interpolate(frame, [durF - 5, durF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: Math.min(inP, outP + (frame < durF - 5 ? 1 : 0)), transform: `translateX(${(1 - inP) * -70}px)` }}>
      {children}
    </AbsoluteFill>
  );
};
