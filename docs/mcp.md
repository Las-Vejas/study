# AI assistants (MCP)

Study Tracker has an **MCP server** (Model Context Protocol). An AI assistant connected to it can read your subjects, stats and insights, and log or edit questions for you. For example: *"Log P2 June 2023 variant 2, question 3(b), kinematics, 3 out of 4, I forgot the units"* or *"Which Physics topics should I practise this week?"*

The assistant acts as **you**: it sees only your data and can do what you can do in the app, except change your account or password.

## Server URL

```
https://<your-study-tracker>/api/mcp
```

You can copy it from **Settings → AI connections**. The transport is Streamable HTTP.

## claude.ai and Claude Desktop

1. In Claude, open **Settings → Connectors → Add custom connector**.
2. Paste the server URL and add it.
3. Click **Connect**. A Study Tracker page opens: sign in if needed, then click **Allow**.

This uses OAuth, so you do not need a token. The connection shows up in **Settings → AI connections → Connected apps**, where you can disconnect it.

## Claude Code and other CLI clients

1. In Study Tracker, open **Settings → AI connections** and click **New token**. Copy the token; it is shown only once.
2. Run:

```bash
claude mcp add --transport http study-tracker https://<your-study-tracker>/api/mcp \
  --header "Authorization: Bearer <token>"
```

Any MCP client that can send a header works the same way: send `Authorization: Bearer <token>` with each request.

## Tools

Subjects can be given by **name, code or id** ("Physics", "9702"). Topics by **number or name** within the subject (3, "Dynamics"). Papers by **code** ("P4").

| Tool | What it does |
| --- | --- |
| `list_subjects` | Your subjects with topic, paper and question counts |
| `get_subject` | One subject's topics (numbers and names) and papers (codes) |
| `log_question` | Log a question: subject, topic, paper, session, variant, question_number, subtopic, marks, score, command_word, mistake_type, notes |
| `list_questions` | Questions, newest first. Filters: subject, topic, paper, mistake_type, min_percent, max_percent, oldest_first, limit (default 20, max 200) |
| `update_question` | Change any fields of a question by id. Fields you leave out stay the same |
| `delete_question` | Delete a question by id (marked destructive, so clients ask first) |
| `get_stats` | Dashboard numbers: average, this week, per-topic or per-subject averages, weakest topics |
| `get_insights` | Weekly trend, mistakes, command words, papers, streaks, topics to revisit, improving and slipping topics |
| `get_topic` | One topic's average, most common mistake and recent questions |
| `add_subject` | Create a subject |
| `add_topic` | Add a topic (number defaults to the next free one) |
| `add_paper` | Add a paper |
| `read_docs` | Read any of these docs pages |

The same rules apply as in the app: the score cannot exceed the marks, and the topic must belong to the subject. When a call breaks a rule, the tool returns an error message the assistant can read and fix.

## Resources

Each docs page is also an MCP resource at `docs://study-tracker/<page>`, e.g. `docs://study-tracker/logging-questions`.

## Security

- Personal access tokens start with `stp_`. OAuth access tokens (`sto_`) last 1 hour and are refreshed automatically with a refresh token (`str_`) that lasts 30 days and changes on every use.
- Only a hash of each token is stored.
- Revoke a token or disconnect an app any time in **Settings → AI connections**. Changing your password does not revoke tokens. Being disabled by a superadmin, or a superadmin setting your password, revokes them all.

## How OAuth works (for client developers)

| Endpoint | Purpose |
| --- | --- |
| `GET /.well-known/oauth-protected-resource` | Protected resource metadata (RFC 9728) for `/api/mcp` |
| `GET /.well-known/oauth-authorization-server` | Authorization server metadata (RFC 8414) |
| `POST /oauth/register` | Dynamic client registration (RFC 7591). Public clients only; redirect URIs must be https, or http on localhost |
| `GET /oauth/authorize` | Sign-in and consent page. Authorization code flow with PKCE `S256` (required) |
| `POST /oauth/token` | `authorization_code` and `refresh_token` grants |
| `POST /oauth/revoke` | Token revocation (RFC 7009) |

Scope: `mcp`. A request to `/api/mcp` without a valid token gets `401` with a `WWW-Authenticate` header pointing at the resource metadata.
