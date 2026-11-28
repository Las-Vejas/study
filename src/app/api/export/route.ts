import { toCsv } from "@/lib/csv";
import { route } from "@/server/api";
import { db } from "@/server/db";

export const GET = route(async (_req, _ctx, user) => {
  const owned = { subject: { userId: user.id } };
  const [subjects, topics, papers, questions] = await Promise.all([
    db.subject.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
    db.topic.findMany({ where: owned, orderBy: [{ subjectId: "asc" }, { number: "asc" }] }),
    db.paper.findMany({ where: owned, orderBy: [{ subjectId: "asc" }, { code: "asc" }] }),
    db.questionLog.findMany({ where: owned, orderBy: { createdAt: "asc" } }),
  ]);
  const csv = toCsv({ subjects, topics, papers, questions });
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="study-tracker-${date}.csv"`,
    },
  });
});
