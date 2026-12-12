# Deploy notes — ArteGroups

## مسیر پیشنهادی: GitHub Actions

بعد از merge به `main`:

1. در GitHub: **Actions → deploy → Run workflow** (فقط از `main`).
2. Environment به نام `production` باید در Settings ریپو وجود داشته باشد (مثل Arte Service) تا قبل از اجرا تأیید مالک لازم باشد.
3. Runner خودمیزبان با لیبل‌های `self-hosted` و `arte-prod` باید به همین ریپو هم وصل باشد (همان runner سرور که Arte Service استفاده می‌کند).
4. Pipeline اول CI را روی runner گیت‌هاب اجرا می‌کند؛ اگر سبز بود، آرشیو را روی سرور در `~/arte-groups` باز می‌کند و `docker compose build/up` می‌زند.
5. Health: `https://panel.artepersia.com/api/health` → `200` و `/api/v1/me` → `401`.

Agent این workflow را اجرا نکند مگر مالک صریحاً بگوید. جزئیات: `.cursor/rules/pr-git-deploy.mdc` و `AGENTS.md`.

جایگزین دستی: `deploy/ship.sh` یا دستورهای زیر روی سرور.

## Boundaries

- Work only under `/home/cluadai/arte-groups`.
- Do not touch `~/arte-service` or `~/arte-spport` unless the owner asks.
- Host ports `80`/`443` belong to PersonalWallet. This compose file publishes **no** host ports.
- Domain: `panel.artepersia.com`.
- Caddy/PersonalWallet owns host `80`/`443`; route `panel.artepersia.com` → `arte-groups-web:3000` on the shared edge network.
- Never print or paste `deploy/.env` contents into chat.

## Prepare on server

```bash
cd ~/arte-groups
# معمولاً Actions همین درخت را به‌روز می‌کند؛ برای اولین بار:
cp deploy/.env.example deploy/.env
# edit deploy/.env on the server only:
# - ADMIN_BOOTSTRAP_TOKEN (temporary until owner password is set in /account)
# - SESSION_SECRET (random, >=32 chars) for HMAC-signed cookies
# - ARTE_SERVICE_MONITORING_* for live Arte Service metrics
# never paste secrets into chat or commit them
```

Volume `arte-groups-auth` holds the owner password hash at `OWNER_AUTH_FILE`
(`/var/lib/arte-groups/owner-auth.json`). Container stays `read_only`; only that volume is writable.

## Build / start (manual owner)

```bash
cd ~/arte-groups
docker compose build web
docker compose up -d
docker compose ps
docker compose logs -f --tail=100 web
```

## Health

- `GET /api/health` → `200`
- `GET /api/v1/me` without session → `401`
