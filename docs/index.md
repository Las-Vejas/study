# Study Tracker

Study Tracker is a web app for logging past paper exam questions. For every question you record the marks available and the marks you got, and the app shows which topics you need to practise.

## What you can do

- **Log questions** with their subject, paper, session, topic, marks, score, command word and the kind of mistake you made. See [Logging questions](/docs/logging-questions).
- **Organise subjects, topics and papers.** Every user starts with Physics (9702, 26 topics, papers P1–P6), Computer Science (9608) and Biology (9700). See [Subjects, topics and papers](/docs/subjects-topics-papers).
- **See your progress** on the dashboard: average score, questions this week, every topic with a progress bar, and your five weakest topics. See [Dashboard and insights](/docs/dashboard-and-insights).
- **Get insights**: weekly trend, mistakes, command words, papers, streaks, topics to revisit, and topics getting better or worse.
- **Import and export** all your data as CSV. See [Import and export](/docs/import-export).
- **Connect AI assistants** such as Claude through the MCP server, so they can read your stats and log questions for you. See [AI assistants (MCP)](/docs/mcp).

## Accounts

Each person has their own account and only sees their own data. A **superadmin** adds users and can see app-wide activity, but never another user's questions or notes. See [Your account](/docs/account) and [Superadmin](/docs/superadmin).

## For AI agents

- An index of these docs is at `/llms.txt`. All of them in one file are at `/llms-full.txt`.
- Any page is also available as Markdown: add `.md` to its URL, e.g. `/docs/mcp.md`.
- Through MCP, the `read_docs` tool and `docs://study-tracker/<page>` resources return the same pages.
