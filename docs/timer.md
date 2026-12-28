# Study timer

Open **Timer** in the navigation. While a timer runs, a small **mini-player** with pause/resume and stop stays visible on every page: in the corner on a laptop, and above the bottom bar on a phone.

## Modes

| Mode | What it does |
| --- | --- |
| **Pomodoro** | Focus, short break, focus, short break … and a long break after a set number of focus periods. Defaults: 25 min focus, 5 min short break, 15 min long break, a long break after 4 focus periods. |
| **Stopwatch** | Counts up until you stop it. |
| **Timer** | Counts down from the minutes you choose. |

Change the durations in **Settings → Timer and goals**. With **Start the next phase automatically** off (the default), the timer waits at the end of each phase until you press **Start break** / **Start focus**. **Skip** ends the current phase now.

## Tags

Every timer has a **subject** and optionally a **topic** and a **study block** from your calendar. You can change them while the timer runs. Starting the timer from a study block (on Today or the calendar) tags it with that block, so the block shows how much of it you actually did.

## The timer lives on the server

Study Tracker stores only when the timer started, when it was paused, resumed or skipped, and its settings. The phase and the time left are worked out from those timestamps every second, so:

- reloading the page or closing the tab doesn't stop it;
- you can start it on your laptop and stop it on your phone;
- if the app was closed through several phases (with auto-start on), it catches up correctly;
- if two devices change the timer at the same moment, the second one is told and shown the latest version.

## Sessions

Stopping the timer saves a **study session**: subject, topic, mode, start and end, **focused time** (breaks and pauses are not counted), pomodoros completed, and an optional note. **Discard** throws it away.

You can also **add a session by hand** for time you studied without the timer, and edit or delete any session, from the Timer page or Today.

## Alerts

When a phase ends you hear a short chime and, if you allowed notifications, get a notification.

Limits you should know about:

- **A closed tab cannot ring.** The chime and notification come from the open page. The timer itself keeps going and is correct when you come back.
- **iPhone and iPad:** notifications only work in the **installed app** (Share → Add to Home Screen, iOS 16.4 or later). Even then, iOS may delay or skip them when the app is in the background.
- On Android and desktop browsers, notifications work while the browser is running, but the browser may slow timers in background tabs, so an alert can arrive a few seconds late.

## Daily goal and streak

Set a **daily goal** in minutes in **Settings → Timer and goals**. Today and the Timer page show progress today and this week (the weekly goal is 7 × the daily goal).

Your **study streak** counts days in a row with at least one timed session or one logged question, in your own time zone. If you haven't studied yet today, yesterday's streak still counts until the day ends.

## Stats

**Progress → Study time** shows time per day (last 30 days), per week (last 12 weeks), per subject and per topic, and planned vs actual time for your study blocks.

## Offline

The timer keeps running without a connection: changes are applied on your device and sent when you're back online. See [Offline and the app](/docs/offline).
