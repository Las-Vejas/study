import { getBaseUrl } from "@/server/base-url";
import { calendarFeed } from "@/server/services/calendar";

export const dynamic = "force-dynamic";

/** Private, read-only iCal feed. The secret token in the URL is the only credential. */
export async function GET(req: Request, ctx: RouteContext<"/api/calendar/feed/[token]">) {
  const { token } = await ctx.params;
  const ics = await calendarFeed(token.replace(/\.ics$/, ""), getBaseUrl(req));
  if (!ics) return new Response("Not found", { status: 404 });
  return new Response(ics, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "private, max-age=300", "Content-Disposition": 'inline; filename="study-tracker.ics"' },
  });
}
