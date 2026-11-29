import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/constants";
import { createSessionToken, getSessionSecret, verifySessionToken } from "@/lib/session";
import { resolveTimeZone } from "@/lib/timezone";
import { db } from "./db";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** Resolved IANA time zone (UTC when the user has not set one). */
  timeZone: string;
  sessionId: string;
  /** False until the user has picked their subjects on /welcome (or skipped it). */
  onboarded: boolean;
}

const LAST_SEEN_INTERVAL_MS = 5 * 60 * 1000;

/** The signed-in user for this request, or null. Cached for the request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const parsed = await verifySessionToken(store.get(SESSION_COOKIE)?.value, getSessionSecret());
  if (!parsed) return null;
  const session = await db.session.findUnique({
    where: { id: parsed.sessionId },
    include: { user: { select: { id: true, email: true, name: true, role: true, timezone: true, disabledAt: true, onboardedAt: true } } },
  });
  if (!session || session.expiresAt < new Date() || session.user.disabledAt) return null;
  if (Date.now() - session.lastSeenAt.getTime() > LAST_SEEN_INTERVAL_MS) {
    await db.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date() } }).catch(() => {});
  }
  const { user } = session;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    timeZone: resolveTimeZone(user.timezone),
    sessionId: session.id,
    onboarded: !!user.onboardedAt,
  };
});

/** For pages: send visitors without a valid session to the login page. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** For superadmin pages: other users get a 404, so the page's existence is not revealed. */
export async function requireSuperadmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "SUPERADMIN") notFound();
  return user;
}

export async function requestInfo() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  return { ip, userAgent: h.get("user-agent")?.slice(0, 300) ?? null };
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    // Secure cookies need HTTPS; local docker-compose runs on plain HTTP.
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    maxAge,
  };
}

/** Creates a session row and returns the signed cookie value. */
export async function createSession(userId: string) {
  const { ip, userAgent } = await requestInfo();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const session = await db.session.create({ data: { userId, ip, userAgent, expiresAt } });
  return createSessionToken(getSessionSecret(), session.id, expiresAt);
}
