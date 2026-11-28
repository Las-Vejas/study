import { NextResponse } from "next/server";
import { questionSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { deleteQuestion, getQuestion, updateQuestion } from "@/server/data";

type Ctx = RouteContext<"/api/questions/[id]">;

export const GET = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  return NextResponse.json(await getQuestion(user.id, id));
});

// Full update: the form always sends every field, so the rules are re-checked as a whole.
export const PUT = route<Ctx>(async (req, ctx, user) => {
  const { id } = await ctx.params;
  const data = await parseBody(req, questionSchema);
  return NextResponse.json(await updateQuestion(user.id, id, data));
});

export const DELETE = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  await deleteQuestion(user.id, id);
  return NextResponse.json({ ok: true });
});
