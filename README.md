# ArteGroups — درگاه مرکزی مدیریت محصولات آرته

ArteGroups مخزن پنل مرکزی مدیریت سبد محصولات آرته است. هدف: یک مسیر مدیریتی امن برای دیدن «امروز»، وضعیت کسب‌وکار و سلامت سیستم؛ و داشبورد مستقل و ثبت متریک برای هر محصول.

**دامنهٔ فاز اول تأییدشده:** Alma، Arte Service و Restaurant ERP. دامنهٔ هدف `admin.artepersia.com` است. مالک در ۵ دسامبر ۲۰۲۶ اعلام کرده پیکربندی سرور انجام شده؛ بررسی مستقل وضعیت runtime/DNS/security هنوز باید در پیاده‌سازی صورت گیرد.

## شروع برای Cursor

1. ابتدا [دستور شروع پیاده‌سازی](docs/12-cursor-implementation-brief.md) را بخوانید.
2. کل [راهنمای مرجع ادمین چندمحصولی](docs/research/admin-panel-guide-for-reza.md) را بخوانید؛ تحلیل سازگاری/محدودیت‌ها در [هم‌راستاسازی راهنما](docs/11-admin-guide-alignment.md) آمده است.
3. برای شناخت دامنهٔ هر محصول از [registry](docs/01-product-registry.md) و [پروفایل‌های متریک](docs/04-arte-service.md)، [Alma](docs/05-almastudio.md) و [Restaurant ERP](docs/06-restaurant-erp.md) استفاده کنید.

## اسناد

- [منشور و محدودهٔ محصول](docs/00-product-charter.md)
- [ثبت محصولات و وضعیت شناخت](docs/01-product-registry.md)
- [معماری و مرز اتصال](docs/02-architecture.md)
- [کاتالوگ متریک‌ها](docs/03-metrics-catalog.md)
- [قرارداد رویداد و داده](docs/07-event-contract.md)
- [امنیت، حریم خصوصی و audit](docs/08-security-governance.md)
- [نقشهٔ راه](docs/09-roadmap.md)
- [هم‌راستاسازی با راهنمای پنل](docs/11-admin-guide-alignment.md)
- [Brief اجرایی Cursor](docs/12-cursor-implementation-brief.md)
- [ADR-001: Control Plane مرکزی](docs/decisions/ADR-001-central-control-plane.md)
- پژوهش‌ها: [پایش محصول](docs/research/2026-12-04-product-monitoring-research-base-fa.md) و [راهنمای کامل ارسالی مالک](docs/research/admin-panel-guide-for-reza.md)

## اصول اجرایی

هر محصول داده و معنی metric خودش را حفظ می‌کند؛ فقط metricهای هم‌معنا و هم‌مخرج قابل تجمیع‌اند. هر عدد تعریف، منبع، واحد، بازه و آخرین زمان داده را نشان می‌دهد. دادهٔ ناموجود با صفر یکی نیست. ArteGroups در فاز اول dashboard/read model است؛ منطق و نوشتن دادهٔ عملیاتی در منبع محصول باقی می‌ماند. امنیت product/tenant باید سمت سرور enforce شود، نه فقط با مخفی‌کردن UI.

این اسناد به خودی خود پیاده‌سازی، مجوز اتصال به production، تغییر تنظیمات سرور، merge یا deploy نیستند. Cursor ابتدا repo و وضعیت واقعی سرور/auth را بررسی می‌کند و طبق دستورالعمل handoff کار را به PRهای محدود تقسیم می‌کند.
