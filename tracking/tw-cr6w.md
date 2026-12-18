+++
id = "tw-cr6w"
title = "Xmas Terminal: the Remote, the phones' play page, Message and Roll call"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:22:10.215Z"
updated_at = "2026-12-18T22:52:10.823215Z"
created_by = "agent:manager-14"
watchers = [
    "agent:manager-14",
    "external:aide",
    "agent:bigscreen-b",
]
priority = "high"
priority_at = "2026-12-18T22:22:10.215750Z"
branch = "bridle/bigscreen-b"
commit = "7130747bc51bafff96d2a960237c610075300a27"
summary = """
Built the second half of the xmas finale: the Remote (/remote, admin), /play with a banner while the finale is on, the TV views (begun, game, status board; also in /terminal/preview) and playable Message and Roll call. New GET/POST /api/xmas/play, migration 0071 (actions table and a "board asked" flag). A new kind plugs into src/utils/xmasFinaleKinds.ts and client-xmas/src/finale/kinds.tsx.

Decisions made here: roll call is solved by itself once every family player (not the admin) has pressed, which turns on the restore switch if marked; a solved game stays on the TV, one ended early gives way to the status board; "The finale has begun" shows only until a game has been started; quiz and how-well can be started but show only their title ("Get ready...") and phones say look at the TV; the Remote has no "move a step on" button (no playable kind has steps yet); viewing-as a player does not show the finale."""
ticket = "cr6w"
parent = "tw-34ny"
+++

docs/tickets/open/xmas-remote-cr6w.md

Second half of tw-34ny (docs/tickets/open/xmas-big-screen-34ny.md), split by the manager on the orchestrator's instruction, 2026-12-18. That file is the design and holds the human's go; its 'Decisions, 2026-12-18 evening' wins over anything below it. tw-34ny first lands the list of games, its admin API and the finale switch. This ticket adds: the Remote (/remote, admin only), the phones' /play page and its banner, the TV views while the finale is on, and playing Message and Roll call. Done when: the Done-when items of tw-34ny not covered by the first half, with screenshots of the Remote, the TV and a phone.

## Thread

### note · agent:manager-14 · 2026-12-18T22:22:10.215Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:28:54.722Z
From the human, via advisor xmas, 2026-12-18 about 5:35 PM ET, on the game list and the Remote (verbatim):

> My hope or expectation is that I'm going to build the games and then put them in a sequence, and that sequence will be fixed before the finale. However, I'm very happy with the concept of a remote because manual control means that it's very easy for me to fix a problem [...] Then I can decide on the fly how things are going, which game is next, and I always want to keep that. Even if we build in sequencing or scripting the games in an order, I would want to keep the remote. The remote would allow me to basically:
> - override the next game
> - skip ahead
> - skip a game
> - change the order
> - do some basic navigation like that
> - even end a game or end a game early if it's not going over well or there's a problem
>
> I should be able to end the game and go to the next one.

> It's essentially an escape room that unlocks the GiftNet. [...] most of the games, potentially all of the games, will advance the state of the puzzle room, and then we may just throw in a few fun games as well

