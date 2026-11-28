import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { adminUserUpdateSchema } from "@/lib/validation";
import { assertNotLastSuperadmin, signOutEverywhere } from "@/server/admin";
import { ApiError, notFound, parseBody, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

type Ctx = RouteContext<"/api/admin/users/[id]">;

export const PATCH = route<Ctx>(
  async (req, ctx, admin) => {
    const { id } = await ctx.params;
    const data = await parseBody(req, adminUserUpdateSchema);
    const user = await db.user.findUnique({ where: { id } });
    if (!user) notFound("User");

    if (id === admin.id && data.disabled) throw new ApiError(409, "You cannot disable your own account");
    const losingSuperadmin =
      user.role === "SUPERADMIN" && ((data.role && data.role !== "SUPERADMIN") || data.disabled === true);
    if (losingSuperadmin) await assertNotLastSuperadmin(id);

    const updated = await db.user.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.role ? { role: data.role } : {}),
        ...(data.disabled === undefined ? {} : { disabledAt: data.disabled ? new Date() : null }),
        ...(data.password ? { passwordHash: await hashPassword(data.password) } : {}),
      },
      select: { id: true, email: true, name: true, role: true, disabledAt: true },
    });
    // A disabled account or a reset password ends every existing session and token.
    if (data.disabled || data.password) await signOutEverywhere(id);

    const changes = [
      data.role && data.role !== user.role ? `role ${user.role} → ${data.role}` : null,
      data.disabled === true ? "disabled" : data.disabled === false && user.disabledAt ? "enabled" : null,
      data.password ? "password reset" : null,
      data.name && data.name !== user.name ? "renamed" : null,
    ].filter(Boolean);
    if (changes.length) {
      await audit("admin.user_updated", { userId: admin.id, email: admin.email, detail: `${user.email}: ${changes.join(", ")}` });
    }
    return NextResponse.json(updated);
  },
  { superadmin: true },
);

/** Deletes a user and all their data. */
export const DELETE = route<Ctx>(
  async (_req, ctx, admin) => {
    const { id } = await ctx.params;
    if (id === admin.id) throw new ApiError(409, "You cannot delete your own account");
    const user = await db.user.findUnique({ where: { id } });
    if (!user) notFound("User");
    if (user.role === "SUPERADMIN") await assertNotLastSuperadmin(id);
    await db.$transaction([
      // Questions block subject deletion (ON DELETE RESTRICT), so they go first.
      db.questionLog.deleteMany({ where: { subject: { userId: id } } }),
      db.user.delete({ where: { id } }),
    ]);
    await audit("admin.user_deleted", { userId: admin.id, email: admin.email, detail: user.email });
    return NextResponse.json({ ok: true });
  },
  { superadmin: true },
);
