# Study Tracker

Study Tracker is a study companion: it times your studying, plans your revision around your tests, gives you quizzes, and, with Claude, marks your work from a photo and keeps track of how you're doing per topic.

## What you can do

- **Time your study** with a Pomodoro timer, a stopwatch or a countdown. The timer keeps going across reloads and devices, and stopping it saves the session. See [Study timer](/docs/timer).
- **Plan** tests and study blocks on a calendar, and let Claude draft a revision plan for you to accept. See [Calendar and plans](/docs/calendar-and-plans).
- **Track tests**: results, grades from boundaries, and the papers kept for revision. See [Tests and results](/docs/tests).
- **Mark work with Claude**: upload a photo or PDF, paste one prompt into Claude, then review the marks before they're saved. See [Claude inbox](/docs/claude-inbox).
- **Practise** with quizzes Claude writes, or ones taken from past papers. See [Quiz](/docs/quiz).
- **See your progress**: topic mastery, test results over time, study time and insights. See [Progress and insights](/docs/dashboard-and-insights).
- **Keep files** (papers, mark schemes, answers) and view them in the app, even offline. See [Files](/docs/files).
- **Use it on your phone** as an installed app that keeps working offline. See [Offline and the app](/docs/offline).
- The **question log** of past paper questions, **CSV import/export** and **subjects and topics** are still there under **More**. See [Logging questions](/docs/logging-questions).

## Claude, without an API key

Study Tracker never calls an AI model itself. Claude (claude.ai, Claude Desktop or Claude Code) connects to it as an MCP connector and does the AI work in your own Claude account. See [AI assistants (MCP)](/docs/mcp).

## Accounts

Each person has their own account and only sees their own data. A **superadmin** adds users and watches app-wide activity, but never sees another user's study data. See [Your account](/docs/account) and [Superadmin](/docs/superadmin).

## For developers and AI agents

- The HTTP API is described in [HTTP API](/docs/api), with an OpenAPI document at `/api/openapi.json`.
- An index of these docs is at `/llms.txt`; all of them in one file are at `/llms-full.txt`.
- Any page is also Markdown: add `.md` to its URL, e.g. `/docs/claude-inbox.md`.
- Through MCP, the `docs_read` tool and `docs://study-tracker/<page>` resources return the same pages.