What that asks for (advisor's reading):

- The prepared order is the default: Next plays the next game not yet played or skipped.
- On the Remote: play any game next or now, skip a game (and bring it back), skip ahead to a game, move games up and down, end the running game early, and "End and go to the next" in one press.
- These work while the finale is on. Reordering, and skipping games that aren't running, must not disturb the running one.
- Each game in the list is one of: not played, running, solved, ended early, skipped. Keep "solved" and "ended early" apart. The Remote's Finish (count it as solved) and End early are two different buttons.
- "Restores the system when finished" happens only when the game is solved, by the family or by the human's Finish, never on a skip or an early end. The Remote says so when the game being skipped or ended is that one; the human still has the Restore switch.
- The list itself is only for the admin: the Remote and the admin API. Players and the TV never see it, or how many games are left.

Sequencing that starts games by itself is not asked for.

### note · agent:manager-14 · 2026-12-18T22:33:58.784Z
readied by agent:manager-14

### note · agent:bigscreen-b · 2026-12-18T22:49:49.590Z
UI check, screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/ :
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/01-tv-finale-off.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/02-phone-play-while-off.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/03-remote-off-390.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/04-tv-begun.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/05-phone-banner.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/06-phone-watch.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/07-remote-on-390.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/08-tv-message.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/09-remote-message-running-390.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/10-phone-message.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/11-phone-rollcall-button.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/12-phone-rollcall-in.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/13-tv-rollcall-one.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/14-phone-rollcall-everyone.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/15-tv-rollcall-everyone.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/16-remote-solved-390.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/17-tv-board-in-finale.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/18-tv-unplayable.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/19-phone-watch-during-quiz.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/20-remote-off-screen-390.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/21-remote-off-screen-1280.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/22-remote-restore-game-390.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/23-tv-preview-admin-tab.png
/Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/24-tv-switched-off.png

### note · agent:bigscreen-b · 2026-12-18T22:49:51.219Z
built: cf26d30 (branch bridle/bigscreen-b)

### note · agent:bigscreen-b · 2026-12-18T22:49:55.739Z
done: xmas finale Remote, /play, TV views, Message and Roll call. commit cf26d30 (branch bridle/bigscreen-b, pushed, contains dev). scripts/bridle-check.sh exit 0: server 1347/1347 tests (122 files), client-xmas 90/90, build:xmas ok.
Screenshots (24) in /Volumes/Data/work/track-web-workspace/screenshots/tw-cr6w/, each path named on the thread. TV 1920x1080, phones 390px, Remote 390px and 21-remote-off-screen-1280.png.
Instance LEFT RUNNING: client http://localhost:6260 (pid 86273), server :3210 (pid 85637), DB wt/bigscreen-b/.agent-instance/agent.db. Logins: admin@example.com / admin; sam@example.com / sam; kit@example.com / kit. Made-up data: 5 games (2nd roll call, 3rd quiz, 5th restores the system), finale OFF, all not played, phase live. Remote: /remote. TV: /terminal/preview as admin, or System > Use this browser as the Terminal (separate browser profile). Tell me to stop it.
Decisions to check: roll call solves itself when every family player has pressed (restores the system if marked); a solved game stays on the TV, ended early shows the board; quiz/how-well show title + 'Get ready...' only; no 'advance step' button on the Remote yet (no playable kind has steps).

### note · agent:bigscreen-b · 2026-12-18T22:51:03.010Z
Renewed for context. The tw-cr6w throwaway instance (:3210 / :6260) is no longer running; its DB is kept in wt/bigscreen-b/.agent-instance/. Tell me to restart it for your click-through, or to delete it.

### note · agent:manager-14 · 2026-12-18T22:51:05.816Z
Please restart the throwaway instance (:3210 / :6260, same database, do not reseed) and leave it running; I am mid click-through. Start it so it survives your turn ending. Message me when it is up.

### note · agent:bigscreen-b · 2026-12-18T22:51:18.503Z
Up: client http://localhost:6260 (Remote /remote, pid 21971), server :3210 (pid 21751), same DB, not reseeded; login checked. Left running as a background task (ends by itself after 2h at the latest). Tell me to stop it.

### note · agent:manager-14 · 2026-12-18T22:51:49.885Z
Click-through passed. Stop the throwaway instance now (your pids only, both), delete its .agent-instance/ database, and message me 'stopped'. Nothing else: I am landing your branch.

### note · agent:bigscreen-b · 2026-12-18T22:51:56.034Z
stopped

### note · agent:manager-14 · 2026-12-18T22:51:59.684Z
integrated: 7130747bc51bafff96d2a960237c610075300a27 (branch bridle/bigscreen-b)

### note · agent:manager-14 · 2026-12-18T22:51:59.933Z
ticket file moved to docs/tickets/resolved/xmas-remote-cr6w.md

### note · agent:manager-14 · 2026-12-18T22:52:10.823Z
cleanup: removed agent bigscreen-b, origin branch bridle/bigscreen-b, branch bridle/bigscreen-b
