# Superadmin

Superadmins manage accounts and watch the app. Open the profile card, then **Superadmin** (the item only appears for superadmins; anyone else gets "page not found" at `/admin`).

## The first superadmin

The first superadmin is created on start-up from the `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` environment variables (see [Self-hosting](/docs/self-hosting)). If the database came from the earlier single-user version of the app, its data is given to this account.

The password is only set when the account is first created. To get back in after losing it, start the app once with `SUPERADMIN_RESET_PASSWORD=true`, then remove the variable again.

## Dashboard

| Section | Shows |
| --- | --- |
| Users | Total accounts, how many can sign in, how many are superadmins |
| Questions logged | All users, with this week's count and subject and topic totals |
| Active sessions | Sessions seen in the last 7 days |
| Failed sign-ins | Last 24 hours; red at 10 or more |
| Questions per day | All users, last 30 days, in your time zone |
| System | Database status and size, uptime, Node.js version, live token counts |
| Recent activity | The last 40 events: sign-ins, failed sign-ins, password and email changes, tokens, connected apps, imports and user management |
| MCP clients | Apps registered through OAuth |
| Storage | Bytes and files per user and in total, whether the bucket is reachable (and how fast), the file size limit and quotas |
| Claude inbox | Tasks waiting, to review, done and failed across the app |
| Study time | Study time across the app in the last 7 and 30 days, and how many people studied |

## Storage limits

In the Storage section set the **largest file** (default 25 MB) and the **default quota per user** (default 1 GB), and override the quota for one user (leave it empty to go back to the default). Uploads over a limit are refused with a clear message.

## Managing users

Click **Add user** and enter a name, email, temporary password (8+ characters) and role. By default they pick their own subjects on first sign-in; tick **Give them the starting subjects** to give them Physics, Computer Science and Biology instead. Share the password with them; they can change it in Settings.

Each user's menu (⋯) has:

- **Make superadmin / Remove superadmin**
- **Set password**: also signs them out everywhere and revokes their tokens
- **Sign out everywhere**: ends every session and revokes every token, including MCP connections
- **Disable / Enable account**: a disabled user cannot sign in or use the MCP server; their data is kept
- **Delete user**: deletes the account and all its data and files, permanently

Safety rules: you cannot disable or delete yourself, and the last active superadmin cannot be demoted, disabled or deleted.

## API and MCP

Every superadmin action is also an HTTP route under `/api/admin` and an `admin_*` MCP tool. They need a token with the **admin** permission, which only superadmins can grant.

## Privacy

Superadmins see counts, never another user's study data or files. To look at someone's data, ask them for a CSV export.
