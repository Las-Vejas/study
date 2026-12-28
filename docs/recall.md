# Recall

[Recall](https://recall.vejas.zip) is a separate app for flashcards. Connect it, and the time you spend on cards there is logged here as study sessions, so it counts towards your [goal and streak](/docs/timer) and shows up in [Progress](/docs/dashboard-and-insights).

## Connecting

1. In Recall, open **Account settings → API tokens** and create a token.
2. Here, open **Settings → Recall**, paste the token and choose **Connect**. Time is logged from that moment. Tick **Also log the last 30 days** to include earlier cards. If you forgot, disconnect and connect again with it ticked: only time that isn't logged yet is added.

Each user connects their own account. The token is stored encrypted, never shown again, and only used to read when you studied.

## Subjects

Every Recall folder belongs to one subject. A folder with a subject's code or name in it, such as "Biology 9700", is matched by itself. Choose the others under **Settings → Recall**, or **Don't log**. A deck outside any folder has its own line.

Time in a folder without a match waits until you choose a subject for it or **Don't log**. Changing the subject later only affects new sessions.

## What counts as a session

- Cards with less than 10 minutes between them are one session. It is logged once you have stopped for 10 minutes.
- The studied time is how long the cards were open, at most 5 minutes per card. Sessions under a minute are left out.
- **Time is not counted twice.** Cards you answered during a session that is already logged, or while the timer was running, are left out.
- Cards answered during a planned study block of the same subject count towards that block.
- Cards answered in a chat with Claude only count if Claude passed on how long they took. Reviews imported from Anki are left out.

## When

Right after connecting, with **Log now**, and by itself when you open Today, the timer or Progress, at most every 10 minutes. Nothing is lost if you don't open the app for a while.

You can edit or delete these sessions like any other, and a deleted one does not come back. **Disconnecting** deletes the token. The logged sessions stay.
