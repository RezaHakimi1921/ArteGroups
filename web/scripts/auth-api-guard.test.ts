/**
 * Regression for API auth decisions used by /api/v1/* routes:
 * missing/invalid session ⇒ 401; valid signed session with scope ⇒ allow.
 */
import assert from "node:assert/strict";
import {
  createSessionToken,
  verifySessionToken,
} from "../src/lib/session-token";
import { hasScope } from "../src/lib/auth-scope";
import type { SessionUser } from "../src/lib/types";

const SECRET = "api-guard-session-secret-32chars-ok!!";
const now = 1_710_000_000;

const user: SessionUser = {
  id: "bootstrap-owner",
  display_name: "temp",
  roles: ["portfolio.owner"],
  scopes: ["portfolio.view", "product.view:*"],
};

function apiDecision(token: string | undefined, secret: string | null): number {
  const session = verifySessionToken(token, secret, now);
  if (!hasScope(session, "portfolio.view") && !hasScope(session, "product.view:*")) {
    return 401;
  }
  return 200;
}

assert.equal(apiDecision(undefined, SECRET), 401, "no session ⇒ 401");
assert.equal(apiDecision("", SECRET), 401, "empty session ⇒ 401");
assert.equal(
  apiDecision(Buffer.from(JSON.stringify(user)).toString("base64url"), SECRET),
  401,
  "forged unsigned cookie ⇒ 401",
);

const valid = createSessionToken(user, SECRET, now);
assert.equal(apiDecision(valid, SECRET), 200, "valid signed session ⇒ 200");

const expired = createSessionToken(user, SECRET, now - 60, 30);
assert.equal(apiDecision(expired, SECRET), 401, "expired session ⇒ 401");

const [body, mac] = valid.split(".");
const tampered = Buffer.from(
  JSON.stringify({
    user: { ...user, scopes: ["portfolio.view", "connector.manage"] },
    iat: now,
    exp: now + 3600,
  }),
  "utf8",
).toString("base64url");
assert.equal(apiDecision(`${tampered}.${mac}`, SECRET), 401, "tampered session ⇒ 401");
assert.ok(body && mac);

console.log("auth-api-guard.test: ok");
