import { NextResponse } from "next/server";
import { subjectSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { createSubject, listSubjects } from "@/server/data";

export const GET = route(async (_req, _ctx, user) => NextResponse.json(await listSubjects(user.id)));

export const POST = route(async (req, _ctx, user) => {
  const data = await parseBody(req, subjectSchema);
  return NextResponse.json(await createSubject(user.id, data), { status: 201 });
});
