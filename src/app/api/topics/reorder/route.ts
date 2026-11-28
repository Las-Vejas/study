import { NextResponse } from "next/server";
import { topicReorderSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { reorderTopics } from "@/server/data";

export const POST = route(async (req, _ctx, user) => {
  const { subjectId, topicIds } = await parseBody(req, topicReorderSchema);
  await reorderTopics(user.id, subjectId, topicIds);
  return NextResponse.json({ ok: true });
});
