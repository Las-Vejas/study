# Claude inbox

The Claude inbox is how Study Tracker uses Claude without an API key: you put work in the inbox, Claude picks it up through the [Study Tracker connector](/docs/mcp), and the results come back for you to check.

## What Claude can do

| Task | You give | You get back |
| --- | --- | --- |
| **Mark my answer** | Photo or PDF of your answer (and the question), mark scheme optional | Marks and feedback per question, to review |
| **Mark a whole test** | All the pages of a test, ideally the mark scheme, and the test it belongs to | Every question marked, to review; the test's total |
| **Extract questions** | A past paper PDF | Quiz questions in your bank, plus a quiz made from them |
| **Mark quiz answers** | Created for you when you finish a quiz with long answers | Marks against each question's mark scheme, to review |

## Step by step (claude.ai or Claude Desktop)

1. Connect Study Tracker once: **Settings → Connectors → Add custom connector** in Claude, with the URL from **Settings → AI connections**.
2. In Study Tracker, open **Claude inbox → New task** (or **Mark with Claude** on a test, or **Send to Claude** on a file).
3. Choose what Claude should do, upload or pick the files, add the mark scheme if you have it, and click **Send to Claude inbox**.
4. The task page shows a short prompt, e.g. *"Use Study Tracker to process task T-12 …"*. Click **Copy prompt for Claude** and paste it into a new chat in Claude.
5. Claude reads the task (`task_read`), looks at every page (`file_get_pages`, which gives it PDF pages as images plus their text), marks them and submits a draft (`marking_submit`).
6. Back in Study Tracker the task says **Ready to review** (the inbox badge and Today show it). Open it.
7. Check each question: change the topic, the score or the mistake type, and untick any you don't want. Click **Accept**. The questions become question logs linked to the test and to the exact file page, and count in your topic stats. **Ask Claude to redo it** puts the task back in the inbox.

## Step by step (Claude Code)

```bash
claude mcp add --transport http study-tracker https://<host>/api/mcp --header "Authorization: Bearer stp_…"
claude "Use Study Tracker to process task T-12"
```

Or, in a running session, use the `/mcp__study-tracker__process_task` prompt with `T-12`.

## Without the copy button

These sentences work in any Claude chat with the connector on:

- *"Mark my latest upload in Study Tracker."*
- *"Process my waiting Study Tracker tasks."*
- *"Turn the past paper in task T-7 into quiz questions."*

## Mark schemes

Claude **never invents a mark scheme**. If you didn't attach or type one, it marks from its own knowledge, says so in the feedback, and the review screen shows **No mark scheme** on those questions. A draft can't claim a mark scheme was used when none was given.

## What each result contains

Per question: number, subject, topic (or a **suggested new topic** if none of yours fits; tick **Create Claude's suggested topics** when accepting), marks available and awarded, command word, mistake type, feedback, what a full-mark answer needed, how confident Claude is, and whether a mark scheme was used.

## If Claude can't do it

Claude can report that a task can't be done (blurry photo, missing pages); the task shows the reason. **Try again** puts it back in the inbox.

The inbox needs a connection; it doesn't work offline.
