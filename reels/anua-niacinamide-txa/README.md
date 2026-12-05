# Anua Niacinamide 10 + TXA 4 — Reels (Remotion)

3 hooks (A/B/C) لنفس جسم الإعلان لاختبار ABO. 1080x1920 @30fps، عربي RTL بخط Cairo.

- `src/reelData.ts` النصوص والهوكس
- `scripts/segments.json` سكريبت الفويس أوفر (صوت مصري ar-EG-SalmaNeural)
- `scripts/make_vo.py` بيولّد ملفات الفويس في `public/vo/` (`pip install edge-tts`)
- `scripts/build-timings.mjs` بيقيس مدة كل ملف فويس ويظبط مدة المشاهد عليه
- `renders/` الفيديوهات: v1 (من غير فويس) + مسودة v2 بالمونتاج الجديد

```bash
npm install
python scripts/make_vo.py scripts/segments.json public/vo
node scripts/build-timings.mjs
npx remotion render ProductReel-HookA out/Anua-HookA.mp4
npx remotion render ProductReel-HookA out/Anua-HookA-nobgm.mp4 --props='{"hookIndex":0,"bgm":false}'
```

الموسيقى والمؤثرات من Mixkit (رخصة مجانية للاستخدام التجاري).
