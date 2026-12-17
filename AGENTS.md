# AGENTS.md: قواعد العمل في nawy-dev/run

اقرأ `docs/ARCHITECTURE.md` و`docs/DESIGN.md` قبل أي تعديل. الرد للمستخدم بالعربي.

## قواعد ثابتة

1. **الطبقات**: `engine` ← `platform`/`view` ← `ui` ← `app`. الاستيراد لتحت فقط. المحرك ما يلمسش `document` ولا `window` ولا التخزين ولا الصوت (يتحقن عبر hooks في `initUpdate`). اختبار `design.test.cjs` بيفرض ده.
2. **نظام التصميم**: المكوّنات في `src/design/components/*.css` وبتقرأ توكنز `--run-*` فقط. الألوان الخام (hex/rgb) مسموحة في `src/design/tokens/` وبس. توكنز `nawy-tokens.*` نسخة مثبّتة من نظام التصميم: ما تتعدلش (`SOURCE.json` + `CHECKSUMS.json`)، والتعديل بيتم في الأصل.
3. **ممنوع الإيموجي** في الواجهة والـ canvas. الأيقونات SVG من `src/design/icons/` (تولّد `icons.js` بـ `npm run build:icons`)، والدرع والمغناطيس والنجمة بتترسم في `src/view/glyphs.js`.
4. **RTL أول**: خصائص منطقية (`inline-start`, `margin-inline`)، والمواضع الفيزيائية لازم تتعلّم بتعليق `/* physical */` وسبب.
5. **من غير مكتبات وقت التشغيل ومن غير bundler** (ADR 0001). أي اعتماد جديد يتطلب ADR.
6. **أي رابط أو مفتاح تخزين** في `src/config.js` فقط.
7. تغيير سلوك اللعبة أو التصميم = ADR جديد في `docs/DECISIONS/` + اختبار.

## قبل الإنهاء

`npm run check` و`npm run test:browser` لازم ينجحوا. لو غيّرت أيقونة: `npm run build:icons`. شغّل `npm run format`.
