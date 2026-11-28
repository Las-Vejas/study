import { createHash, randomBytes } from "node:crypto";

/** Random URL-safe token with a readable prefix, e.g. "stp_3kF9…". */
export function generateToken(prefix: string, bytes = 32): string {
  return `${prefix}_${randomBytes(bytes).toString("base64url")}`;
}

/** Tokens are stored only as SHA-256 hashes. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** First characters shown in the UI so a token can be recognised later. */
export function tokenPreview(token: string): string {
  return token.slice(0, 12);
}

/** PKCE S256: BASE64URL(SHA256(code_verifier)) must equal the code_challenge. */
export function verifyPkce(codeVerifier: string, codeChallenge: string): boolean {
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(codeVerifier)) return false;
  const computed = createHash("sha256").update(codeVerifier).digest("base64url");
  return computed === codeChallenge;
}

/**
 * Redirect URIs allowed for OAuth clients: https anywhere, or http only on
 * loopback addresses (desktop apps and CLI tools listen on localhost).
 */
export function isAllowedRedirectUri(uri: string): boolean {
  let url: URL;
  try {
    url = new URL(uri);
  } catch {
    return false;
  }
  if (url.hash) return false;
  if (url.protocol === "https:") return true;
  if (url.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  return false;
}
