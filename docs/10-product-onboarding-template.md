# قالب onboarding محصول به ArteGroups

این قالب را برای هر محصول جدید کپی کنید. تا تکمیل موارد اجباری، محصول در وضعیت `discovery`/`not_configured` بماند.

## هویت و مالکیت

- شناسهٔ پایدار محصول:
- نام نمایشی:
- مخزن و branch مرجع:
- مالک کسب‌وکار / تماس فنی:
- چرخهٔ حیات: `discovery | active | maintenance | retired`
- هدف مدیریتی این داشبورد:
- کاربران و نقش‌های مجاز:

## Scope محصول

- مشتری/کاربر هدف:
- کار اصلی و ارزش قابل مشاهده:
- محدودهٔ قابلیت‌های فعلی (منبع: README/code/docs و تاریخ بررسی):
- خارج از محدوده/فرض‌های ردشده:
- entityها، statusها و واحد تحلیل:
- مرز tenant/account/location:

## منبع داده و اتصال

- Source of truth برای هر فیلد:
- API/event/export/replica و owner آن:
- نسخهٔ contract و auth scope:
- نیاز freshness و watermark:
- retry/idempotency/ordering:
- وضعیت connection و آخرین sync موفق:
- دادهٔ missing و fallback:

## کاتالوگ متریک محصول

برای هر متریک:

- `metric_id` و version:
- تصمیم/سؤال:
- definition و formula:
- numerator/denominator:
- unit/grain/time window/timezone/cohort:
- include/exclude filters:
- source/transform:
- owner/permission/sensitivity:
- quality checks/threshold baseline:
- missing-data state:
- action/runbook:

## Privacy/Security

- data inventory and classification:
- PII/financial/employee data that must never enter analytics:
- allowed aggregation/granularity:
- product/tenant access policy:
- retention/deletion:
- audit for access/export:
- negative tests (cross-tenant, wrong role, stale/unknown ID):

## Gate برای فعال‌سازی

- [ ] دامنه و owner تأیید شده.
- [ ] source mapping با کد/دادهٔ واقعی مطابقت دارد.
- [ ] denominator و cohort با مثال دستی reconcile شده‌اند.
- [ ] data contract نسخه و validation دارد.
- [ ] privacy/access review و حداقل‌دسترسی اجرا شده.
- [ ] stale/partial/invalid/null از zero تفکیک شده.
- [ ] منبع read-only یا اتصال محدود و قابل لغو است.
- [ ] owner، alert/runbook و بازبینی دسترسی تعیین شده.

تکمیل checkboxها باید با مدرک مرتبط ثبت شود؛ علامت‌زدن این قالب به‌تنهایی اثبات صحت اتصال نیست.
