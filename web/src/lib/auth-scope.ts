import type { SessionUser } from "./types";

/** Pure scope check — kept separate so API-guard tests need no Next.js runtime. */
export function hasScope(user: SessionUser | null, scope: string): boolean {
  if (!user) return false;
  if (user.scopes.includes(scope)) return true;
  if (scope.startsWith("product.view:") && user.scopes.includes("product.view:*")) {
    return true;
  }
  return false;
}
