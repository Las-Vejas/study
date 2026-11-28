import { NextResponse } from "next/server";
import { questionFiltersSchema, questionSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { createQuestion, findQuestions } from "@/server/data";

export const GET = route(async (req, _ctx, user) => {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const { sort, ...filters } = questionFiltersSchema.parse(params);
  return NextResponse.json(await findQuestions(user.id, filters, sort));
});

export const POST = route(async (req, _ctx, user) => {
  const data = await parseBody(req, questionSchema);
  return NextResponse.json(await createQuestion(user.id, data), { status: 201 });
});
