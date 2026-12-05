import { createHmac, timingSafeEqual } from "node:crypto";
import type { SessionUser } from "./types";

/** 12 hours — temporary bootstrap sessions only. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

/** Reject secrets shorter than 32 chars so weak defaults are not usable. */
export const SESSION_SECRET_MIN_LENGTH = 32;

type SessionPayload = {
  user: SessionUser;
  iat: number;
  exp: number;
};

function b64urlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

function sign(input: string, secret: string): string {
  return createHmac("sha256", secret).update(input).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function readSessionSecret(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  const secret = env.SESSION_SECRET?.trim() ?? "";
  if (secret.length < SESSION_SECRET_MIN_LENGTH) return null;
  return secret;
}

function isSessionUser(value: unknown): value is SessionUser {
  if (!value || typeof value !== "object") return false;
  const u = value as SessionUser;
  return (
    typeof u.id === "string" &&
    u.id.length > 0 &&
    typeof u.display_name === "string" &&
    Array.isArray(u.roles) &&
    Array.isArray(u.scopes) &&
    u.roles.every((r) => typeof r === "string") &&
    u.scopes.every((s) => typeof s === "string")
  );
}

/**
 * Create a tamper-evident session token: base64url(payload).base64url(hmac).
 * Client cannot forge scopes without SESSION_SECRET.
 */
export function createSessionToken(
  user: SessionUser,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  maxAgeSeconds = SESSION_MAX_AGE_SECONDS,
): string {
  if (!isSessionUser(user)) {
    throw new Error("invalid_session_user");
  }
  if (secret.length < SESSION_SECRET_MIN_LENGTH) {
    throw new Error("session_secret_too_short");
  }
  const payload: SessionPayload = {
    user,
    iat: nowSeconds,
    exp: nowSeconds + maxAgeSeconds,
  };
  const body = b64urlJson(payload);
  const mac = sign(body, secret);
  return `${body}.${mac}`;
}

/**
 * Verify signature, shape, and expiry. Any tampering / bad payload → null.
 */
export function verifySessionToken(
  token: string | undefined | null,
  secret: string | null,
  nowSeconds = Math.floor(Date.now() / 1000),
): SessionUser | null {
  if (!token || !secret || secret.length < SESSION_SECRET_MIN_LENGTH) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, mac] = parts;
  if (!body || !mac) return null;

  const expected = sign(body, secret);
  if (!safeEqual(mac, expected)) return null;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return null;
  }

  if (!payload || typeof payload !== "object") return null;
  if (typeof payload.iat !== "number" || typeof payload.exp !== "number") return null;
  if (!Number.isFinite(payload.iat) || !Number.isFinite(payload.exp)) return null;
  if (payload.exp <= payload.iat) return null;
  if (nowSeconds >= payload.exp) return null;
  if (!isSessionUser(payload.user)) return null;

  // Re-bind to server-known shape only (ignore extra fields).
  return {
    id: payload.user.id,
    display_name: payload.user.display_name,
    roles: [...payload.user.roles],
    scopes: [...payload.user.scopes],
  };
}
