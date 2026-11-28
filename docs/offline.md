# Offline and the app

## Install it

Study Tracker can be installed like an app:

- **iPhone / iPad (Safari):** Share → **Add to Home Screen**.
- **Android (Chrome):** menu → **Install app**.
- **Desktop (Chrome, Edge):** the install icon in the address bar.

The installed app opens full screen, and on iPhone it is the only way to get timer notifications.

## What works offline

| Works offline | Needs a connection |
| --- | --- |
| Today, the Timer and the Calendar, once opened on this device | The Claude inbox and marking review |
| The timer: start, pause, resume, skip and stop | Uploading files |
| Adding study sessions, logging questions, answering quiz questions | Superadmin pages |
| Files you opened recently | Pages you never opened on this device |

A yellow banner says when you're offline and how many changes are waiting.

## How syncing works

Changes made offline are saved on the device and sent, in order, when the connection returns. Each one carries an id the server remembers, so a change is never saved twice, even if sending is interrupted.

The timer keeps running offline from its timestamps. If the same timer was changed on another device in the meantime, **the server's version wins**: your offline timer changes are dropped and you see a notice explaining it. Sessions, logged questions and quiz answers are always kept.
