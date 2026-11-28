import { NextResponse } from "next/server";
import { route } from "@/server/api";
import { db } from "@/server/db";

type Ctx = RouteContext<"/api/me/sessions/[id]">;

export const DELETE = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  await db.session.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
});
