# مكتبة المؤثرات الصوتية (مشتركة لكل الريلز)

32 مؤثر صوتي مختارين من [SoundKit by Soundza](https://github.com/soundza/soundkit).
الرخصة **CC0 1.0**: مسموح أي استخدام، والتجاري كمان، ومن غير ذكر المصدر.

- `manifest.json` فيه لكل صوت مدته (`durationMs`) ولحظة الذروة جوه الملف (`syncMs`)، ومتقاسة بالـ RMS (القيم الأصلية بتاعة المكتبة كانت غلط في أصوات كتير، ومحفوظة في `syncMsOriginal`)، وآخر لحظة مسموعة (`audibleEndMs`).
  عشان الضربة تقع على فريم معين، ابدأ الصوت بدري بالمدة دي.
- عشان تستخدم صوت في ريل، انسخه لفولدر `public/audio/kit/` في مشروع الريل (Remotion بيقرأ من `public` بس).

| النوع | الأصوات |
|---|---|
| Whoosh / انتقالات | air-whoosh, whoosh-for-whip-zoom, quick-air-whoosh, sliding-trailer-whoosh, big-whoosh-swipe, punch-swish |
| Impact / Boom | cinematic-sub-drop, deep-bass-thump, distant-bass-boom, explosive-impact-whoosh, hit-4 |
| Riser | reverse-impact-riser, cymbal-reverse-riser, airy-shimmer-riser, fast-ascend-riser |
| Click / Tick / Tap | tick-1, crisp-block-click, soft-ui-tap, mouse-click-crisp, finger-snap, camera-shutter-click |
| Pop | bubble-pop-ui-tap, short-pop, cartoon-pop-up-appearance |
| Shimmer / لمعة | magical-sparkle-shimmer, crystal-shimmer, sparkle-shimmer, glassy-shimmer |
| ماية / قطرة | waterdrop-ui-click, drop-1 |
| نجاح / CTA | uplifting-success-stinger, glockenspiel-success-chime |
