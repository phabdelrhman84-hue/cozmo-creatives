# Cozmo Station — Remotion videos

هنا بنعمل فيديوهات Cozmo Station بالكود: Reels و TikTok وإعلانات.

## التشغيل

```bash
cd remotion
npm i                 # أول مرة بس
npx remotion studio   # معاينة في المتصفح
npx remotion render   # تصدير MP4 في فولدر out/
```

## التنظيم

- `src/Composition.tsx`: الفيديو الحالي (MyComp: طولي 1080×1920، 3 ثواني)
- `public/`: صور المنتجات واللوجو والموسيقى، وبنستخدمها بـ `staticFile("name.png")`
- فولدر `out/` مش بيترفع على GitHub. الفيديو النهائي بيتحط في فولدر بتاريخ النشر في جذر الريبو، زي فولدرات الكاروسيل (مثلًا `2026-12-10-reel-balea/`)

## قواعد

- كل الحركة بـ `useCurrentFrame()` + `interpolate()`، ومينفعش CSS animations
- الكلام المهم يبقى بعيد عن الحواف: 80px من الجناب و100px من فوق وتحت
