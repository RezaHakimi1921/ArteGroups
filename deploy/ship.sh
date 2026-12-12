#!/usr/bin/env bash
# Ship ArteGroups panel to panel.artepersia.com
# Prerequisites: SSH key ~/.ssh/arte_service_deploy, edge network personalwallet_default,
# and panel.artepersia.com site block in edge Caddy (see caddy-panel.snippet).
set -euo pipefail
KEY="${SHIP_KEY:-$HOME/.ssh/arte_service_deploy}"
HOST="${SHIP_HOST:-cluadai@78.39.51.105}"
PORT="${SHIP_PORT:-2238}"
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -p "$PORT" "$HOST")
SCP=(scp -i "$KEY" -o IdentitiesOnly=yes -P "$PORT")

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Packaging HEAD..."
TAR=/tmp/arte-groups-ship.tar
git archive --format=tar HEAD -o "$TAR"

echo "Upload..."
"${SSH[@]}" 'mkdir -p ~/arte-groups'
"${SCP[@]}" "$TAR" "$HOST:arte-groups/arte-groups.tar"
rm -f "$TAR"

echo "Build & start on server..."
"${SSH[@]}" 'set -e
  cd ~/arte-groups
  tar -xf arte-groups.tar
  rm -f arte-groups.tar
  if [ ! -f deploy/.env ]; then
    cp deploy/.env.example deploy/.env
    # generate secrets once — do not echo values
    python3 - <<PY
import secrets, pathlib
p = pathlib.Path("deploy/.env")
text = p.read_text()
if "SESSION_SECRET=" in text and "CHANGE" not in text and len([l for l in text.splitlines() if l.startswith("SESSION_SECRET=") and len(l.split("=",1)[1].strip())>=32])==0:
    pass
secret = secrets.token_urlsafe(48)
token = secrets.token_urlsafe(24)
lines = []
for line in p.read_text().splitlines():
    if line.startswith("SESSION_SECRET="):
        lines.append(f"SESSION_SECRET={secret}")
    elif line.startswith("ADMIN_BOOTSTRAP_TOKEN="):
        lines.append(f"ADMIN_BOOTSTRAP_TOKEN={token}")
    else:
        lines.append(line)
p.write_text("\n".join(lines) + "\n")
print("deploy/.env initialized (secrets not printed)")
PY
  fi
  docker compose build web
  docker compose up -d
  sleep 5
  docker compose ps
  docker compose exec -T web node -e "fetch(\"http://127.0.0.1:3000/api/health\").then(r=>console.log(\"health\",r.status)).catch(e=>{console.error(e); process.exit(1)})"
'

echo "Public checks..."
curl -sS -o /dev/null -w "panel_https %{http_code}\n" --connect-timeout 15 "https://panel.artepersia.com/api/health" || true
curl -sS -o /dev/null -w "panel_home %{http_code}\n" --connect-timeout 15 "https://panel.artepersia.com/" || true

echo "Done. If HTTPS fails, add deploy/caddy-panel.snippet to edge Caddy and reload."
