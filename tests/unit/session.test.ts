import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/session";

const secret = "a-test-secret-that-is-long-enough";

describe("session cookies", () => {
  it("verifies a fresh cookie and rejects tampering, other secrets and expiry", async () => {
    const now = Date.now();
    const expires = new Date(now + 60_000);
    const token = await createSessionToken(secret, "sess_1", expires);
    expect(await verifySessionToken(token, secret, now)).toEqual({ sessionId: "sess_1", expiresAt: expires.getTime() });
    expect(await verifySessionToken(token, "another-secret-that-is-long", now)).toBeNull();
    const [, exp, sig] = token.split(".");
    expect(await verifySessionToken(`sess_2.${exp}.${sig}`, secret, now)).toBeNull();
    expect(await verifySessionToken(`sess_1.${Number(exp) + 1000}.${sig}`, secret, now)).toBeNull();
    expect(await verifySessionToken(token, secret, now + 61_000)).toBeNull();
    expect(await verifySessionToken("garbage", secret, now)).toBeNull();
    expect(await verifySessionToken(undefined, secret, now)).toBeNull();
  });
});
