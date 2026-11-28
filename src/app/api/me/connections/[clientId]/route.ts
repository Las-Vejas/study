import { NextResponse } from "next/server";
import { route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

type Ctx = RouteContext<"/api/me/connections/[clientId]">;

/** Disconnects an OAuth app: revokes every token it holds for this user. */
export const DELETE = route<Ctx>(async (_req, ctx, user) => {
  const { clientId } = await ctx.params;
  const { count } = await db.accessToken.updateMany({
    where: { userId: user.id, clientId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (count) await audit("oauth.disconnected", { userId: user.id, email: user.email, detail: clientId });
  return NextResponse.json({ ok: true });
});
