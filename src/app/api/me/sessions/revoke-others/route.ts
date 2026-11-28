import { NextResponse } from "next/server";
import { route } from "@/server/api";
import { db } from "@/server/db";

export const POST = route(async (_req, _ctx, user) => {
  const { count } = await db.session.deleteMany({ where: { userId: user.id, id: { not: user.sessionId } } });
  return NextResponse.json({ ok: true, revoked: count });
});
