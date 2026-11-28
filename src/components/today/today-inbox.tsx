import { DraftBanner } from "./today-extras";

/** Claude inbox items and drafts waiting for review. */
export async function TodayInbox({ user, drafts }: { user: { id: string }; drafts: { id: string; title: string; blocks: number }[] }) {
  void user;
  if (drafts.length === 0) return null;
  return (
    <div className="mt-6 grid gap-2">
      <DraftBanner drafts={drafts} />
    </div>
  );
}
