# Deploy notes — ArteGroups

## مالک deploy می‌کند

Agent فقط PR می‌سازد. بعد از merge، مالک روی سرور از Git pull/`docker compose` می‌زند.
جزئیات قانون: `.cursor/rules/pr-git-deploy.mdc` و `AGENTS.md`.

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
git pull
cp deploy/.env.example deploy/.env
# edit deploy/.env on the server only:
# - ADMIN_BOOTSTRAP_TOKEN (temporary until owner password is set in /account)
# - SESSION_SECRET (random, >=32 chars) for HMAC-signed cookies
# - ARTE_SERVICE_MONITORING_* for live Arte Service metrics
# never paste secrets into chat or commit them
```

Volume `arte-groups-auth` holds the owner password hash at `OWNER_AUTH_FILE`
(`/var/lib/arte-groups/owner-auth.json`). Container stays `read_only`; only that volume is writable.

## Build / start (owner)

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
