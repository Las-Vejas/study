import { NextResponse } from "next/server";
import { route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

type Ctx = RouteContext<"/api/me/tokens/[id]">;

export const DELETE = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  const { count } = await db.accessToken.updateMany({
    where: { id, userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (count) await audit("token.revoked", { userId: user.id, email: user.email });
  return NextResponse.json({ ok: true });
});
