import { NextResponse } from "next/server";
import { topicSchema } from "@/lib/validation";
import { ApiError, parseBody, route } from "@/server/api";
import { createTopic, listTopics } from "@/server/data";

export const GET = route(async (req, _ctx, user) => {
  const subjectId = new URL(req.url).searchParams.get("subjectId");
  if (!subjectId) throw new ApiError(400, "subjectId is required", { subjectId: "Required" });
  return NextResponse.json(await listTopics(user.id, subjectId));
});

export const POST = route(async (req, _ctx, user) => {
  const data = await parseBody(req, topicSchema);
  return NextResponse.json(await createTopic(user.id, data), { status: 201 });
});
