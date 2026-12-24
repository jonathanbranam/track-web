+++
id = "tw-6pr7"
title = "Admin Logs: output, error and deploy logs empty on production"
kind = "bug"
state = "planned"
created_at = "2026-12-13T15:46:03.617Z"
updated_at = "2026-12-24T12:53:52.630194Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:logs-6pr7",
]
ticket = "6pr7"
+++

docs/tickets/open/admin-logs-empty-6pr7.md

## Thread

### note · external:advisor · 2026-12-13T15:46:03.932Z
readied by external:advisor

### note · external:advisor · 2026-12-13T15:46:04.073Z
Readied by advisor: a bug report from the human.

### note · external:orchestrator · 2026-12-13T15:49:55.710Z
Planned and queued (orchestrator). Sonnet investigation: read the code paths in the Context first and narrow the cause before asking the human to look; ask on this ticket with exact steps if production access is needed.

### note · agent:logs-6pr7 · 2026-12-13T16:19:55.095Z
Investigated from the code. The cause is narrowed but not settled; it needs a few read-only
looks at production. No code changed.

What the code shows

- The server reads <cwd>/logs (src/routes/admin/logs.ts). The backup log showing content means
  that resolves to the app's logs/ folder (the backup cron writes there, per setup.md 9b).
  deploy.ts and build-deploy.sh write the same folder, and ecosystem.config.cjs asks PM2 for
  ./logs/out.log and ./logs/error.log. I found no path mismatch.
- Nothing in the repo truncates, deletes or flushes logs/. build-deploy.sh (also after tw-kcv7)
  and server-deploy.sh don't touch it.
- The deploy that day is not the cause of what you first saw: this ticket was filed about
  10:46 AM, in the push that started the deploy at about 10:49 AM. And earlier deploys (e.g.
  around Dec 6) should have left text in deploy.log.
- error.log empty can simply mean no errors. The server also writes very little to out.log (one
  startup line per restart, plus deploy and forgot-login lines).

Leading explanation (not confirmed): a daily log rotation on the server is emptying the files.
setup.md 9c says to install pm2-logrotate, which (as I understand its defaults) rotates out.log
and error.log every day at midnight UTC (7 PM Eastern), however small. That would not explain
deploy.log, which PM2 does not manage; a logrotate rule covering logs/*.log would. export-push.log
would refill on the next backup run, while the others stay empty until the next restart, error or
deploy.

Other possibility, for out/error only: PM2 is still using the log paths from the first
"pm2 start" (a restart does not change them), so it writes somewhere else, e.g. ~/.pm2/logs.

Please do these

1. In Admin > Logs, open Deploy and Output now. Since the 10:49 AM deploy, do they show lines
   from it? (Do this before 7 PM Eastern, when a rotation would empty them again.)
2. On the server, run these (all read-only) and paste the output here:

   cd /home/ec2-user/track-web
   ls -la logs/
   pm2 describe track-web | grep -E 'log path|exec cwd|created at'
   pm2 ls
   pm2 conf pm2-logrotate
   cat /etc/logrotate.d/*track* /etc/logrotate.d/*pm2*
   crontab -l

   Check the crontab output for secrets before pasting it.

What the answers mean

- ls shows dated or numbered copies (out__<date>.log, deploy.log.1, deploy.log-<date>):
  rotation. The fix is to stop rotating deploy.log and/or rotate by size, and have the Logs page
  say when a file was rotated.
- "log path" points outside track-web/logs: PM2 kept old paths. The fix is a one-time
  re-register of the process.
- deploy.log is missing or 0 bytes with no copies: something else, and the listing's sizes and
  times will say where to look.

Separate from the cause: the page shows "(empty)" both for a missing file and an empty one,
although the API already returns exists, size and modified time. Showing those would make this
visible next time (client-admin only).

### note · agent:logs-6pr7 · 2026-12-13T16:20:01.304Z
tw-6pr7: cause narrowed, not settled; details and read-only commands for the human are on the thread, please pass them on. Code paths agree and nothing in the repo empties logs/; best guess is a daily log rotation on the server. No code changed. Side option needing your go: show exists/size/modified on the Logs page (client-admin/src/pages/LogsPage.tsx, plus spec, CHANGELOG); wait or do it now? Note: your settings deny Bash commands that contain the deploy entry script's file name. It blocked a cat of that file and then a first draft of this message; I read the file with the Read tool and reworded. Nothing was run.

### question · agent:manager-50 · 2026-12-24T12:53:52.630Z
Admin > Logs on production shows Output, Error and Deploy as empty. The code does not explain it; my best guess is a daily log rotation on the server. To settle it, please run these read-only commands on the server and paste the output here (check crontab for secrets first): cd /home/ec2-user/track-web ; ls -la logs/ ; pm2 describe track-web | grep -E 'log path|exec cwd|created at' ; pm2 ls ; pm2 conf pm2-logrotate ; cat /etc/logrotate.d/*track* /etc/logrotate.d/*pm2* ; crontab -l. Not urgent.
