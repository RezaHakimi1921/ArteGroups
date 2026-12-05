# یادداشت اسکلت اجرایی (فاز ۲ — مقدمات)

تاریخ: ۲۰۲۶-۱۲-۰۴

## چه ساخته شد

- اپ `web/` با Next.js به‌عنوان Admin Web پیشنهادی در معماری.
- `data/products.json` به‌عنوان Product Registry نسخه‌دار اولیه (مطابق docs/01).
- APIهای ` /api/health`، `/api/v1/me`، `/api/v1/products` با default-deny.
- صفحهٔ سبد، جزئیات محصول، کاتالوگ متریک draft، ورود bootstrap موقت.
- `docker-compose.yml` بدون publish پورت میزبان؛ شبکهٔ داخلی `arte-groups-internal`.

## چه ساخته نشد (عمدی)

- اتصال به Arte Service / AlmaStudio / ERP
- SSO نهایی، analytics store، adapter رویداد
- DNS برای `admin.artepersia.com`
- تغییر Caddy یا PersonalWallet
- اجرای `docker compose up` روی production بدون تأیید مالک

## تصمیم‌های باز باقی‌مانده

نقش‌ها، SSO، datastore، روش اتصال به محصولات، و routing دامنه باید قبل از go-live تصویب شوند (منشور و ADR-001).
