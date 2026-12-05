# Balea Professional Keratin Repair Over Night Fluid — Reels (Remotion)

3 هوكس (A/B/C) لنفس جسم الإعلان عشان اختبار ABO. المقاس 1080x1920 و30 فريم في الثانية، عربي RTL بخط Cairo.

- **Hook A**: الاحتكاك بالمخدة (زاوية الخطأ الشائع)
- **Hook B**: الكيراتين مع الببتيدات (زاوية المكون الفعال)
- **Hook C**: الأصلي متاح في مصر (زاوية الثقة)

الكلام مبني على وصف المنتج الرسمي في dm.de.

- `src/reelData.ts`: النصوص والهوكس
- `scripts/segments.json`: سكريبت الفويس أوفر (صوت مصري ar-EG-SalmaNeural)
- `public/fonts/`: خط Cairo محفوظ جوه المشروع، فالـ render مش محتاج نت
- `renders/`: نسخة v1، بموسيقى ومؤثرات ومن غير فويس

## إضافة الفويس أوفر (على جهازك)

```bash
npm install
pip install edge-tts
python scripts/make_vo.py scripts/segments.json public/vo
node scripts/build-timings.mjs   # محتاج ffmpeg
npx remotion render ProductReel-HookA out/Balea-Keratin-HookA.mp4
npx remotion render ProductReel-HookB out/Balea-Keratin-HookB.mp4
npx remotion render ProductReel-HookC out/Balea-Keratin-HookC.mp4
```

الموسيقى والمؤثرات من Mixkit (رخصة مجانية للاستخدام التجاري).
