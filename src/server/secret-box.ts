import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { getSessionSecret } from "@/lib/session";

// For secrets of other services that we have to send again, so a hash is not
// enough. AES-256-GCM with a key derived from SESSION_SECRET: a copy of the
// database alone does not reveal them. Changing SESSION_SECRET makes them unreadable.
const keyFor = (purpose: string) => Buffer.from(hkdfSync("sha256", getSessionSecret(), "study-tracker", purpose, 32));

export function seal(text: string, purpose: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFor(purpose), iv);
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

/** Null when it was sealed with another SESSION_SECRET or purpose, or changed. */
export function unseal(sealed: string, purpose: string): string | null {
  try {
    const raw = Buffer.from(sealed, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", keyFor(purpose), raw.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
