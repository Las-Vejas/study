import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { cookieOptions, getCurrentUser } from "@/server/auth";
import { db } from "@/server/db";

export async function POST() {
  const user = await getCurrentUser();
  if (user) await db.session.deleteMany({ where: { id: user.sessionId } });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", cookieOptions(0));
  return res;
}
