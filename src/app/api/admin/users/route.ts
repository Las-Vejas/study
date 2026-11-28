import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { createStarterSubjects } from "@/lib/starter";
import { adminUserCreateSchema } from "@/lib/validation";
import { listUsersWithCounts, questionCountsByUser } from "@/server/admin";
import { parseBody, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

export const GET = route(
  async () => {
    const [users, counts] = await Promise.all([listUsersWithCounts(), questionCountsByUser()]);
    return NextResponse.json(
      users.map(({ passwordHash, ...u }) => ({ ...u, canSignIn: !!passwordHash, questions: counts.get(u.id) ?? 0 })),
    );
  },
  { superadmin: true },
);

export const POST = route(
  async (req, _ctx, admin) => {
    const data = await parseBody(req, adminUserCreateSchema);
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { name: data.name, email: data.email, role: data.role, passwordHash: await hashPassword(data.password) },
        select: { id: true, email: true, name: true, role: true },
      });
      if (data.starterSubjects) await createStarterSubjects(tx, created.id);
      return created;
    });
    await audit("admin.user_created", { userId: admin.id, email: admin.email, detail: `${user.email} (${user.role})` });
    return NextResponse.json(user, { status: 201 });
  },
  { superadmin: true },
);
