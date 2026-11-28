// Signed session cookies using Web Crypto HMAC-SHA256, so the same code runs in
// the proxy, route handlers and tests.
// Cookie format: "<sessionId>.<expiresAtMs>.<base64url signature>".
// The signature only proves the cookie came from us; the session row in the
// database is the source of truth (it can be revoked, and users can be disabled).

const encoder = new TextEncoder();

async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET must be set and at least 16 characters long");
  }
  return secret;
}

export async function createSessionToken(secret: string, sessionId: string, expiresAt: Date): Promise<string> {
  const payload = `${sessionId}.${expiresAt.getTime()}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(payload));
  return `${payload}.${Buffer.from(sig).toString("base64url")}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  now = Date.now(),
): Promise<{ sessionId: string; expiresAt: number } | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [sessionId, exp, sigB64] = parts;
  const expiresAt = Number(exp);
  if (!sessionId || !Number.isFinite(expiresAt) || expiresAt < now) return null;
  let sig: Uint8Array<ArrayBuffer>;
  try {
    sig = new Uint8Array(Buffer.from(sigB64, "base64url"));
  } catch {
    return null;
  }
  // crypto.subtle.verify compares in constant time.
  const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), sig, encoder.encode(`${sessionId}.${exp}`));
  return ok ? { sessionId, expiresAt } : null;
}
