import { cookies } from "next/headers";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "artegroups_session";

/**
 * Default-deny auth scaffold.
 * - Production: no session ⇒ unauthenticated (API returns 401).
 * - Local only: set AUTH_DEV_BYPASS=true to simulate an owner session.
 * Real SSO/OIDC is intentionally not wired yet (open decision in charter).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (process.env.AUTH_DEV_BYPASS === "true") {
    return {
      id: "dev-owner",
      display_name: "مالک توسعه (bypass)",
      roles: ["portfolio.owner"],
      scopes: ["portfolio.view", "product.view:*"],
    };
  }

  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as SessionUser;
    if (!parsed?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function hasScope(user: SessionUser | null, scope: string): boolean {
  if (!user) return false;
  if (user.scopes.includes(scope)) return true;
  if (scope.startsWith("product.view:") && user.scopes.includes("product.view:*")) {
    return true;
  }
  return false;
}

export function encodeSession(user: SessionUser): string {
  return Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
}
