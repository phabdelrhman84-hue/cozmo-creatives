export interface SceneItem {
  id: string;
  headline: string;
  subtext?: string;
  durationInSeconds: number;
  isHook?: boolean;
  isCta?: boolean;
}

export interface ReelConfig {
  brandName: string;
  productImage: string; // المسار جوه فولدر public
  audioFile?: string; // اختياري: سيبه "" لو هتجرب من غير صوت
  badgeText: string;
  accentColor: string;
  bgColor: string;
  // البريف: 3 هوكس مختلفة لنفس جسم الإعلان (لاختبار ABO)
  hooks: [SceneItem, SceneItem, SceneItem];
  bodyScenes: SceneItem[];
}

export const reelData: ReelConfig = {
  brandName: "COZMO STATION",
  productImage: "images/anua-niacinamide-txa.png", // Anua Niacinamide 10 + TXA 4 Serum 30ml (خلفية شفافة)
  audioFile: "audio/bgm.mp3", // موسيقى خلفية (Mixkit: House Vibez)، الفويس أوفر في public/vo
  badgeText: "أصلي 100% • الدفع عند الاستلام",
  accentColor: "#1E3A34", // أخضر زمردي هادي
  bgColor: "#F6F4EF", // أوف وايت دافي

  hooks: [
    {
      // زاوية المكون الفعال
      id: "hook-a-ingredient",
      headline: "ليه الكوريين بيحطوا النياسيناميد والـ TXA مع بعض في سيروم واحد؟",
      subtext: "المكونين دول بيكملوا بعض 👇",
      durationInSeconds: 3.5,
      isHook: true,
    },
    {
      // زاوية الخطأ الشائع
      id: "hook-b-mistake",
      headline: "لو بتحطي سيروم النياسيناميد غلط، إنتي تقريباً بتضيعي نص مفعوله",
      subtext: "الطريقة الصح في الفيديو 👇",
      durationInSeconds: 3.5,
      isHook: true,
    },
    {
      // زاوية الثقة والاختيار الذكي
      id: "hook-c-trust",
      headline: "أخيراً سيروم Anua نياسيناميد 10 + TXA 4 الأصلي متاح في مصر",
      subtext: "أصلي 100% من موردين موثوقين 👇",
      durationInSeconds: 3.5,
      isHook: true,
    },
  ],

  bodyScenes: [
    {
      id: "ingredient",
      headline: "المكون الأساسي: نياسيناميد 10% + TXA 4%",
      subtext: "الـ TXA هو ترانيكساميك أسيد، والاتنين بيساعدوا على توحيد مظهر لون البشرة مع الاستمرار",
      durationInSeconds: 4,
    },
    {
      id: "benefit",
      headline: "بيساعد على تقليل مظهر البقع الداكنة",
      subtext: "والنياسيناميد بيدعم حاجز البشرة ويوازن مظهر المسام",
      durationInSeconds: 4,
    },
    {
      id: "how-to-use",
      headline: "2 لـ 3 نقط على بشرة نضيفة قبل المرطب",
      subtext: "والصن بلوك الصبح أساسي معاه عشان تحافظي على النتيجة",
      durationInSeconds: 4,
    },
    {
      id: "trust",
      headline: "سيروم كوري أصلي من موردين موثوقين",
      subtext: "Anua • 30 مل • قوام خفيف مش بيلزق",
      durationInSeconds: 4,
    },
    {
      id: "cta",
      headline: "اطلبيه دلوقتي من كوزمو ستيشن",
      subtext: "الدفع عند الاستلام • الشحن لكل محافظات مصر • اللينك تحت الفيديو",
      durationInSeconds: 4.5,
      isCta: true,
    },
  ],
};

export const getScenes = (hookIndex: number): SceneItem[] => [
  reelData.hooks[hookIndex] ?? reelData.hooks[0],
  ...reelData.bodyScenes,
];
