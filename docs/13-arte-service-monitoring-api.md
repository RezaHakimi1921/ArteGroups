# قرارداد API پایش Arte Service برای ArteGroups

**مخاطب:** تیم/پیاده‌ساز Arte Service  
**مصرف‌کننده:** پنل مرکزی ArteGroups روی `panel.artepersia.com`  
**وضعیت:** آمادهٔ پیاده‌سازی  
**تاریخ:** ۲۰۲۶-۰۳-۱۱  
**نسخه قرارداد:** `1`

این سند فقط برای ساخت یک API **خواندنی و امن** است تا پنل بتواند وضعیت فروش/مصرف Arte Service را نشان دهد. پنل هیچ نوشتن، mutation، یا اتصال مستقیم به DB محصول ندارد.

---

## هدف

ArteGroups از این API این شاخص‌های اجباری را می‌خواند:

| کلید متریک | عنوان در پنل | واحد | بازه |
|---|---|---|---|
| `users_total` | تعداد کاربران | عدد | لحظه‌ای |
| `new_users_mtd` | کاربر جدید ماه جاری | عدد | از اول ماه تا الان |
| `branches_total` | تعداد شعبه | عدد | لحظه‌ای |
| `sms_charge_toman` | شارژ تومانی پیامک | تومان | ماه جاری |
| `package_purchases_count` | تعداد خرید بسته | عدد | ماه جاری |
| `package_purchases_amount_toman` | مبلغ خرید بسته | تومان | ماه جاری |

Timezone همهٔ بازه‌های ماه جاری: `Asia/Tehran`.  
تقویم «ماه جاری»: **شمسی (جلالی)** — از ۰۰:۰۰ اول ماه شمسی جاری تا الان. میلادی استفاده نشود.  
در ریشهٔ پاسخ فیلد `"calendar": "jalali"` الزامی است.

---

## الزامات کلی API

- روش: `GET`
- مسیر: `/api/v1/monitoring/summary`
- Auth: `Authorization: Bearer <MONITORING_TOKEN>` (توکن فقط‌خواندنی، جدا از توکن کاربران عادی)
- پاسخ: `application/json; charset=utf-8`
- زمان‌ها: ISO-8601 با offset (ترجیحاً `+03:30` / تهران)
- بدون PII: نام، موبایل، ایمیل، متن پیامک، جزئیات پرونده، توکن کاربر ممنوع
- بدون نوشتن: فقط GET؛ هر متد دیگر `405`
- خطاها: `401` بدون/توکن نامعتبر، `403` scope ناکافی، `500` خطای داخلی با پیام غیرحساس

Headerهای پیشنهادی پاسخ:

- `X-Contract-Version: 1`
- `Cache-Control: no-store`

---

## تعریف متریک‌های اجباری

### 1) `users_total` — تعداد کاربران

- تعداد حساب‌های کاربری فعال (مثلاً `status=active` و حذف‌نشده).
- مشخص کنید: همهٔ نقش‌ها یا فقط نقش‌های مشخص؟ کاربران تست حذف می‌شوند؟
- واحد: `count` — عدد صحیح `>= 0`
- بازه: `point_in_time`

### 2) `new_users_mtd` — کاربر جدید ماه جاری

- تعداد کاربرانی که از **اول ماه شمسی جاری (تهران)** تا لحظهٔ پاسخ ساخته شده‌اند.
- همان فیلتر شمول/حذف `users_total` را رعایت کنید (نقش، تست، حذف‌شده).
- واحد: `count` — عدد صحیح `>= 0`
- بازه: `month_to_date`

### 3) `branches_total` — تعداد شعبه

- تعداد شعبه‌های فعال ثبت‌شده.
- مشخص کنید: شعبهٔ دمو/تست داخل عدد هست یا نه؟
- واحد: `count` — عدد صحیح `>= 0`
- بازه: `point_in_time`

### 4) `sms_charge_toman` — شارژ تومانی پیامک

- مجموع مبلغ شارژ کیف‌پول پیامک به **تومان** از اول ماه جاری تا الان.
- اگر منظورتان «مصرف ارسال» است نه «شارژ»، در `definition` صریح بنویسید.
- واحد: `money` + `currency: "IRT"`
- بازه: `month_to_date`

### 5) خرید بسته

هر دو فیلد اجباری‌اند:

- `package_purchases_count`: تعداد خرید موفق بسته در ماه جاری
- `package_purchases_amount_toman`: مبلغ تومان همان خریدهای موفق در ماه جاری

