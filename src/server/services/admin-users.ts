import "server-only";
import type { z } from "zod";
import { hashPassword } from "@/lib/password";
import { createStarterSubjects } from "@/lib/starter";
import type { adminUserCreateSchema, adminUserUpdateSchema } from "@/lib/validation";
import { assertNotLastSuperadmin, listUsersWithCounts, questionCountsByUser, signOutEverywhere } from "../admin";
import { ApiError } from "../api";
import { audit } from "../audit";
import { db } from "../db";

type Admin = { id: string; email: string };

/** Every user with counts (never their study data). */
export async function adminListUsers() {
  const [users, counts] = await Promise.all([listUsersWithCounts(), questionCountsByUser()]);
  return users.map(({ passwordHash, ...u }) => ({ ...u, canSignIn: !!passwordHash, questions: counts.get(u.id) ?? 0 }));
}

export async function adminCreateUser(admin: Admin, data: z.output<typeof adminUserCreateSchema>) {
  const user = await db.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        passwordHash: await hashPassword(data.password),
        // With starting subjects there is nothing to pick, so skip the welcome picker.
        onboardedAt: data.starterSubjects ? new Date() : null,
      },
      select: { id: true, email: true, name: true, role: true },
    });
    if (data.starterSubjects) await createStarterSubjects(tx, created.id);
    return created;
  });
  await audit("admin.user_created", { userId: admin.id, email: admin.email, detail: `${user.email} (${user.role})` });
  return user;
}

export async function adminUpdateUser(admin: Admin, id: string, data: z.output<typeof adminUserUpdateSchema>) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, "User not found");
  if (id === admin.id && data.disabled) throw new ApiError(409, "You cannot disable your own account");
  const losingSuperadmin = user.role === "SUPERADMIN" && ((data.role && data.role !== "SUPERADMIN") || data.disabled === true);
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
  if (changes.length) await audit("admin.user_updated", { userId: admin.id, email: admin.email, detail: `${user.email}: ${changes.join(", ")}` });
  return updated;
}

/** Deletes a user and all their data. */
export async function adminDeleteUser(admin: Admin, id: string) {
  if (id === admin.id) throw new ApiError(409, "You cannot delete your own account");
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, "User not found");
  if (user.role === "SUPERADMIN") await assertNotLastSuperadmin(id);
  // Delete their stored files first so no objects are left in the bucket.
  const files = await db.file.findMany({ where: { userId: id }, select: { key: true } });
  if (files.length) {
    const { deleteObject } = await import("../storage");
    for (const f of files) await deleteObject(f.key).catch(() => {});
  }
  await db.$transaction([
    // Questions block subject deletion (ON DELETE RESTRICT), so they go first.
    db.questionLog.deleteMany({ where: { subject: { userId: id } } }),
    db.user.delete({ where: { id } }),
  ]);
  await audit("admin.user_deleted", { userId: admin.id, email: admin.email, detail: user.email });
  return { ok: true };
}

export async function adminSignOutUser(admin: Admin, id: string) {
  const user = await db.user.findUnique({ where: { id }, select: { email: true } });
  if (!user) throw new ApiError(404, "User not found");
  await signOutEverywhere(id);
  await audit("admin.user_signed_out", { userId: admin.id, email: admin.email, detail: user.email });
  return { ok: true };
}
