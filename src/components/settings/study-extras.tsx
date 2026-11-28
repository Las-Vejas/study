import { feedStatus, getAvailability } from "@/server/services/calendar";
import { AvailabilityEditor } from "./availability-editor";
import { CalendarFeedCard } from "./calendar-feed";
import { StorageUsage } from "./storage-usage";

/** Availability windows, the calendar feed and storage usage. */
export async function StudyExtras({ user, baseUrl }: { user: { id: string; timeZone: string }; baseUrl: string }) {
  void baseUrl;
  const [availability, feed] = await Promise.all([getAvailability(user.id), feedStatus(user.id)]);
  return (
    <>
      <AvailabilityEditor initial={availability.windows} timeZone={user.timeZone} />
      <CalendarFeedCard enabled={feed.enabled} />
      <StorageUsage userId={user.id} />
    </>
  );
}
