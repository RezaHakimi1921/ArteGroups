# امنیت، حریم خصوصی و حکمرانی داده

## مرز اعتماد

درگاه مرکزی دسترسی‌ای را که محصول منبع ندارد ایجاد نمی‌کند. هر درخواست و job باید محدودهٔ product و tenant را سروری اعمال کند. فیلتر UI، لینک dashboard یا client-supplied tenant id کنترل امنیتی نیست. اتصال service-to-service به credential کم‌دامنه، چرخش‌پذیر و قابل لغو نیاز دارد.

Arte Service به‌طور مشخص multi-tenant است و مستند معماری آن tenant context را از claim می‌گیرد و global tenant filtering را توصیف می‌کند. AlmaStudio در README یک ادمین محلی با username/password مستند می‌کند؛ نباید این credential یا password پیش‌فرض را به پنل مرکزی منتقل/استفاده کرد. Restaurant-ERP هنوز architecture ندارد.

## مجوزها

مدل پیشنهادی، ترکیب role-based و scope-based است:

- `portfolio.view`: دیدن خلاصهٔ محصولات و متریک‌های کم‌حساسیت.
- `product.view:{product_id}`: دیدن داشبورد محصول مشخص.
- `tenant.view:{product_id}:{tenant_ref}`: دیدن دادهٔ tenant مجاز.
- `metric.view_sensitive:{metric_id}`: دسترسی محدود به مقادیر مالی/شخصی.
- `metric.manage`: تغییر تعریف یا انتشار metric پس از review.
- `connector.manage`: مدیریت ارتباط/credentials، با audit.
- `export.sensitive`: خروجی حساس با دلیل، دسترسی محدود و ثبت audit.

این permission keyها نامزد طراحی‌اند، نه نقش یا API موجود. Default-deny؛ دسترسی و تفویض نباید از مجوز caller فراتر رود. Owner portfolio و product/tenant admin را از هم تفکیک کنید.

## داده‌های حساس و کمینه‌سازی

پیش از ingest، data inventory و purpose مشخص شود. به‌طور پیش‌فرض از این موارد در telemetry/dashboard اجتناب شود: نام/شماره تماس مشتری، متن پرونده/شرح خرابی، image/attachment، session/token/password، متن محتوا، IP خام و اطلاعات پرداخت. Actor/tenantهای لازم با opaque pseudonymous ID نمایش داده شوند؛ pseudonymization خودبه‌خود داده را ناشناس نمی‌کند.

برای Arte Service:

- case-level drill-down را فقط به نقش‌هایی بدهید که همان داده را در source محصول مجاز به دیدن هستند.
- فروش تجمعی و حق‌الزحمهٔ فردی/تسویه/پرداخت ضمانتی در سطح مجوز جدا باشد.
- مدیرکل portfolio به‌طور پیش‌فرض نام مشتری، شماره تماس، یادداشت، ضمیمه یا ریز پورسانت نبیند.
- metricهای کارکنان برای بهبود فرایند باشند، نه رتبه‌بندی یا تصمیم تنبیهی بدون تأیید و زمینه.

برای AlmaStudio، path-level usage نیازی به ثبت هویت بازدیدکننده ندارد؛ دادهٔ بازدید تا وقتی سؤال کسب‌وکار، مبنای مجاز و retention روشن نیست، شخصی‌سازی یا fingerprint نشود.

## Audit و retention

Audit append-oriented برای login، تغییر role/scope، تغییر metric definition، connector config، دسترسی به دادهٔ حساس، drilldown حساس و export لازم است. ثبت شامل actor مجاز، action، scope، timestamp، نتیجه و reason code باشد؛ محتوا/secret خام ثبت نشود. مدت نگهداری event خام، مدل aggregate، audit و backup جداگانه بر اساس هدف، قانون و قرارداد تعیین شود. حذف را از cache، derived dataset و exportها نیز لحاظ کنید.

## تست‌های امنیتی پیش از اتصال

1. کاربر مجاز محصول A با شناسهٔ tenant محصول B درخواست می‌زند؛ داده نباید نشت کند.
2. tenant خالی/نامعتبر، identifier حدسی و query بدون scope باید fail closed شود.
3. endpoint و export، cache، job async، link share و pipeline به اندازهٔ API معمولی کنترل شوند.
4. نقش dashboard اجازهٔ نوشتن در source محصول نداشته باشد مگر use case جداگانه، review و مجوز مشخص.
5. credentials در secret store بمانند؛ هر محصول credential مستقل و قابل لغو داشته باشد.
6. PII/secret در event valid، reject، exception، debug log و dead-letter queue آزمایش شود.
7. تغییر permission و export حساس audit و در صورت نیاز به اطلاع owner برسد.

راهنماهای تکمیلی: NIST Privacy Framework، GDPR اصول حداقل‌سازی/محدودیت نگهداری (اگر قلمرو قابل اعمال باشد)، و OWASP Multi-Tenant Security Cheat Sheet؛ منابع کامل در [پژوهش پایه](research/2026-12-04-product-monitoring-research-base-fa.md).
