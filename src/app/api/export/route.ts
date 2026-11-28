import { route } from "@/server/api";
import { exportQuestionsCsv } from "@/server/services/backup";

export const GET = route(async (_req, _ctx, user) => {
  const csv = await exportQuestionsCsv(user.id);
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="study-tracker-${date}.csv"`,
    },
  });
});
