import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { dirname } from "node:path";

export type OwnerAuthFile = {
  version: 1;
  password_hash: string;
  salt: string;
  updated_at: string;
};

const SCRYPT_KEYLEN = 64;

export function ownerAuthFilePath(): string {
  return (
    process.env.OWNER_AUTH_FILE?.trim() ||
    // Local/dev default next to repo data (gitignored). Production: mount volume.
    `${process.cwd()}/../data/owner-auth.json`
  );
}

/** Prefer writable runtime path; fall back for Next standalone cwd. */
export function resolveOwnerAuthPath(): string {
  if (process.env.OWNER_AUTH_FILE?.trim()) {
    return process.env.OWNER_AUTH_FILE.trim();
  }
  const candidates = [
    "/var/lib/arte-groups/owner-auth.json",
    `${process.cwd()}/data/owner-auth.json`,
    `${process.cwd()}/../data/owner-auth.json`,
  ];
  for (const p of candidates) {
    if (existsSync(p) || existsSync(dirname(p))) return p;
  }
  return candidates[1];
}

export function hasOwnerPassword(): boolean {
  try {
    const raw = readOwnerAuth();
    return Boolean(raw?.password_hash && raw?.salt);
  } catch {
    return false;
  }
}

export function readOwnerAuth(): OwnerAuthFile | null {
  const path = resolveOwnerAuthPath();
  if (!existsSync(path)) return null;
  const parsed = JSON.parse(readFileSync(path, "utf8")) as OwnerAuthFile;
  if (parsed.version !== 1 || !parsed.password_hash || !parsed.salt) return null;
  return parsed;
}

function hashPassword(password: string, saltHex: string): string {
  const salt = Buffer.from(saltHex, "hex");
  const hash = scryptSync(password, salt, SCRYPT_KEYLEN);
  return hash.toString("hex");
}

export function verifyOwnerPassword(password: string): boolean {
  const stored = readOwnerAuth();
  if (!stored) return false;
  const next = hashPassword(password, stored.salt);
  const a = Buffer.from(stored.password_hash, "hex");
  const b = Buffer.from(next, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function setOwnerPassword(password: string): void {
  if (password.length < 8) {
    throw new Error("password_too_short");
  }
  const salt = randomBytes(16).toString("hex");
  const password_hash = hashPassword(password, salt);
  const payload: OwnerAuthFile = {
    version: 1,
    password_hash,
    salt,
    updated_at: new Date().toISOString(),
  };
  const path = resolveOwnerAuthPath();
  try {
    mkdirSync(dirname(path), { recursive: true });
    const tmp = `${path}.${createHash("sha256").update(randomBytes(8)).digest("hex").slice(0, 8)}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(payload, null, 2)}\n`, { mode: 0o600 });
    renameSync(tmp, path);
  } catch (err) {
    const code = err && typeof err === "object" && "code" in err ? String((err as { code?: string }).code) : "";
    throw new Error(code === "EACCES" || code === "EROFS" ? "write_failed" : "write_failed");
  }
}

/** Login secret: owner password if set, otherwise bootstrap token. */
export function verifyLoginSecret(provided: string): boolean {
  if (!provided) return false;
  if (hasOwnerPassword()) {
    return verifyOwnerPassword(provided);
  }
  const bootstrap = process.env.ADMIN_BOOTSTRAP_TOKEN ?? "";
  if (!bootstrap) return false;
  const a = Buffer.from(bootstrap);
  const b = Buffer.from(provided);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function loginConfigured(): boolean {
  return hasOwnerPassword() || Boolean(process.env.ADMIN_BOOTSTRAP_TOKEN);
}
