import { NextResponse } from "next/server";
import { route } from "@/server/api";
import { loadInsights } from "@/server/data";

export const GET = route(async (req, _ctx, user) => {
  const subjectId = new URL(req.url).searchParams.get("subjectId") || null;
  return NextResponse.json(await loadInsights(user, subjectId));
});
