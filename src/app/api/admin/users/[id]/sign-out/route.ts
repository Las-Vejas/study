import { NextResponse } from "next/server";
import { signOutEverywhere } from "@/server/admin";
import { notFound, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

type Ctx = RouteContext<"/api/admin/users/[id]/sign-out">;

export const POST = route<Ctx>(
  async (_req, ctx, admin) => {
    const { id } = await ctx.params;
    const user = await db.user.findUnique({ where: { id }, select: { email: true } });
    if (!user) notFound("User");
    await signOutEverywhere(id);
    await audit("admin.user_signed_out", { userId: admin.id, email: admin.email, detail: user.email });
    return NextResponse.json({ ok: true });
  },
  { superadmin: true },
);
