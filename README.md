# العب مع ناوي (Nawy Run)

لعبة جري وقفز عربية (PWA) بتشتغل بدون إنترنت. كانت جزء من تطبيق [ناوي](https://nawy.app)، واتفصلت في مستودع مستقل مبني على [نظام تصميم ناوي](https://github.com/nawy-dev/design-system).

- اللعبة: https://run.nawy.app/ (الدومين في `public/CNAME` و`src/config.js`)
- معرض نظام التصميم: `/design/gallery.html`

## التشغيل

```sh
npm install        # أدوات التطوير فقط؛ مفيش مكتبات وقت التشغيل
npm run dev        # يبني dist ويقدّمه على http://localhost:5173/?sw=off ويعيد البناء مع كل تعديل
npm run build      # dist/ جاهز للنشر (CSS مدمج، sw.js فيه قائمة precache وإصدار)
npm run check      # prettier + eslint + tsc + اختبارات الوحدات
npm run test:browser   # اختبار Chromium على dist (ENGINES=chromium,firefox,webkit للباقي)
```

## الهيكل

```
src/engine/    منطق اللعبة النقي (حالة، فيزياء، توليد). من غير DOM أو تخزين أو صوت.
src/platform/  صوت، اهتزاز، تخزين محلي.
src/view/      الرسم على canvas (مشهد، شخصيات، بطاقة المشاركة، رموز vector).
src/ui/        عناصر DOM: HUD، حوار البداية والنهاية، توست، فقاعة الأفكار، المشاركة.
src/app/       سير اللعبة (بدء/إيقاف/نهاية) وحلقة الإطارات.
src/design/    نظام التصميم: tokens، components (CSS)، أيقونات SVG.
public/        manifest وأيقونات وخطوط محلية (OFL).
```

التفاصيل في [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) و[`docs/DESIGN.md`](docs/DESIGN.md) و[`AGENTS.md`](AGENTS.md).

## النشر

GitHub Pages من `dist` عبر `.github/workflows/pages.yml`. لازم CNAME في DNS: `run.nawy.app` إلى `nawy-dev.github.io`.

## الترخيص

الكود: الترخيص لسه بيتحدد (نفس ترخيص ناوي). الخطوط OFL (`public/fonts/OFL*.txt`) والأيقونات Apache-2.0 (`src/design/icons/LICENSE`).
