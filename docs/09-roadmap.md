# نقشهٔ راه پیشنهادی

این نقشهٔ راه برای رسیدن به درگاه مرکزی کم‌ریسک است. هیچ فاز کدنویسی/اتصال/انتشاری در این commit اجرا نشده است. انتقال فاز به فاز بعدی نیازمند خروجی قابل بررسی و تصمیم مالک است.

## فاز 0 — تأیید دامنه و repo

- تأیید هدف `admin.artepersia.com` و اینکه repo `ArteGroups` محل کد همین پنل است.
- مشخص‌کردن محصول‌های فعال اولیه. اکنون Arte Service، AlmaStudio و Restaurant-ERP نام برده شده‌اند؛ `arte-spport`, `SmartMonitoring`, `Pos` به‌عنوان candidate برای اعتبارسنجی مانده‌اند.
- تعیین کاربران، نقش‌ها، login/SSO، حساسیت داده، hosting و مالک فنی.
- برای Restaurant-ERP، تهیهٔ README/دامنه/حداقل journey یا پیوند repo واقعی.

**خروجی پذیرش:** product registry و scope فاز اول تأیید شده؛ unknownها به فرض پنهان تبدیل نشده‌اند.

## فاز 1 — کشف داده و قرارداد

- بررسی endpoint، event، DB owner، IDهای tenant و pipeline هر repo فعال.
- تطبیق تصمیم‌های product docs با کد و نسخهٔ جاری.
- انتخاب یک مسیر ارزش‌ساز و حداکثر چند metric اولویت‌دار برای هر محصول.
- تعریف metric manifest و event contract; privacy/security review.
- ساخت سناریوهای تستِ freshness، completeness، duplicate و cross-tenant.

**خروجی پذیرش:** source mapping، owner، formula، denominator، access scope و data status برای هر metric معلوم است.

## فاز 2 — اسکلت و dashboard نخست

- ایجاد application scaffold در ArteGroups پس از توافق stack و hosting.
- authentication و default-deny authorization پیش از اتصال production data.
- ثبت product registry، statusهای connection/data quality و synthetic/health checks.
- اتصال read-only یک محصول به‌صورت vertical slice؛ پیشنهاد نقطهٔ شروع Arte Service با aggregate کم‌حساسیت، اگر source contract و مجوزهایش تأیید شود.
- شروع AlmaStudio با health/content freshness فقط پس از انتخاب منبع داده؛ استفادهٔ بازدیدکنندگان اختیاری و privacy-reviewed.

**خروجی پذیرش:** یک metric قابل بازتولید، freshness قابل مشاهده، دسترسی آزموده و بدون نوشتن در منبع.

## فاز 3 — داشبوردهای محصول و portfolio

- تکمیل داشبوردهای مستقل برای محصول‌های واقعاً متصل.
- اضافه‌کردن پرتفوی فقط برای شاخص‌های هم‌معنا یا نمایش جداگانهٔ هر محصول.
- thresholdها پس از baseline و موافقت مالک؛ alert دارای runbook و owner.
- پذیرش Restaurant-ERP پس از تکمیل repo و تعریف دامنه.

## فاز 4 — بلوغ و نگهداری

- ارزیابی query/storage cost، privacy retention، latency، support ownership و lifecycle محصولات.
- rollout متریک‌های مالی/حساس فقط پس از مجوز و data validation مستقل.
- versioning/deprecation، audit، incident process و بازبینی دوره‌ای دسترسی‌ها.
- افزودن candidate productها پس از discovery جدا و تکمیل onboarding checklist.

## محدودیت خروجی فعلی

این commit فقط مستندات foundation را می‌افزاید. هیچ UI، API، telemetry، data-store، credential، DNS، cloud resource، migration، اتصال به دیتابیس محصول یا انتشار عمومی را نمی‌سازد.
