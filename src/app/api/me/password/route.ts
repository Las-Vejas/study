import { NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/password";
import { changePasswordSchema } from "@/lib/validation";
import { ApiError, parseBody, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

/** Changes the password and signs out every other session. */
export const POST = route(async (req, _ctx, user) => {
  const { currentPassword, newPassword } = await parseBody(req, changePasswordSchema);
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(currentPassword, row.passwordHash))) {
    throw new ApiError(400, "Validation failed", { currentPassword: "Current password is wrong" });
  }
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(newPassword) } }),
    db.session.deleteMany({ where: { userId: user.id, id: { not: user.sessionId } } }),
  ]);
  await audit("user.password_changed", { userId: user.id, email: user.email });
  return NextResponse.json({ ok: true });
});
