# معماری هدف و مرز سامانه‌ها

## اصل معماری

ArteGroups یک **control plane برای مدیر سبد محصولات** و یک لایهٔ گزارش‌گیری است؛ Alma، Arte Service و Restaurant ERP مرجع منطق و دادهٔ عملیاتی خود باقی می‌مانند. پنل مرکزی مسئول registry، کیفیت ingest و نمایش metricهای قابل بازتولید است، نه بازتولید منطق تراکنشی محصول.

محدودهٔ سه محصول در ۵ دسامبر ۲۰۲۶ توسط مالک تأیید شده است. مالک گفته پیکربندی سرور انجام شده؛ این یک گزارش وضعیت از مالک است. وضعیت واقعی hostname، DNS/TLS، routing، runtime، auth، backup، firewall و secrets در این task بررسی نشده است و پیش از اتصال production باید verify شود.

## اجزای منطقی

Admin Web در `admin.artepersia.com` شامل «امروز»، سه dashboard محصولی، کاتالوگ متریک، سیستم/اتصال و کنترل دسترسی است. پشت آن product registry، authentication/authorization، connectors، metric/read model، کیفیت داده و audit قرار می‌گیرند. نوع DB/warehouse، framework و provider/auth هنوز در این سند قطعی نشده‌اند؛ انتخاب باید با repo و سرور واقعی تطبیق یابد.

## جریان داده

```text
محصول (source of truth)
  └─ API محدود / event نسخه‌دار / export کنترل‌شده
      └─ adapter محصولی + validation و tenant scope
          └─ read model کمینه و مجاز
              └─ متریک versioned + data status / provenance
                  ├─ Dashboard مستقل Alma
                  ├─ Dashboard مستقل Arte Service
                  ├─ Dashboard مستقل Restaurant ERP
                  └─ Portfolio برای metricهای هم‌معنا
```

Telemetry فنی از event کسب‌وکار جداست و در صورت نیاز با version, product و correlation key غیرحساس وصل می‌شود.

## Strategy اتصال

ابتدا source/code/current endpoints را inspect کنید؛ سپس برای هر محصول یکی از API خواندنی، outbox/event، export کنترل‌شده یا در صورت نیاز replica/CDC/warehouse را انتخاب کنید. اتصال مستقیم به production DB، credential مشترک گسترده، query آزاد و نوشتن از پنل مرکزی پیش‌فرض نیست. Adapter باید timeout, retry/backoff, idempotency, checkpoint, error state و watermark داشته باشد.

## مرز مسئولیت

- Arte Service مالک پرونده، workflow، خدمت، قیمت، پرداخت و تسویه است؛ ArteGroups فقط projections مجاز و read-only مصرف می‌کند.
- AlmaStudio مالک صفحات عمومی و content admin خودش است؛ پنل مرکزی نه جایگزین `/admin` است و نه credential آن را reuse می‌کند.
- Restaurant ERP محصول فاز اول است، اما repo GitHub در بررسی قبلی خالی بود؛ منبع زنده باید در discovery مشخص شود و تا آن زمان data status آن unavailable/not_connected است.

## پیش از اتصال سرور

Cursor باید ابتدا مستندات، repo/branch، تنظیمات deploy و route را بخواند و evidence غیرمحرمانه برای hostname/routing/health جمع کند. از چاپ یا commit secrets پرهیز کند؛ هیچ تنظیم production را تغییر ندهد. TLS/session/auth، least privilege، role scopes، backup/restore، logging و health-check را با host واقعی تطبیق دهد. اگر دسترسی/مدرک فراهم نیست، نتیجه را به‌صورت blocked/unknown گزارش کند و تنظیمات حدسی نسازد.

## قابلیت اطمینان و انتخاب نهایی

Dashboard باید آخرین sync موفق، source version، freshness/data status و خطای connector را نشان دهد؛ outage یا ingest failure نباید به صفر KPI تبدیل شود. پیش از افزودن warehouse یا streaming، حجم، تازگی لازم، OLTP load، retention، privacy, cost و توان نگهداری با اندازه‌گیری بررسی شوند.
