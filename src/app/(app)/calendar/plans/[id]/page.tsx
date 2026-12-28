import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlanReview } from "@/components/calendar/plan-review";
import { ApiError } from "@/server/api";
import { requireUser } from "@/server/auth";
import { getPlan } from "@/server/services/calendar";

export const metadata: Metadata = { title: "Revision plan" };

export default async function PlanPage({ params }: PageProps<"/calendar/plans/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const plan = await getPlan(user.id, id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });
  return (
    <PlanReview plan={JSON.parse(JSON.stringify(plan))} />
  );
}
