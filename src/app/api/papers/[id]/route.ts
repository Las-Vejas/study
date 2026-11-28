import { NextResponse } from "next/server";
import { paperUpdateSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { deletePaper, getPaper, updatePaper } from "@/server/data";

type Ctx = RouteContext<"/api/papers/[id]">;

export const GET = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  return NextResponse.json(await getPaper(user.id, id));
});

export const PATCH = route<Ctx>(async (req, ctx, user) => {
  const { id } = await ctx.params;
  const data = await parseBody(req, paperUpdateSchema);
  return NextResponse.json(await updatePaper(user.id, id, data));
});

export const DELETE = route<Ctx>(async (_req, ctx, user) => {
  const { id } = await ctx.params;
  await deletePaper(user.id, id);
  return NextResponse.json({ ok: true });
});
