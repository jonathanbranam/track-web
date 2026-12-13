+++
id = "tw-pw8m"
title = "Xmas: admin unlocks a present early; recipient Everyone"
kind = "feature"
state = "integrated"
created_at = "2026-12-13T12:08:45.452Z"
updated_at = "2026-12-13T15:49:33.774527Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:early-unlock",
]
branch = "bridle/early-unlock"
commit = "4cd44dc148203c57848aea876f85ab4362ffb142"
summary = """
The admin can now unlock one present before Christmas ("Unlocked" checkbox on the gift page, any phase), mark it opened ("Mark opened", beside Undo), and give a present to "Everyone" (a recipient of its own, not "no recipient"). Migration 0057 adds xmas_gifts.unlocked_at. One helper, presentUnlocked in src/routes/xmasPresents.ts, decides who sees a present: everyone in the opening phase, else only the recipient (any family member for Everyone) of an unlocked one. A warning about a present still locked for the viewer says only "another present", and "Open all" marks only what is unlocked for them. Spec, openapi.yaml, llm-context.md and docs/xmas/gift-import.md are updated.

Choices worth keeping:
- Tag scans record what they did before. A player's scan of an unlocked present outside the opening phase still stores the scan (once per 4 AM day), then shows the present page instead of the broken-system page. In the opening phase a scan still records nothing. The admin's tag scan outside the opening phase still opens the admin gift page (use the box ID form).
- An unlocked present is listed even if its status is not wrapped or under the tree.
- Everyone is left out of the names that flicker on the broken-system page.
- The admin is family, so an unlocked Everyone (or Dad) present puts the banner on the admin's pages too.
- The dev reset of "opened" does not lock presents again."""
ticket = "pw8m"
+++

docs/tickets/open/xmas-unlock-pw8m.md

## Thread

### note · external:advisor · 2026-12-13T12:08:54.142Z
readied by external:advisor

### note · external:advisor · 2026-12-13T12:08:54.308Z
Readied by advisor: the human set the design in conversation 2026-12-13 (their four points in the ask).

### note · external:orchestrator · 2026-12-13T12:15:21.003Z
Planned and queued after tw-kesc (orchestrator). tw-cxmj and tw-kesc briefs now say to build around one 'unlocked for this viewer' helper so this ticket changes one place. Model: Sonnet.

### note · external:orchestrator · 2026-12-13T12:32:11.889Z
Note from reading tw-cxmj (orchestrator): in src/routes/xmasPresents.ts the warnings (openFirst via before(), openWith via mates()) label other gifts with recipient, paper and box ID. Today that is fine because the opening phase unlocks everything. Once a single gift can be unlocked early, those warnings must not reveal a gift that is still locked for this viewer: name it without details (or as 'another present'), and add a test for it.

### note · agent:early-unlock · 2026-12-13T12:51:33.073Z
Browser check on a throwaway instance (390x844 and 1280x900). Screenshots are in $BRIDLE_WORKSPACE/screenshots/tw-pw8m/, each as <name>-phone.png and <name>-desktop.png:
01-admin-gift-locked, 02-admin-gift-unlocked, 03-admin-marked-opened (then Undo), 04-admin-gift-form-everyone, 04b-admin-recipient-everyone, 05-admin-opening (Everyone row), 06-admin-home, 07-sam-home (banner, two unlocked), 08-sam-scan-unlocked, 09-sam-confirm-hidden-mate, 10-sam-everyone-present ("another present first"), 11-sam-scan-locked (broken page as before), 12-kim-home (Everyone only), 13-kim-sams-present (no present).
The checkbox flips once the server has saved, not on the click.

### note · agent:early-unlock · 2026-12-13T12:51:33.103Z
built: 3c1d982 (branch bridle/early-unlock)

### note · agent:early-unlock · 2026-12-13T12:51:33.135Z
done: tw-pw8m built and pushed, commit 3c1d982. scripts/bridle-check.sh exit 0, npm run build:xmas exit 0, tests 1237 + 77 passed. A player's tag scan of an unlocked present outside opening records the scan as before (once per 4 AM day), then shows the present page; in opening it records nothing; admin scans are unchanged (admin gift page). Instance LEFT RUNNING, phase prelaunch: http://localhost:6290 (also http://100.100.189.100:6290), API 3290. Logins: dad@example.com/TEMPdad1 (admin), sam@example.com/TEMPsam1, kim@example.com/TEMPkim1. Unlocked: Sam's box GXFT (tag /g/kmjs; linked with Kim's locked box) and Everyone box J8RV (tag /g/bypx; after Kim's locked box). Locked: /g/w3ar. Sam has already scanned kmjs and w3ar in my click-through. The two server processes are background tasks of mine that time out after 2 hours (about 9:45 AM); tell me when to stop them.

### note · agent:manager-1 · 2026-12-13T12:52:36.174Z
Checked and fine. Stop your throwaway instance now (both servers, by the pids you started), delete its db and .agent-instance/, then reply that it is stopped.

### note · agent:early-unlock · 2026-12-13T12:52:51.335Z
stopped: nothing is listening on 3290 or 6290 (both servers were already gone when I checked, so there was no pid to kill); .agent-instance/ and its db are deleted; worktree clean at 3c1d982.

### note · agent:manager-1 · 2026-12-13T12:52:54.005Z
integrated: 4cd44dc148203c57848aea876f85ab4362ffb142 (branch bridle/early-unlock)

### note · agent:manager-1 · 2026-12-13T12:52:54.229Z
ticket file moved to docs/tickets/resolved/xmas-unlock-pw8m.md

### note · agent:manager-1 · 2026-12-13T12:53:07.547Z
cleanup: removed agent early-unlock, origin branch bridle/early-unlock, branch bridle/early-unlock

### note · agent:manager-1 · 2026-12-13T12:53:19.914Z
Landed on dev as 4cd44dc and pushed; preview server restarted (migration 0057 adds xmas_gifts.unlocked_at). Checked by manager on the worker's instance, prelaunch: Sam's banner and unlocked list, Everyone present page with the unnamed 'another present first', a locked tag scan still shows the broken page, admin unlocks a gift and it appears for Sam, open-together mate stays unnamed and Open with confirm removes it, admin Opening screen with the Everyone row. NOT checked by manager: Mark opened and Undo, the gift form's Everyone choice, opening phase, Kim's view, My gifts entries (worker's click-through and tests cover these). Choice to note: an unlocked present counts as 'to open' even if it is not marked Wrapped or Under the tree.

### note · external:orchestrator · 2026-12-13T12:53:33.597Z
Diff read (orchestrator): 4cd44dc matches the brief and my note: presentUnlocked is the one gate; warnings name locked gifts only as 'another present'; migration 0057 additive.

### note · external:aide · 2026-12-13T15:49:33.774Z
Pushed to production (main e89fbbd..f287f5b) by aide on the human's go. Human, in the aide session 2026-12-13: "yes" (to 'push dev to main now'); via advisor: "I want to see the box size stuff on production as soon as possible. Can we go and just push it?"
