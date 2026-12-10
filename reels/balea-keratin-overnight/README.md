# Balea Professional Keratin Repair Over Night Fluid — Reels (Remotion)

3 هوكس (A/B/C) لنفس جسم الإعلان عشان اختبار ABO. المقاس 1080x1920 و30 فريم في الثانية، عربي RTL بخط Cairo.

- **Hook A**: الاحتكاك بالمخدة (زاوية الخطأ الشائع)
- **Hook B**: الكيراتين مع الببتيدات (زاوية المكون الفعال)
- **Hook C**: الأصلي متاح في مصر (زاوية الثقة)

الكلام مبني على وصف المنتج الرسمي في dm.de.

- `src/reelData.ts`: النصوص والهوكس
- `scripts/segments.json`: سكريبت الفويس أوفر (صوت مصري ar-EG-SalmaNeural)
- `public/fonts/`: خط Cairo محفوظ جوه المشروع، فالـ render مش محتاج نت
- `renders/`: فيديوهات v1 وv2، بموسيقى ومؤثرات ومن غير فويس

## النسختين

- **v1** (`ProductReel-HookA/B/C`): المنتج في النص وكروت نص ثابتة
- **v2** (`ProductReelV2-HookA/B/C`): هوك بصري (شعر على المخدة بالليل) وكلام كبير بيظهر كلمة كلمة، وبعده منتج أكبر وترجمة متزامنة مع الفويس (`src/captions.ts`)، وفي مشهد طريقة الاستخدام نقط الفلويد بتنزل على أطراف الشعر

- **Showcase** (`Showcase`): فيديو واحد بأفكار حركة وصوت جديدة. القطعات على الـ beat بتاع الموسيقى (123 BPM)، والانتقالات مختلفة (iris, whip pan, wipe, zoom-through, flash)، وفيه مشهد ماكرو لشعرة وساعة الليل وstepper وstamps وضغطة على زرار. المؤثرات الصوتية متولّدة بـ ffmpeg في `public/audio/gen/`.

## إضافة الفويس أوفر (على جهازك)

```bash
npm install
pip install edge-tts
python scripts/make_vo.py scripts/segments.json public/vo
node scripts/build-timings.mjs   # محتاج ffmpeg
npx remotion render ProductReel-HookA out/Balea-Keratin-HookA.mp4
npx remotion render ProductReel-HookB out/Balea-Keratin-HookB.mp4
npx remotion render ProductReel-HookC out/Balea-Keratin-HookC.mp4
npx remotion render ProductReelV2-HookA out/Balea-Keratin-v2-HookA.mp4   # وكده لـ B وC
```

الموسيقى والمؤثرات من Mixkit (رخصة مجانية للاستخدام التجاري).

## الفويس المتسجل (ديسمبر 2026)
الفويس اتسجل بصوت حقيقي، كل هوك في ملف كامل، واتقسم على المشاهد في `public/vo-recorded/{a,b,c}/`.
الفيديوهات النهائية: `renders/Balea-Keratin-VO-HookA/B/C.mp4`.
عشان تعيد الـ render لهوك: انسخ ملفات الفولدر بتاعه في `public/vo/` ← `node scripts/build-timings.mjs` ← `npx remotion render ProductReelV2-HookX`.
الـ workflow بتاع GitHub بيولّد صوت آلي، فما تستخدموش للفيديوهات دي.
