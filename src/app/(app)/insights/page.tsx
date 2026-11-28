import { redirect } from "next/navigation";

// Insights moved into Progress.
export default async function InsightsRedirect({ searchParams }: PageProps<"/insights">) {
  const { subject } = await searchParams;
  redirect(typeof subject === "string" ? `/progress?view=insights&subject=${encodeURIComponent(subject)}` : "/progress?view=insights");
}
