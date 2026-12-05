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
  // 3 هوكس مختلفة لنفس جسم الإعلان (لاختبار ABO)
  hooks: [SceneItem, SceneItem, SceneItem];
  bodyScenes: SceneItem[];
}

// الكلام كله مبني على وصف المنتج الرسمي في dm (ألمانيا):
// حماية من الاحتكاك وقت النوم، كيراتين + ببتيدات، بيقفل الأطراف المتضررة،
// بيحمي من التقصف الجديد ويقلل التكسر، بيخلي الشعر أنعم وأقوى ولامع، من غير سيليكون
export const reelData: ReelConfig = {
  brandName: "COZMO STATION",
  productImage: "images/balea-keratin-overnight.png", // Balea Professional Keratin Repair Over Night Fluid 100ml (خلفية شفافة)
  audioFile: "audio/bgm.mp3",
  badgeText: "أصلي 100% • الدفع عند الاستلام",
  accentColor: "#262C68", // كحلي زي علبة Balea Professional
  bgColor: "#FBF2F5", // وردي فاتح هادي

  hooks: [
    {
      // زاوية الخطأ الشائع: المخدة
      id: "hook-a-pillow",
      headline: "شعرك بيتقصف وإنتي نايمة… والسبب الاحتكاك بالمخدة",
      subtext: "فيه خطوة صغيرة قبل النوم بتفرق 👇",
      durationInSeconds: 3.5,
      isHook: true,
    },
    {
      // زاوية المكون الفعال
      id: "hook-b-keratin",
      headline: "ليه الكيراتين مع الببتيدات مهمين للشعر المتقصف؟",
      subtext: "الإجابة في 20 ثانية 👇",
      durationInSeconds: 3.5,
      isHook: true,
    },
    {
      // زاوية الثقة والاختيار الذكي
      id: "hook-c-trust",
      headline: "فلويد الليل من Balea Professional الأصلي متاح في مصر",
      subtext: "ألماني أصلي 100% من موردين موثوقين 👇",
      durationInSeconds: 3.5,
      isHook: true,
    },
  ],

  bodyScenes: [
    {
      id: "ingredient",
      headline: "تركيبة فيها كيراتين وببتيدات",
      subtext: "بتدخل جوه تركيب الشعرة وبتساعد تنعّم الأماكن المسامية",
      durationInSeconds: 4,
    },
    {
      id: "benefit",
      headline: "بيقفل الأطراف المتضررة ويقلل التكسر",
      subtext: "وبيحمي الشعر من التقصف الجديد ومن الاحتكاك وقت النوم",
      durationInSeconds: 4,
    },
    {
      id: "how-to-use",
      headline: "على الأطوال والأطراف قبل النوم",
      subtext: "من غير شطف، وتصحي بشعر أنعم وأسهل في التسريح",
      durationInSeconds: 4,
    },
    {
      id: "trust",
      headline: "ألماني أصلي من موردين موثوقين",
      subtext: "Balea Professional • 100 مل • من غير سيليكون",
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
