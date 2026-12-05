import assert from "node:assert/strict";
import {
  createSessionToken,
  verifySessionToken,
  SESSION_MAX_AGE_SECONDS,
} from "../src/lib/session-token";
import type { SessionUser } from "../src/lib/types";

const SECRET = "test-session-secret-value-32chars-min!!";
const OTHER_SECRET = "other-session-secret-value-32chars-min!";

const user: SessionUser = {
  id: "bootstrap-owner",
  display_name: "مالک (bootstrap موقت)",
  roles: ["portfolio.owner"],
  scopes: ["portfolio.view", "product.view:*"],
};

function forgedUnsigned(payload: unknown): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

const now = 1_700_000_000;

const valid = createSessionToken(user, SECRET, now);
assert.equal(
  verifySessionToken(valid, SECRET, now + 10)?.id,
  "bootstrap-owner",
  "valid signed session should be accepted",
);
assert.deepEqual(
  verifySessionToken(valid, SECRET, now + 10)?.scopes,
  ["portfolio.view", "product.view:*"],
);

assert.equal(
  verifySessionToken(forgedUnsigned(user), SECRET, now),
  null,
  "unsigned/base64-only cookie must be rejected",
);

assert.equal(
  verifySessionToken(
    forgedUnsigned({
      user: {
        id: "attacker",
        display_name: "x",
        roles: ["portfolio.owner"],
        scopes: ["portfolio.view", "product.view:*", "metric.view_sensitive:*"],
      },
      iat: now,
      exp: now + SESSION_MAX_AGE_SECONDS,
    }),
    SECRET,
    now,
  ),
  null,
  "unsigned forged admin payload must be rejected",
);

const [body] = valid.split(".");
const tamperedUser = {
  ...user,
  scopes: ["portfolio.view", "product.view:*", "metric.view_sensitive:*", "connector.manage"],
};
const tamperedBody = Buffer.from(
  JSON.stringify({ user: tamperedUser, iat: now, exp: now + SESSION_MAX_AGE_SECONDS }),
  "utf8",
).toString("base64url");
const [, mac] = valid.split(".");
assert.equal(
  verifySessionToken(`${tamperedBody}.${mac}`, SECRET, now),
  null,
  "payload tampering with reused mac must be rejected",
);

assert.equal(
  verifySessionToken(`${body}.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA`, SECRET, now),
  null,
  "bad signature must be rejected",
);

assert.equal(
  verifySessionToken(valid, OTHER_SECRET, now),
  null,
  "token signed with another secret must be rejected",
);

assert.equal(
  verifySessionToken(valid, SECRET, now + SESSION_MAX_AGE_SECONDS),
  null,
  "expired session must be rejected",
);

assert.equal(
  verifySessionToken(valid, SECRET, now + SESSION_MAX_AGE_SECONDS + 1),
  null,
  "session past exp must be rejected",
);

assert.equal(verifySessionToken("", SECRET, now), null);
assert.equal(verifySessionToken(valid, null, now), null);
assert.equal(verifySessionToken(valid, "short", now), null);
assert.equal(verifySessionToken("not-a-token", SECRET, now), null);
assert.equal(verifySessionToken(`${body}`, SECRET, now), null);

assert.equal(
  verifySessionToken(
    createSessionToken(user, SECRET, now, 30),
    SECRET,
    now + 30,
  ),
  null,
  "exp boundary (==exp) must be treated as expired",
);

console.log("auth-session.test: ok");
