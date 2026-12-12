#!/bin/sh
set -eu
# Named volume is often root-owned; app user must write OWNER_AUTH_FILE here.
AUTH_DIR="$(dirname "${OWNER_AUTH_FILE:-/var/lib/arte-groups/owner-auth.json}")"
mkdir -p "$AUTH_DIR"
if [ "$(id -u)" = "0" ]; then
  chown -R arte:arte "$AUTH_DIR" || true
  exec runuser -u arte -- node server.js
fi
exec node server.js
