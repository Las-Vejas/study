import { NextResponse } from "next/server";
import { topicUpdateSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { deleteTopic, getTopic, updateTopic } from "@/server/data";

type Ctx = RouteContext<"/api/topics/[id]">;

export const GET = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  return NextResponse.json(await getTopic(user.id, id));
});

export const PATCH = route<Ctx>(async (req, ctx, user) => {
  const { id } = await ctx.params;
  const data = await parseBody(req, topicUpdateSchema);
  return NextResponse.json(await updateTopic(user.id, id, data));
});

export const DELETE = route<Ctx>(async (req, ctx, user) => {
  const { id } = await ctx.params;
  const force = new URL(req.url).searchParams.get("deleteQuestions") === "true";
  return NextResponse.json({ ok: true, ...(await deleteTopic(user.id, id, force)) });
});
