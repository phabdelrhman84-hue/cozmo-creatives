# cozmo-creatives

الكريتيف الخاص بـ Cozmo Station: الكاروسيل وريلز Remotion.

- `YYYY-MM-DD-*/`: صور الكاروسيل بتاريخ النشر
- `reels/<اسم-الريل>/`: مشاريع ريلز Remotion، والفيديوهات النهائية في `renders/`
- `assets/sfx/`: مكتبة مؤثرات صوتية مشتركة (CC0)

## الفويس أوفر والـ render أوتوماتيك

1. افتح الريبو على GitHub ← تبويب **Actions** ← **Reel voice-over + render**
2. اضغط **Run workflow** واكتب اسم فولدر الريل (مثلًا `balea-keratin-overnight`)
3. سيب خانة compositions فاضية عشان يعمل render لكل النسخ، أو اكتب أسماء معينة
4. بعد حوالي 5–15 دقيقة، الفيديوهات بالفويس بتترفع لوحدها في `reels/<اسم-الريل>/renders/`

الصوت بيتولّد من `scripts/segments.json` جوه فولدر الريل (صوت مصري ar-EG-SalmaNeural).
