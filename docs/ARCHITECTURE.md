# المعمارية

## الطبقات

| الطبقة     | المسؤولية                                                             | تعتمد على                      |
| ---------- | --------------------------------------------------------------------- | ------------------------------ |
| `engine`   | حالة اللعبة `S`، الفيزياء، التصادم، توليد العقبات والنجوم، الجزيئات   | لا شيء                         |
| `platform` | WebAudio، الاهتزاز، `localStorage` الآمن                              | engine (قراءة فقط)             |
| `view`     | الرسم على canvas: مشهد، sprites، بورتريه ناوي، بطاقة المشاركة، glyphs | engine, platform               |
| `ui`       | DOM: HUD، overlay، toast، bubble، modal المشاركة، input               | engine, platform, view, design |
| `app`      | `flow` (بدء/إيقاف/استكمال/نهاية) و`loop` (rAF + auto-pause)           | الكل                           |
| `main.js`  | التوصيل: ينشئ الـ ctx ويسجّل hooks                                    | الكل                           |

المحرك بيطلب أي تأثير خارجي (صوت، تحديث HUD، قفز، نهاية اللعبة) عبر `initUpdate(hooks)` ولذلك بيتختبر في Node بدون متصفح.

## التحميل والبناء

- ES modules بمسارات نسبية، من غير importmap ولا `?v=`.
- `scripts/build.mjs`: ينسخ `src` و`public` إلى `dist`، يدمج `@import` في `app.css`، ويحقن في `sw.js` قائمة الملفات وإصدار (hash للمحتوى).
- `sw.js`: precache لكل الملفات، cache-first، تنظيف الإصدارات القديمة، و`?sw=off` يوقف التسجيل للتطوير.
- بدون تخزين مفاتيح خارج `src/config.js`: `nawy.best.v14` و`nawy.muted.v14` (نفس المفاتيح القديمة، فالرقم القياسي يفضل).

## الاختبارات

- `tests/unit/game-logic.test.cjs`: التوليد والصعوبة والتحديث.
- `tests/unit/game-modules.test.cjs`: الوحدات النقية (canvas وهمي).
- `tests/unit/design.test.cjs`: التباين، منع الإيموجي، الألوان الخام، الأيقونات المولّدة، تثبيت التوكنز، الطبقات، الـ manifest.
- `tests/browser/game-engines.test.mjs`: اللعبة بتشتغل في المتصفح من `dist` ومن غير أخطاء أو طلبات خارجية.
