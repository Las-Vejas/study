import type { Metadata } from "next";
import { CalendarView } from "@/components/calendar/calendar-view";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/server/auth";
import { listPlans } from "@/server/services/calendar";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  const user = await requireUser();
  const sp = await searchParams;
  const drafts = await listPlans(user.id, { status: "DRAFT" });
  const view = ["month", "week", "agenda"].includes(String(sp.view)) ? (sp.view as "month" | "week" | "agenda") : null;
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : null;
  return (
    <>
      <PageHeader title="Calendar" description={`Tests and study blocks · ${user.timeZone}`} />
      <CalendarView initialView={view} initialDate={date} draftPlans={drafts.map((p) => ({ id: p.id, title: p.title, blocks: p.blocks.length }))} />
    </>
  );
}
