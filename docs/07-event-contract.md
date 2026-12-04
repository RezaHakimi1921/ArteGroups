# قرارداد رویداد و داده

## هدف و وضعیت

این قرارداد چارچوب پیشنهادی اتصال است؛ هیچ repo محصول در این مرحله اعلام نکرده که چنین envelope یا exporterی دارد. برای هر محصول باید adapter و mapping مستقل و versioned تعریف شود. ایجاد instrumentation یا تغییر payload داخل repo محصول، کار جداگانه و نیازمند بررسی همان repo است.

## envelope مشترک پیشنهادی

```json
{
  "event_id": "opaque-idempotency-key",
  "event_name": "product-specific.event_name",
  "schema_version": 1,
  "product_id": "stable-product-key",
  "environment": "production",
  "occurred_at": "2026-12-04T10:00:00Z",
  "ingested_at": "2026-12-04T10:00:02Z",
  "tenant_ref": "opaque-tenant-reference-or-null",
  "actor_ref": "opaque-pseudonymous-reference-or-null",
  "object_type": "case|service|page|order|other",
  "object_ref": "opaque-reference-or-null",
  "source_version": "optional-release-or-schema-version",
  "properties": {}
}
```

Envelope مثال است، نه قرارداد نهایی API. زمان رخداد و زمان ingest جدا هستند. شناسهٔ event باید برای deduplication مناسب باشد. شناسهٔ tenant/actor نباید ایمیل، شماره موبایل یا نام قابل‌شناسایی باشد.

## اصول schema

- `product_id`, `event_name`, `schema_version`, `occurred_at` و منبع باید برای eventهای کاربردی مشخص باشند.
- `tenant_ref` فقط از tenant context معتبر منبع، در صورت نیاز تحلیلی، map شود؛ eventهای بدون tenant نباید به tenant دیگری نسبت داده شوند.
- properties allowlist و typed هستند؛ متن آزاد، PII، secrets، token، payload کامل درخواست/پاسخ یا دادهٔ پرداخت خام ممنوع.
- معنی event پس از انتشار پایدار بماند؛ تغییر شکننده schema_version را افزایش می‌دهد.
- actor، object، source و result از هم تفکیک شوند؛ رخداد خودکار با کنش انسانی اشتباه نشود.
- eventهای مالی value و currency را فقط طبق قرارداد مالی محصول می‌فرستند؛ محاسبهٔ authoritative در محصول باقی می‌ماند.
- رخداد business از telemetry فنی جدا می‌ماند؛ ارتباط فقط با correlation id غیرحساس انجام شود.

## namespace محصولی پیشنهادی

این نام‌ها نامزدند و باید با کد واقعی تطبیق داده شوند:

- Arte Service: `case.opened`, `case.stage_changed`, `case.delivered`, `service.assigned`, `service.started`, `service.completed`, `service.performer_recorded`, `case.comeback_linked`, `settlement.approved`.
- AlmaStudio: `public.page_served`, `content.save_result`, `asset.upload_result`, `public.cta_activated` (فقط اگر CTA واقعی وجود دارد).
- Restaurant-ERP: نام رویدادها تا discovery نامعلوم؛ در صورت وجود order lifecycle می‌تواند namespace اختصاصی `order.*` داشته باشد.

موجود بودن event هم‌نام در کد محصول احراز نشده است. از اضافه‌کردن رویدادهای حدسی به collector پیش از mapping اجتناب شود.

## ingest و کیفیت

Adapter باید authentication حداقلی، schema validation، idempotency, ordering/watermark policy، timeout، retry/backoff، dead-letter با payload scrubbed، checkpoint و observability داشته باشد. Schema test شامل required fields، types، accepted values، relationshipهای معتبر و timestampهای منطقی است. خطای parse/rejected count در داشبورد کیفیت نمایش داده شود؛ payload خام حساس در log نماند.

## metric manifest

هر تعریف محاسباتی در کنار metric catalog ثبت شود و `metric_id` به نسخهٔ schema، source mapping، SQL/transformation version، unit، numerator/denominator، filterها، timezone و owner وصل باشد. تغییر تعریف با تاریخ اثر و امکان بازتولید خروجی تاریخی انجام شود.

## قرارداد دادهٔ کمینه برای portfolio

Portfolio فقط این موارد را مصرف کند: product key، وضعیت lifecycle/connection، دورهٔ آخرین داده، وضعیت freshness/completeness و metricهایی با تعریف مشترک مصوب. Metric دامنه‌ای نباید به portfolio aggregate راه یابد مگر تعریف هم‌معنا و مخرج قابل قیاس مستند باشد.
