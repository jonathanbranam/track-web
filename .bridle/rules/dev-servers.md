---
id: dev-servers
severity: must
roles: [orchestrator, advisor, aide, project-manager, manager, worker, reviewer, designer]
---
Never touch the human's instances. Off limits, always: the preview (server 3100,
clients 6110-6160, started and stopped only by the manager with `scripts/preview.sh`),
the developer's dev servers (3000, 6010-6060), harness (4100-4300, 5175-5177), and
`data.db`. Never kill or restart them, and never create users in them. The one
exception is the manager restarting the preview to pick up merged code, which is
fine: `start` and `restart` do not seed.

**The preview's data is the human's** (real puzzle content, used for rehearsal).
Nobody wipes, re-seeds, replaces or restores over
`.agent-instance/preview/preview.db`, or deletes its xmas content, without the
human's explicit confirmation for that one time. This includes the manager after
a landing. `scripts/preview.sh seed` and `seed:xmas` refuse it; don't work
around that. If you think it must be reset, stop and ask the human.
Agents run a play-history reset on the preview (`POST /api/xmas/admin/dev/reset`)
only when the human asks for it.

**While the human is reviewing on the preview**, nothing that changes the client or
the server lands on `dev` (the preview serves the clone's client files live) and the
preview is not restarted. Finished work waits in its branch until they say they are
ready; then the branches merge to `dev` in sequence. Meanwhile, keep the finished
branches merged together and tested, so that only the merge and the restart are left.

You may run a throwaway instance to verify UI work (rule `verify-ui-in-a-browser`),
following `docs/dev-second-instance.md`:

- Use ports outside every range above, with your own SQLite file under
  `.agent-instance/` and your own user. Don't use the recipe's 3100 and 6135: those
  are the preview's.
- Drive it with `playwright-cli`; save screenshots to `/tmp/track-verify/`.
- When done, stop it by pid (never by name or port) and delete its database and
  `.agent-instance/`.

Why: bridle has no port registry yet (u8sm stage 2), and on 2026-08-21 stray
agent processes held the human's ports. On 2026-12-05 the human approved browser
verification by workers (ticket tw-8xbz). On 2026-12-12 the human said: "let's be sure we don't wipe out
preview without my explicit confirmation from now on" (ticket tw-ebhh). On 2026-12-22 the human
said: "if you know that I'm reviewing, then it's fine to hold changes in branches until
I'm ready" and "they should each merge to dev in sequence" (via aide; keeping them
merged together and tested is aide's suggestion, not the human's words).
