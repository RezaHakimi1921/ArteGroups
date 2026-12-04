# معماری هدف و مرز سامانه‌ها

## اصل معماری

ArteGroups یک **control plane برای مدیر سبد محصولات** و یک لایهٔ گزارش‌گیری است؛ Arte Service، AlmaStudio و Restaurant-ERP مرجع (source of truth) منطق و دادهٔ عملیاتی خود می‌مانند. پنل مرکزی مسئول محاسبهٔ گزارش‌پذیر و نمایش متریک‌های ثبت‌شده است، نه بازتولید منطق تراکنشی محصول.

این repo در زمان شروع مستندنگاری، فقط README اولیه دارد. بنابراین این معماری تصمیم/پیشنهاد برای بررسی است و هیچ stack، سرویس، API یا deployment موجود فرض نشده است.

## اجزای منطقی پیشنهادی

1. **Admin Web** در `admin.artepersia.com`: نمای portfolio، صفحات محصول، کاتالوگ متریک، وضعیت ingest و کنترل‌های دسترسی.
2. **Authentication/Authorization**: هویت مدیر و مجوزهای محصول/tenant/دادهٔ حساس. سازوکار نهایی—SSO، provider یا ارتباط با هویت موجود—نیازمند تصمیم جداست.
3. **Product Registry**: شناسه و metadata محصولات، repo، lifecycle، owner، source contract و وضعیت اتصال.
4. **Metric Catalog**: تعریف نسخه‌دار شاخص، فرمول/واحد، مالک، منبع، سطح حساسیت و شرط قابل‌محاسبه بودن.
5. **Connectors/Adapters**: adapter محدود و versioned برای دریافت داده از API یا event/export تأییدشدهٔ هر محصول؛ آداپترها هویت و مجوز محصول را حفظ می‌کنند.
6. **Analytics Store یا Read Model**: فقط در صورت نیاز و پس از ارزیابی latency، حجم، بار OLTP و سیاست retention. نوع پایگاه‌داده در این مرحله انتخاب نشده است.
7. **Quality/Observability**: freshness، completeness، schema rejection، latency ingest، خطای adapter و سلامت خود ArteGroups.
8. **Audit**: ثبت ورود، تغییر کاتالوگ/اتصال/دسترسی و دسترسی یا export دادهٔ حساس.

## جریان داده

```text
محصول (مرجع عملیاتی)
  └─ API محدود / رویداد نسخه‌دار / export کنترل‌شده
      └─ adapter محصول‌ویژه + اعتبارسنجی قرارداد
          └─ لایهٔ دادهٔ کمینه و tenant-aware
              └─ مدل متریک‌های نسخه‌دار
                  ├─ داشبورد مستقل محصول
                  └─ نمای portfolio با قواعد تجمیع شفاف
```

Telemetry فنی (metrics/traces/logs) از رویدادهای کسب‌وکار جدا نگه داشته می‌شود، اما در صورت نیاز با product، environment، version و correlation key غیرحساس مرتبط می‌گردد. رویداد کسب‌وکار تنها در پاسخ به سؤال مشخص اندازه‌گیری می‌شود.

## استراتژی اتصال

برای هر محصول، روش اتصال را بعد از inventory انتخاب کنید:

- **API خواندنی و نسخه‌دار:** انتخاب اول برای داده‌های عملیاتیِ کنترل‌شده، اگر محصول API مناسب داشته باشد.
- **رویداد/outbox یا collector:** مناسب برای رخدادهای تغییر و تحلیل زمانی، مشروط به قرارداد، idempotency، retry و حذف PII.
- **Read replica / CDC / warehouse:** فقط اگر queryهای dashboard روی OLTP ریسک/بار ایجاد کنند یا نیاز تحلیل تاریخی/ترکیبی ثابت شود.
- **Export batch:** راه گذار برای دادهٔ کم‌حجم یا محصولی که هنوز API/رویداد آماده ندارد؛ مالک، cadence، schema، encryption و cleanup باید تعریف شود.

اتصال مستقیم پنل مرکزی به دیتابیس تولیدی محصول، credential مشترک گسترده، query آزاد و نوشتن وضعیت محصول از پنل مرکزی راه‌حل پیش‌فرض نیستند.

## مرز مسئولیت هر محصول

- Arte Service مالک معنی پرونده، workflow، خدمت، customer-facing SMS، قیمت، پرداخت و تسویه است. ArteGroups فقط گزارش خواندنی مجاز مصرف می‌کند.
- AlmaStudio مالک صفحات لینک عمومی، احراز ادمین محلی و محتوای `data/content.json` است. پنل سبد محصولات نباید بدون تصمیم جدا، پنل محتوای Alma را جایگزین کند یا همان credential را reuse کند.
- Restaurant-ERP تا وقتی repo/دامنه خالی است، connector و schema عملیاتی ندارد؛ فعلاً در registry با وضعیت «در انتظار کشف» می‌ماند.

## قابلیت اطمینان و خطا

هر adapter باید timeout، retry با backoff، idempotency، cursor/checkpoint و خطای قابل مشاهده داشته باشد. خطای منبع یا ingest نباید به صفر KPI تعبیر شود. داشبورد هر محصول باید `last_successful_sync_at`, `source_version`, `data_status` و watermark زمانی را نشان دهد. اتصال degraded نباید دادهٔ کهنه را به‌صورت تازه نمایش دهد.

## انتخاب معماری نهایی

پیش از انتخاب framework/database/cloud، حجم event روزانه، نیاز تازگی، retention، تعداد محصولات و tenantها، حساسیت داده، روش auth، محدودیت deploy، هزینه و توان نگهداری سنجیده شود. برای فاز MVP ممکن است read model ساده و adapterهای محدود کافی باشند؛ warehouse و streaming را فقط بر اساس نیاز اندازه‌گیری‌شده اضافه کنید.
