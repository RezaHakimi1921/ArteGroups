# دستور شروع پیاده‌سازی برای Cursor

این فایل handoff اجرایی برای اولین پیاده‌سازی در repo ArteGroups است. ابتدا docs/README و اسناد مرتبط را بخوانید و کد واقعی را inspect کنید. این دستور، اجازهٔ merge/deploy یا تغییر زیرساخت production نیست.

## هدف

ساخت foundation پنل مرکزی `admin.artepersia.com` برای سه محصول تأییدشده: **Alma، Arte Service، Restaurant ERP**. هر محصول صفحهٔ مستقل dashboard دارد؛ تب‌ها و layout مشترک‌اند، ولی متریک‌ها و معنای domain محصولی‌اند. Dashboard مرکزی و metric catalog باید provenance و data status را نشان دهند.

## ترتیب الزامی قبل از کد

1. وضعیت branch و working tree، README/AGENTS، stack/framework/manifest/CI، deployment/server/domain config و env example را بررسی کنید. هرگز فایل `.env` یا credential را چاپ نکنید.
2. گزارش دهید سرور چه مدرکی دارد (config/health route/deployment resource) و چه چیزی هنوز فقط بر اساس گفتهٔ مالک معلوم است. هیچ setting production را تغییر ندهید.
3. کد login/session موجود، authorization، audit trail و آزمون‌هایشان را پیدا کنید. اگر هیچ model قابل‌اتکایی نیست، طرح پیشنهادی را توضیح دهید؛ تا روشن‌شدن تصمیم auth واقعی، دادهٔ production را وصل نکنید.
4. بررسی کنید که آیا remote branch و main از آخرین وضعیت هستند؛ کار را روی feature branch انجام دهید و تغییرات قبلی را حفظ کنید.

## Scope اولین PR

- Shell responsive و RTL/Persian-compatible با منوی ساده: «امروز»، «محصولات»، «کسب‌وکار و هزینه»، «سیستم و دسترسی».
- «امروز» در ابتدا نمایش وضعیت/هشدارهای واقعی و read-only است. اگر backend source برای pending actions ندارد، empty/not-connected state نشان دهید؛ نمونهٔ ساختگی نسازید.
- Product Registry با دقیقاً سه ورودی ثابت اولیه: Alma، Arte Service، Restaurant ERP. Candidateهای دیگر را در nav/dashboard اضافه نکنید.
- صفحات محصولی مستقل با layout/card slots مشترک. بخش‌ها: اندازه، پول، قیف، مصرف/هزینه، کیفیت، نسخه؛ هر کدام می‌توانند `not_supported`/`not_connected` باشند و فقط دادهٔ معتبر render شود.
- Metric catalog/definition panel برای source, formula, numerator, denominator, time window/timezone, unit/grain, last update, quality state.
- نمای سیستم برای status سرویس/اتصال/تازگی داده؛ از probe امن یا منبع موجود استفاده شود، نه health زندهٔ ساختگی.
- Loading, empty, error, stale, partial, invalid, unauthorized states.
- مجوز و audit طبق آنچه واقعاً در app/host موجود است؛ اگر login/authorization مطمئن وجود ندارد، PR اول فقط shell غیرحساس و mock صریحاً در dev-only مجاز است—هرگز دادهٔ واقعی را public نکنید.

## مرزهای داده و محصول

- در PR اول هیچ query مستقیم به production DB محصول‌ها، اتصال با credential گسترده، instrumentation فرضی یا تغییر دادهٔ source انجام نشود.
- Arte Service data model domain را به‌عنوان منبع فرضیه بخوانید، اما API/event واقعی را با کد جاری تطبیق دهید. Case customer PII، شرح پرونده، media، payment detail و staff compensation به UI مرکزی نیاید مگر permission/source contract جدا تأیید شود.
- AlmaStudio `/admin` پنل ویرایش محتوای خود Alma است؛ جایگزین admin مرکزی نیست. بررسی README و مسیرهای فعلی را حفظ کنید.
- Restaurant ERP repo در بررسی قبلی خالی بود. اگر در وضعیت جدید کد/منبعی پیدا نشد، dashboard آن را `not_connected` نشان دهید و metric operational نسازید.
- پول، wallet adjustment، قیمت، feature flag، ارسال SMS، تغییر پرونده یا سفارش، retry job، approval/rejection و هر mutation در PR اول خارج از scope است.
- Customer 360 جستجو با موبایل/ایمیل بین محصول‌ها تا identity mapping و privacy approval خارج از scope است.
- هر عدد باید مبنا و last update داشته باشد. عدم داده با صفر نمایش داده نشود؛ میانگین ساده از نرخ‌ها ساخته نشود.

## پذیرش

- build/lint/testهای repo موجود pass یا baseline failureها با فرمان و خروجی گزارش شوند.
- هیچ fake production metric، credential یا PII در repo/log/screenshot درج نشود.
- صفحات سه محصول از یک product registry قابل render هستند، اما metric spec و data status هر محصول جداست.
- tab/component مشترک ترتیب ثابت دارد؛ unsupported section پنهان می‌شود یا unavailable state روشن دارد، بدون reorder ناخواسته.
- route/APIهای protected در سرور مجوز را اعمال می‌کنند؛ hiding در UI تنها دفاع نیست.
- تست‌ها مسیر unauthenticated/unauthorized، product-scope access، tenant isolation در صورت منبع tenant-aware، missing/stale/invalid data و empty/error UI را پوشش می‌دهند.
- «امروز» فقط هشدار/کار واقعی را فهرست می‌کند؛ حالت empty سالم با source degraded اشتباه نمی‌شود.
- metric card definition, unit, denominator, window, source/provenance, data freshness و quality state را نشان می‌دهد یا لینک آشکار به تعریف دارد.
- هیچ PR خودکار merge یا deploy نمی‌شود. خروجی شامل summary، changed files، commands/tests, evidence of server integration, unresolved decisions, risk, PR URL است.

## تصمیم‌هایی که Cursor نباید حدس بزند

Stack یا framework اگر repo هنوز خالی است؛ authentication provider/MFA؛ مدل نقش و scope نهایی؛ تأخیر مجاز data; منبع حقیقت پرداخت/هزینه؛ تعریف active/activation؛ نوع اتصال محصول؛ نقش‌های مجاز به customer/finance detail؛ event names و schema واقعی؛ آستانهٔ alert؛ زمان retention؛ و هر اقدام بیرونی (SMS/Telegram). هر مورد بلاکر را به‌صورت سؤال کمینه گزارش کنید و بقیهٔ shell مستقل را ادامه دهید.

## اسناد مرجع

`README.md`, `docs/00-product-charter.md`, `docs/01-product-registry.md`, `docs/02-architecture.md`, `docs/03-metrics-catalog.md`, `docs/04-arte-service.md`, `docs/05-almastudio.md`, `docs/06-restaurant-erp.md`, `docs/07-event-contract.md`, `docs/08-security-governance.md`, `docs/09-roadmap.md`, `docs/11-admin-guide-alignment.md`, و [راهنمای کامل مالک](research/admin-panel-guide-for-reza.md).
