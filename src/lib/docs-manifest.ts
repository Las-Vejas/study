/** Order and titles of the pages in /docs. The content lives in docs/<slug>.md. */
export const DOCS = [
  { slug: "index", title: "Overview", description: "What Study Tracker does and where to start." },
  { slug: "getting-started", title: "Getting started", description: "Sign in, set up your subjects and settings, and connect Claude." },
  { slug: "timer", title: "Study timer", description: "Pomodoro, stopwatch and countdown, sessions, alerts, goals and streaks." },
  { slug: "calendar-and-plans", title: "Calendar and plans", description: "Study blocks, tests on the calendar, Claude's revision plans and the calendar feed." },
  { slug: "tests", title: "Tests and results", description: "Tests, results, grade boundaries and test files." },
  { slug: "claude-inbox", title: "Claude inbox", description: "Marking and extraction with Claude, step by step." },
  { slug: "quiz", title: "Quiz", description: "The question bank, quizzes from Claude and practice shortcuts." },
  { slug: "files", title: "Files", description: "Uploading, viewing, storage limits and backups." },
  { slug: "offline", title: "Offline and the app", description: "Installing the app and what works without a connection." },
  { slug: "logging-questions", title: "Question log", description: "Logging past paper questions: every field and the rules it checks." },
  { slug: "bracket", title: "Bracket", description: "Copy your scores and mistakes from Bracket, the past-paper app." },
  { slug: "recall", title: "Recall", description: "Log your flashcard time from Recall as study sessions." },
  { slug: "subjects-topics-papers", title: "Subjects, topics and papers", description: "Organise what you study." },
  { slug: "dashboard-and-insights", title: "Progress and insights", description: "How every number and chart is calculated." },
  { slug: "import-export", title: "Import and export (CSV)", description: "The CSV format and how imports handle bad rows." },
  { slug: "mcp", title: "AI assistants (MCP)", description: "Connect Claude, permissions, and every tool and prompt." },
  { slug: "api", title: "HTTP API", description: "Every route, authentication, errors and the OpenAPI document." },
  { slug: "account", title: "Your account", description: "Profile, password, sessions and access tokens." },
  { slug: "superadmin", title: "Superadmin", description: "Managing users and watching the app." },
  { slug: "self-hosting", title: "Self-hosting", description: "Docker, environment variables and deploying on Orchard." },
] as const;

export type DocSlug = (typeof DOCS)[number]["slug"];

export function findDoc(slug: string) {
  return DOCS.find((d) => d.slug === slug);
}
