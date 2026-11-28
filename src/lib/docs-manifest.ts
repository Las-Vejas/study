/** Order and titles of the pages in /docs. The content lives in docs/<slug>.md. */
export const DOCS = [
  { slug: "index", title: "Overview", description: "What Study Tracker does and where to start." },
  { slug: "getting-started", title: "Getting started", description: "Sign in, set your time zone and log your first question." },
  { slug: "logging-questions", title: "Logging questions", description: "Every field of the question form and the rules it checks." },
  { slug: "subjects-topics-papers", title: "Subjects, topics and papers", description: "Organise what you study." },
  { slug: "dashboard-and-insights", title: "Dashboard and insights", description: "How every number and chart is calculated." },
  { slug: "import-export", title: "Import and export (CSV)", description: "The CSV format and how imports handle bad rows." },
  { slug: "mcp", title: "AI assistants (MCP)", description: "Connect Claude and other MCP clients, and every tool they can use." },
  { slug: "api", title: "HTTP API", description: "Routes, request bodies and error format." },
  { slug: "account", title: "Your account", description: "Profile, password, sessions and access tokens." },
  { slug: "superadmin", title: "Superadmin", description: "Managing users and watching the app." },
  { slug: "self-hosting", title: "Self-hosting", description: "Docker, environment variables and deploying on Orchard." },
] as const;

export type DocSlug = (typeof DOCS)[number]["slug"];

export function findDoc(slug: string) {
  return DOCS.find((d) => d.slug === slug);
}
