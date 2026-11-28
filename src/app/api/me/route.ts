import { NextResponse } from "next/server";
import { profileSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

export const GET = route(async (_req, _ctx, user) =>
  NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role, timeZone: user.timeZone }),
);

export const PATCH = route(async (req, _ctx, user) => {
  const data = await parseBody(req, profileSchema);
  const updated = await db.user.update({
    where: { id: user.id },
    data: { name: data.name, email: data.email, timezone: data.timeZone },
    select: { id: true, name: true, email: true, timezone: true },
  });
  if (data.email !== user.email) await audit("user.email_changed", { userId: user.id, email: data.email, detail: `from ${user.email}` });
  return NextResponse.json(updated);
});
