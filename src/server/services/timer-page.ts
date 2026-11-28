import "server-only";

/** Today's study blocks, offered as tags on the timer page. */
export async function todayBlockOptions(user: { id: string; timeZone: string }): Promise<{ id: string; label: string; subjectId: string; topicId: string | null }[]> {
  void user;
  return [];
}
