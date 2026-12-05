# Deploy notes — ArteGroups

## Boundaries

- Work only under `/home/cluadai/arte-groups`.
- Do not touch `~/arte-service` or `~/arte-spport` unless the owner asks.
- Host ports `80`/`443` belong to PersonalWallet. This compose file publishes **no** host ports.
- Caddy/PersonalWallet routing to `admin.artepersia.com` requires **explicit owner approval**.
- Never print or paste `deploy/.env` contents into chat.

## Prepare on server

```bash
cd ~/arte-groups
cp deploy/.env.example deploy/.env
# edit deploy/.env on the server only:
# - ADMIN_BOOTSTRAP_TOKEN (temporary login; not SSO)
# - SESSION_SECRET (random, >=32 chars) for HMAC-signed cookies
# never paste secrets into chat or commit them
```

## Build / start (needs owner approval)

```bash
cd ~/arte-groups
docker compose build web
docker compose up -d
docker compose ps
docker compose logs -f --tail=100 web
```

## Health (inside container network / later via Caddy)

- `GET /api/health` → `200`
- `GET /api/v1/me` without session → `401`
