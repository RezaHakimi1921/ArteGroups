# ثبت محصولات و وضعیت شناخت

این فهرست محدودهٔ فاز اول را بر اساس تأیید مالک در ۵ دسامبر ۲۰۲۶ ثبت می‌کند: Alma، Arte Service و Restaurant ERP. «محصول فعال در scope» به معنی اتصال فنی کامل یا وجود event/analytics نیست.

| شناسهٔ پیشنهادی | محصول | repo/source | وضعیت شناخت و اتصال | جایگاه اولیه در داشبورد |
|---|---|---|---|---|
| `alma` | Alma / AlmaStudio | [AlmaStudio](https://github.com/RezaHakimi1921/AlmaStudio) | محصول در scope تأیید شده. README معرفی‌اش می‌کند به‌عنوان لینک‌های اختصاصی مشتریان آتلیه؛ چهار مسیر محتوایی عمومی و پنل `/admin` محتوای `data/content.json` را اداره می‌کند. analytics source هنوز در بررسی repo احراز نشده است. | سلامت مسیرها، freshness و خطاهای ذخیره/آپلود در صورت اتصال منبع؛ بازدیدکننده/PII فقط پس از تصمیم privacy.
| `arte-service` | Arte Service | [arte-service](https://github.com/RezaHakimi1921/arte-service) | محصول در scope تأیید شده. سامانهٔ عملیات کسب‌وکار خدماتی، پرونده‌محور/workflow-centric با بازار آغازین موتورسازی؛ اسناد domain/architecture وجود دارند. اتصال dashboard مرکزی هنوز نیازمند بررسی contract و مجوز است. | جریان پرونده/خدمت، وضعیت، زمان چرخه و کیفیت؛ مالی فقط از منبع و مجوز مصوب.
| `restaurant-erp` | Restaurant ERP | [Restaurant-ERP](https://github.com/RezaHakimi1921/Restaurant-ERP) یا source مورد تأیید مالک | محصول در scope تأیید شده. در بررسی ۴ دسامبر ۲۰۲۶ این GitHub repo خالی بود؛ مالک اکنون آن را جزو سه محصول می‌داند. source فعال، code/schema، repo جایگزین و domain هنوز باید هنگام اجرا بررسی شوند. | صفحه و metric slots وجود دارند؛ KPI operational تا زمان کشف source `not_connected`/`not_computable` می‌ماند.

## وضعیت پنل و سرور

`ArteGroups` repo پنل مرکزی و `admin.artepersia.com` دامنهٔ هدف است. مالک اعلام کرده پیکربندی سرور انجام شده؛ این status از گفتهٔ مالک ثبت شده و به معنی تأیید مستقل dns, TLS, routing, process health, auth یا firewall نیست. Cursor در آغاز باید همین موارد را بدون تغییر production بررسی و evidence ثبت کند.

AlmaStudio `/admin` پنل محتوای همان محصول است و با panel مرکزی یکی نیست. ArteGroups نباید آن را جایگزین کند یا credential آن را reuse کند.

## محصولات خارج از scope فاز اول

مخزن‌های `arte-spport`, `SmartMonitoring`, `Pos` و دیگر repoهای حساب در این فاز dashboard مستقل نمی‌گیرند. «Pos» ممکن است با Restaurant ERP هم‌پوشانی داشته باشد؛ بعداً فقط پس از تأیید مالک و تعیین boundary وارد registry می‌شود.

## چرخهٔ حیات و اتصال

وضعیت محصول را از اتصال و کیفیت داده جدا نگه دارید: lifecycle `discovery → active → maintenance → retired`; connection `not_configured → testing → active → degraded → disabled`; data status `unknown`, `fresh`, `stale`, `partial`, `invalid`. یک محصول می‌تواند در فاز اول فعال باشد ولی اتصالش هنوز not_configured. عدم اتصال هیچ‌گاه صفر فعالیت/درآمد یا سلامت تلقی نمی‌شود.