مشخص کنید: فقط پرداخت موفق؟ شامل تمدید؟ تست/دمو؟

---

## شکل پاسخ موفق

```http
GET /api/v1/monitoring/summary
Authorization: Bearer ***
Accept: application/json
```

```json
{
  "contract_version": 1,
  "product_id": "arte-service",
  "product_name": "Arte Service",
  "environment": "production",
  "calendar": "jalali",
  "generated_at": "2026-03-11T22:30:00+03:30",
  "timezone": "Asia/Tehran",
  "health": {
    "status": "ok",
    "message": null
  },
  "metrics": [
    {
      "id": "users_total",
      "label": "تعداد کاربران",
      "value": 128,
      "unit": "count",
      "period": "point_in_time",
      "definition": "active_users_not_deleted",
      "updated_at": "2026-03-11T22:30:00+03:30"
    },
    {
      "id": "new_users_mtd",
      "label": "کاربر جدید ماه جاری",
      "value": 19,
      "unit": "count",
      "period": "month_to_date",
      "definition": "users_created_since_month_start_tehran",
      "updated_at": "2026-03-11T22:30:00+03:30"
    },
    {
      "id": "branches_total",
      "label": "تعداد شعبه",
      "value": 14,
      "unit": "count",
      "period": "point_in_time",
      "definition": "active_branches",
      "updated_at": "2026-03-11T22:30:00+03:30"
    },
    {
      "id": "sms_charge_toman",
      "label": "شارژ تومانی پیامک",
      "value": 2450000,
      "unit": "money",
      "currency": "IRT",
      "period": "month_to_date",
      "definition": "sms_wallet_topup_toman",
      "updated_at": "2026-03-11T22:30:00+03:30"
    },
    {
      "id": "package_purchases_count",
      "label": "تعداد خرید بسته",
      "value": 37,
      "unit": "count",
      "period": "month_to_date",
      "definition": "successful_package_orders",
      "updated_at": "2026-03-11T22:30:00+03:30"
    },
    {
      "id": "package_purchases_amount_toman",
      "label": "مبلغ خرید بسته",
      "value": 18900000,
      "unit": "money",
      "currency": "IRT",
      "period": "month_to_date",
      "definition": "successful_package_orders_amount",
      "updated_at": "2026-03-11T22:30:00+03:30"
    }
  ]
}
```

---

## قوانین کیفیت داده

- اگر متریکی فعلاً قابل محاسبه نیست: `"value": null` و `"state": "not_available"` — صفر جعلی نگذارید.
- `generated_at` زمان ساخت همین پاسخ است.
- هر متریک `updated_at` داشته باشد.
- اعداد منفی ممنوع.
- ارز: `IRT` (تومان). اگر منبع ریال است، قبل از پاسخ به تومان تبدیل کنید و در `definition` بنویسید.

نمونهٔ ناموجود:

```json
{
  "id": "sms_charge_toman",
  "label": "شارژ تومانی پیامک",
  "value": null,
  "unit": "money",
  "currency": "IRT",
  "period": "month_to_date",
  "state": "not_available",
  "definition": "not_implemented_yet",
  "updated_at": null
}
```

---

## امنیت و دسترسی

- توکن monitoring در secrets محصول؛ داخل git نباشد.
- توکن فقط به ArteGroups (env پنل)؛ نه به کلاینت مرورگر عمومی.
- IP allowlist برای production توصیه‌شده است.
- Rate limit ساده (مثلاً ۶۰ req/min).
- Audit درخواست‌ها بدون لاگ کردن خود توکن.

---

## چک‌لیست تحویل به ArteGroups

1. URL کامل endpoint
2. نمونهٔ پاسخ واقعی مطابق قرارداد بالا
3. تعریف یک‌خطی هر متریک اجباری
4. نحوهٔ ساخت/چرخش توکن (بدون خودِ مقدار توکن در chat)
5. محیط: `production` یا `staging`

---

## خارج از محدوده

- Alma و سایر محصولات
- PII / متن پیامک / جزئیات پرونده
- هرگونه نوشتن از پنل مرکزی

---

## پذیرش

API آماده است وقتی:

- با Bearer معتبر → `200` + JSON مطابق قرارداد
- بدون توکن → `401`
- همهٔ متریک‌های اجباری یا مقدار معتبر دارند یا `not_available` صریح
- هیچ PII در پاسخ نیست

```bash
curl -sS -H "Authorization: Bearer $ARTE_SERVICE_MONITORING_TOKEN" \
  -H "Accept: application/json" \
  "https://<arte-service-host>/api/v1/monitoring/summary"
```
