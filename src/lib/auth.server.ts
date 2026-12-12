import "@tanstack/react-start/server-only";
import {
  deleteCookie,
  getCookie,
  getRequestHeader,
  getRequestIP,
  getRequestProtocol,
  setCookie,
} from "@tanstack/react-start/server";
import { getAdminSettings, saveAdminSettings } from "@/lib/db.server";

function getAuthEnv(key: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
  const globalEnv = (globalThis as { __env__?: Record<string, unknown> }).__env__;
  const fromGlobal = globalEnv?.[key];
  if (typeof fromGlobal === "string" && fromGlobal.trim()) return fromGlobal.trim();
  return undefined;
}

export const ADMIN_SESSION_COOKIE = "limovia_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const PBKDF2_ITERATIONS = 100_000;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function timingSafeEqualText(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i]! ^ bytesB[i]!;
  }
  return diff === 0;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToBase64Url(salt)}$${bytesToBase64Url(new Uint8Array(derived))}`;
}

export async function verifyPasswordHash(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10_000) return false;
  const salt = base64UrlToBytes(parts[2]!);
  const expected = base64UrlToBytes(parts[3]!);

  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const derived = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: salt as BufferSource,
        iterations,
        hash: "SHA-256",
      },
      keyMaterial,
      expected.length * 8,
    ),
  );

  if (derived.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < derived.length; i += 1) {
    diff |= derived[i]! ^ expected[i]!;
  }
  return diff === 0;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSessionToken(secret: string, ttlSeconds = SESSION_TTL_SECONDS): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: "admin", iat: now, exp: now + ttlSeconds };
  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64)));
  return `${payloadB64}.${bytesToBase64Url(sig)}`;
}

export async function verifySessionToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token || !secret) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const payloadB64 = token.slice(0, dot);
  const sigB64 = token.slice(dot + 1);
  if (!payloadB64 || !sigB64) return false;

  try {
    const key = await importHmacKey(secret);
    const sigBytes = base64UrlToBytes(sigB64);
    const valid = await crypto.subtle.verify("HMAC", key, sigBytes as BufferSource, encoder.encode(payloadB64));
    if (!valid) return false;
    const payload = JSON.parse(decoder.decode(base64UrlToBytes(payloadB64))) as {
      sub?: string;
      exp?: number;
    };
    const now = Math.floor(Date.now() / 1000);
    return payload.sub === "admin" && typeof payload.exp === "number" && payload.exp > now;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Brute-force login rate limiter
// ---------------------------------------------------------------------------
type AttemptBucket = { count: number; lockedUntil: number };
const loginAttempts = new Map<string, AttemptBucket>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function getClientBucketKey(): string {
  try {
    return getRequestIP() || "global";
  } catch {
    return "global";
  }
}

export function checkLoginRateLimit(key = getClientBucketKey()): { allowed: boolean; retryAfterSec: number } {
  const bucket = loginAttempts.get(key);
  if (!bucket) return { allowed: true, retryAfterSec: 0 };
  const now = Date.now();
  if (bucket.lockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.lockedUntil - now) / 1000) };
  }
  if (bucket.lockedUntil && bucket.lockedUntil <= now) {
    loginAttempts.delete(key);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(key = getClientBucketKey()): void {
  const current = loginAttempts.get(key) ?? { count: 0, lockedUntil: 0 };
  const count = current.count + 1;
  loginAttempts.set(key, {
    count,
    lockedUntil: count >= MAX_LOGIN_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0,
  });
}

export function clearLoginFailures(key = getClientBucketKey()): void {
  loginAttempts.delete(key);
}

// ---------------------------------------------------------------------------
// Session & Password Management
// ---------------------------------------------------------------------------
async function getOrCreateSessionSecret(): Promise<string> {
  const envSecret = getAuthEnv("SESSION_SECRET") || getAuthEnv("ADMIN_PASSWORD");
  if (envSecret) return envSecret;

  const settings = await getAdminSettings();
  if (settings.sessionSecret) return settings.sessionSecret;

  const generated = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  await saveAdminSettings({ ...settings, sessionSecret: generated });
  return generated;
}

export async function getAdminAuthInfo(): Promise<{
  authenticated: boolean;
  setupRequired: boolean;
  authSource: "env" | "database" | "none";
}> {
  const envPassword = getAuthEnv("ADMIN_PASSWORD");
  const settings = await getAdminSettings();
  const authSource: "env" | "database" | "none" = envPassword
    ? "env"
    : settings.adminPasswordHash
      ? "database"
      : "none";

  const setupRequired = authSource === "none";
  if (setupRequired) {
    return { authenticated: false, setupRequired: true, authSource };
  }

  let token: string | undefined;
  try {
    token = getCookie(ADMIN_SESSION_COOKIE);
  } catch {
    token = undefined;
  }

  if (!token) {
    return { authenticated: false, setupRequired: false, authSource };
  }

  const secret = await getOrCreateSessionSecret();
  const authenticated = await verifySessionToken(token, secret);
  return { authenticated, setupRequired: false, authSource };
}

export async function issueAdminSessionCookie(): Promise<void> {
  const secret = await getOrCreateSessionSecret();
  const token = await signSessionToken(secret);
  let isHttps = false;
  try {
    const proto = getRequestHeader("x-forwarded-proto") || getRequestProtocol();
    isHttps = proto === "https";
  } catch {
    isHttps = false;
  }
  setCookie(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: isHttps,
  });
}

export function clearAdminSessionCookie(): void {
  deleteCookie(ADMIN_SESSION_COOKIE, { path: "/" });
}

export async function verifyAdminCredentials(password: string): Promise<boolean> {
  const envPassword = getAuthEnv("ADMIN_PASSWORD");
  if (envPassword) {
    return timingSafeEqualText(password, envPassword);
  }
  const settings = await getAdminSettings();
  if (!settings.adminPasswordHash) return false;
  return verifyPasswordHash(password, settings.adminPasswordHash);
}

export async function requireAdminSession(): Promise<void> {
  const info = await getAdminAuthInfo();
  if (!info.authenticated) {
    throw new Error("Unauthorized: Please sign in to the admin portal.");
  }
}

export async function setupInitialAdminPassword(password: string): Promise<void> {
  const envPassword = getAuthEnv("ADMIN_PASSWORD");
  if (envPassword) {
    throw new Error("Admin password is managed by the ADMIN_PASSWORD environment secret.");
  }
  const settings = await getAdminSettings();
  if (settings.adminPasswordHash) {
    throw new Error("Admin password is already configured.");
  }
  const hash = await hashPassword(password);
  const sessionSecret = settings.sessionSecret || bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  await saveAdminSettings({
    ...settings,
    adminPasswordHash: hash,
    sessionSecret,
  });
  await issueAdminSessionCookie();
}

export async function changeStoredAdminPassword(currentPassword: string, newPassword: string): Promise<void> {
  const envPassword = getAuthEnv("ADMIN_PASSWORD");
  if (envPassword) {
    throw new Error("Password is locked by ADMIN_PASSWORD environment secret.");
  }
  const valid = await verifyAdminCredentials(currentPassword);
  if (!valid) {
    throw new Error("Current password is incorrect.");
  }
  const settings = await getAdminSettings();
  const hash = await hashPassword(newPassword);
  await saveAdminSettings({
    ...settings,
    adminPasswordHash: hash,
  });
}
