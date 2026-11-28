import { NextResponse } from "next/server";
import { paperSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { createPaper, listPapers } from "@/server/data";

export const GET = route(async (req, _ctx, user) => {
  const subjectId = new URL(req.url).searchParams.get("subjectId");
  return NextResponse.json(await listPapers(user.id, subjectId));
});

export const POST = route(async (req, _ctx, user) => {
  const data = await parseBody(req, paperSchema);
  return NextResponse.json(await createPaper(user.id, data), { status: 201 });
});
