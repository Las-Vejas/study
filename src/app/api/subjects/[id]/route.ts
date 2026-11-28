import { NextResponse } from "next/server";
import { subjectSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { deleteSubject, getSubject, listPapers, listTopics, updateSubject } from "@/server/data";

type Ctx = RouteContext<"/api/subjects/[id]">;

export const GET = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  const subject = await getSubject(user.id, id);
  const [topics, papers] = await Promise.all([listTopics(user.id, id), listPapers(user.id, id)]);
  return NextResponse.json({ ...subject, topics, papers });
});

export const PATCH = route<Ctx>(async (req, ctx, user) => {
  const { id } = await ctx.params;
  const data = await parseBody(req, subjectSchema);
  return NextResponse.json(await updateSubject(user.id, id, data));
});

/** 409 if the subject has questions, unless `?deleteQuestions=true` (the UI asks first). */
export const DELETE = route<Ctx>(async (req, ctx, user) => {
  const { id } = await ctx.params;
  const force = new URL(req.url).searchParams.get("deleteQuestions") === "true";
  return NextResponse.json({ ok: true, ...(await deleteSubject(user.id, id, force)) });
});
