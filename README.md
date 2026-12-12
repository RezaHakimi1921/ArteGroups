# ArteGroups — درگاه مرکزی مدیریت محصولات آرته

ArteGroups مخزن پنل مرکزی مدیریت سبد محصولات آرته است. هدف: یک مسیر مدیریتی امن برای دیدن «امروز»، وضعیت کسب‌وکار و سلامت سیستم؛ و داشبورد مستقل و ثبت متریک برای هر محصول.

**دامنهٔ پنل:** `panel.artepersia.com`. تمرکز اتصال زندهٔ فعلی: **Arte Service** (Alma و Restaurant ERP فعلاً اولویت اتصال نیستند).

## شروع برای Cursor

1. [دستور شروع پیاده‌سازی](docs/12-cursor-implementation-brief.md)
2. [راهنمای مرجع ادمین](docs/research/admin-panel-guide-for-reza.md) و [هم‌راستاسازی](docs/11-admin-guide-alignment.md)
3. [registry](docs/01-product-registry.md) و پروفایل‌های [Arte Service](docs/04-arte-service.md)، [Alma](docs/05-almastudio.md)، [Restaurant ERP](docs/06-restaurant-erp.md)

## وضعیت کد (foundation)

| جزء | مسیر | توضیح |
|---|---|---|
| اپ وب | `web/` | Next.js 15 + TypeScript + RTL |
| Registry | `data/products.json` | دقیقاً سه محصول فاز اول |
| Metric slots | `data/metric-slots.json` | دسته‌های مشترک با state صریح |
| منو | امروز / محصولات / کسب‌وکار و هزینه / سیستم و دسترسی | |
| Auth | cookie bootstrap + API default-deny | SSO نهایی تصمیم نشده |
| Docker | `docker-compose.yml` | بدون publish پورت ۸۰/۴۴۳ |

**عمداً نیست:** اتصال DB محصول‌ها، عدد جعلی، mutation، تغییر Caddy/DNS، merge خودکار.

### اجرای محلی

```bash
cp deploy/.env.example deploy/.env
# اختیاری فقط برای UI محلی:
# AUTH_DEV_BYPASS=true

npm install --prefix web
npm run dev --prefix web
npm run test --prefix web
npm run build --prefix web
```

- Health: `GET /api/health` → 200
- Me بدون نشست: `GET /api/v1/me` → 401

## اسناد

- [منشور](docs/00-product-charter.md)
- [Registry](docs/01-product-registry.md)
- [معماری](docs/02-architecture.md)
- [کاتالوگ متریک](docs/03-metrics-catalog.md)
- [رویداد](docs/07-event-contract.md)
- [امنیت](docs/08-security-governance.md)
- [نقشهٔ راه](docs/09-roadmap.md)
- [هم‌راستاسازی راهنما](docs/11-admin-guide-alignment.md)
- [Brief اجرایی](docs/12-cursor-implementation-brief.md)
- [قرارداد API پایش Arte Service](docs/13-arte-service-monitoring-api.md)
- [چشم‌انداز کنترل‌پلن مدیریت محصول](docs/14-product-control-plane-vision-fa.md)
- [درخواست کار از Arte Service (handoff)](docs/15-arte-service-handoff-request-fa.md)
- [ADR-001](docs/decisions/ADR-001-central-control-plane.md)
- [یادداشت اسکلت قبلی](docs/11-scaffold-notes.md)
