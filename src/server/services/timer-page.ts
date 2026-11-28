import "server-only";
import { startOfDay } from "@/lib/study";
import { formatTime } from "@/lib/datetime-input";
import { db } from "../db";

/** Today's study blocks, offered as tags on the timer page. */
export async function todayBlockOptions(user: { id: string; timeZone: string }) {
  const from = startOfDay(new Date(), user.timeZone);
  const blocks = await db.studyBlock.findMany({
    where: { userId: user.id, proposed: false, startsAt: { gte: from, lt: new Date(from.getTime() + 86400_000) } },
    include: { subject: { select: { name: true } }, topic: { select: { name: true } } },
    orderBy: { startsAt: "asc" },
  });
  return blocks.map((b) => ({
    id: b.id,
    subjectId: b.subjectId,
    topicId: b.topicId,
    label: `${formatTime(b.startsAt, user.timeZone)} ${b.subject.name}${b.topic ? ` · ${b.topic.name}` : ""} (${b.durationMinutes} min)`,
  }));
}
