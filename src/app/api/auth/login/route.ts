import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/constants";
import { DUMMY_HASH, verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validation";
import { jsonError, parseBody, publicRoute } from "@/server/api";
import { audit } from "@/server/audit";
import { cookieOptions, createSession, requestInfo } from "@/server/auth";
import { db } from "@/server/db";
import { clearFailures, recordFailure, tooManyAttempts } from "@/server/rate-limit";

export const POST = publicRoute(async (req) => {
  const { email, password, timeZone } = await parseBody(req, loginSchema);
  const { ip } = await requestInfo();
  const key = `${ip ?? "unknown"}:${email}`;
  if (tooManyAttempts(key)) {
    return jsonError(429, "Too many attempts. Wait 15 minutes and try again.");
  }

  const user = await db.user.findUnique({ where: { email } });
  // Always run a hash check so unknown emails take as long as wrong passwords.
  const ok = await verifyPassword(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !ok || !user.passwordHash || user.disabledAt) {
    recordFailure(key);
    await audit("auth.login_failed", { userId: user?.id, email, detail: user?.disabledAt ? "account disabled" : null });
    return jsonError(401, "Wrong email or password", { password: "Wrong email or password" });
  }
  clearFailures(key);

  await db.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date(), ...(user.timezone ? {} : timeZone ? { timezone: timeZone } : {}) },
  });
  const token = await createSession(user.id);
  await audit("auth.login", { userId: user.id, email: user.email });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, cookieOptions(SESSION_MAX_AGE_SECONDS));
  return res;
});
