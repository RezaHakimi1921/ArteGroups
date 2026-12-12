import { cookies } from "next/headers";
import {
  createSessionToken,
  readSessionSecret,
  SESSION_MAX_AGE_SECONDS,
  verifySessionToken,
} from "./session-token";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "artegroups_session";

export {
  createSessionToken,
  readSessionSecret,
  SESSION_MAX_AGE_SECONDS,
  verifySessionToken,
} from "./session-token";

export { hasScope } from "./auth-scope";

/**
 * Default-deny auth scaffold with HMAC-signed session cookies.
 * - Bootstrap token issues a short-lived signed cookie (not final SSO).
 * - AUTH_DEV_BYPASS is local/dev only and ignored in production.
 * - Without SESSION_SECRET, cookies cannot be issued or accepted.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (
    process.env.AUTH_DEV_BYPASS === "true" &&
    process.env.NODE_ENV !== "production"
  ) {
    return {
      id: "dev-owner",
      display_name: "مالک توسعه (bypass)",
      roles: ["portfolio.owner"],
      scopes: ["portfolio.view", "product.view:*"],
    };
  }

  const secret = readSessionSecret();
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  return verifySessionToken(raw, secret);
}

export async function requireSession(): Promise<SessionUser | null> {
  return getSessionUser();
}

export function issueSessionCookieValue(user: SessionUser): string {
  const secret = readSessionSecret();
  if (!secret) {
    throw new Error("SESSION_SECRET is missing or too short");
  }
  return createSessionToken(user, secret);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
