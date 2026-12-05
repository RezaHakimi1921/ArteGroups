# نقشهٔ راه پیاده‌سازی ArteGroups

این نقشه پس از تعیین سبد فاز اول به‌روزرسانی شده است: **Alma، Arte Service و Restaurant ERP**. مالک در ۵ دسامبر ۲۰۲۶ گفته پیکربندی سرور انجام شده؛ این گزارش وضعیت فنی سرور به‌طور مستقل بررسی نشده است. دامنهٔ هدف `admin.artepersia.com` است؛ دسترسی واقعی، routing و DNS باید در شروع پیاده‌سازی بررسی شود.

## فاز 0 — کشف وضعیت و تثبیت اجرای امن

در branch کد ArteGroups، دستورالعمل‌ها، stack/deploy موجود، وضعیت server/domain، secrets و authentication را بررسی کنید. سه محصول در registry ثابت شوند؛ candidateهای دیگر در فاز اول نباشند. کد/README فعال هر منبع، tenant identity، API/events، روش credential، freshness و data owner بررسی شود. برای Restaurant ERP چون repo قبلاً خالی بوده، مالک/کد/منبع جدید لازم است.

**خروجی:** خلاصهٔ وضع واقعی infra و کد؛ ماتریس product→source→permission→data quality؛ فهرست unknownها بدون ساخت فرض.

## فاز 1 — Foundation پنل و سه shell مستقل

- راه‌اندازی UI مرکزی روی hosting و domain آماده پس از تأیید وضع واقعی.
- مسیر ورود و نقش‌های admin با session امن، default-deny و audit پایه.
- navigation: «امروز»، «محصولات»، «کسب‌وکار و هزینه»، «سیستم و دسترسی».
- سه صفحهٔ مستقل Alma، Arte Service، Restaurant ERP با تب/دسته‌های هم‌قالب و حالت‌های loading/empty/error/unauthorized/not-connected/stale.
- metric catalog: definition, numerator/denominator, unit, window/timezone, source, last update, owner, quality.
- «امروز» فقط از وضعیت‌های واقعی و در فاز اول read-only؛ empty state تنها وقتی sourceها معتبرند.

**خروجی:** پنل loginشده، سه dashboard shell، registry، audit/access baseline؛ بدون عدد ساختگی یا نوشتن در source محصول.

## فاز 2 — Source discovery و قراردادها

برای هر محصول mapping رویداد/فیلد را با کد و source of truth تطبیق کنید. در connector، auth scope، tenant scope، schema version، dedup, retry, freshness, failure status و privacy مشخص باشد. از API محدود/read-only یا export کنترل‌شده شروع شود؛ اتصال DB مستقیم و credential مشترک default نیست.

**خروجی:** قرارداد mapping و امنیتی هر محصول؛ یک نمونهٔ دستی از numerator/denominator با منبع reconcile شده؛ تست cross-product/cross-tenant.

## فاز 3 — اولین vertical slice واقعی

محصولِ شروع با آمادگی واقعی source انتخاب شود. Arte Service از نظر اسناد دامنهٔ روشن‌تری دارد، اما فقط اگر API/endpoint یا read model و permission فعلی تأیید شد. شاخص‌های اولیهٔ کم‌حساسیت می‌توانند شمار پرونده/خدمت برحسب وضعیت، تحویل و freshness باشند. هیچ case PII، شرح پرونده، attachment یا ریز مالی را بی‌نیاز وارد پنل نکنید.

**خروجی:** data flow end-to-end، metric traceability، source provenance، timestamp/freshness، role test و quality test.

## فاز 4 — اتصال Alma و Restaurant ERP

Alma: health مسیرهای public، error/latency و freshness محتوا/آخرین save فقط از source معتبر؛ page views/CTA analytics پس از privacy decision و instrumentation.

Restaurant ERP: فقط پس از دستیابی به کد/schema و توافق domain، events و KPIهای فروش/سفارش/لغو/refund/زمان آماده‌سازی و هزینه را تعریف کنید. اگر منبع آماده نیست، صفحه با `not_connected` بماند.

## فاز 5 — portfolio، alerts و مالی

پس از ثبت baseline و تأیید تعریف‌ها، portfolio مشترک فقط متریک‌های واقعاً هم‌معنا را aggregate کند. Alerts کم‌نویز و action-owned؛ threshold قابل تنظیم از data-derived baseline. Revenue/cost/foreign exchange/targets/annualized growth فقط پس از accounting source, reconciliation, currency conversion policy و owner approval. Customer 360 بین محصول‌ها، support inbox، payment adjustments، retry job و product settings mutations جداگانه طراحی شوند.

## ترتیب پیشنهادی Cursor

1. **پیش از کدنویسی:** branch/repo/hosting/سرور/دستورالعمل‌ها را inspect و خلاصه کن؛ اگر stack یا security model نامشخص است، ابتدا پیشنهاد ثبت‌شده ارائه بده و UI/DB/secret را حدس نزن.
2. **نخستین PR:** foundation + login/permission/audit + سه shell + registry/metric catalog و explicit unavailable states. بدون اتصال production و بدون mutation مگر مسیر read-only/auth از قبل موجود و مجاز باشد.
3. **PRهای بعدی:** هر اتصال محصول یک vertical slice مجزا با scope امنیتی، تست قرارداد/tenant/freshness و بازبینی مالک.

## مرز تغییر و تحویل

Merge، انتشار و تغییر production settings با Cursor به‌صورت خودکار مجاز نیست؛ ابتدا PR و نتایج check ارائه شود. PII و secret وارد commit نشود. هر metric/number باید به منبع واقعی متصل یا صریحاً `not connected/not available` باشد. برای تغییرات دامنهٔ منبع (instrumentation، API، schema) PR مستقل در همان repo محصول، نه دستکاری بی‌ردپای از repo ArteGroups.
