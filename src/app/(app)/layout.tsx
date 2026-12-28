import { redirect } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { requireUser } from "@/server/auth";
import { loadCatalog } from "@/server/data";

// Every page reads live data from the database.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  // New accounts without subjects pick them first; once done or skipped, never again.
  if (!user.onboarded && (await loadCatalog(user.id)).length === 0) redirect("/welcome");
  return <AppFrame user={user}>{children}</AppFrame>;
}
