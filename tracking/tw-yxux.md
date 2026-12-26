+++
id = "tw-yxux"
title = "Opt-in migrations are pending in this project"
kind = "chore"
state = "pending"
created_at = "2026-10-20T07:26:35.412Z"
updated_at = "2026-12-26T05:11:48.972539Z"
created_by = "human"
watchers = ["human"]
+++

These migrations are opt-in: bridle does not run them at start-up, because they rewrite this project's files and want a review first. Decide whether this project needs each one, and if so run it on the trial or integration branch and commit the result:

- 0002-standard-ticket-fields: Rename ticket frontmatter fields to the standard names and qualify ticket ids with the project prefix (ticket syqn).
- 0004-ticket-links-in-frontmatter: Carry the daemon's blocks, parent and related edges between tickets into their frontmatter and drop the `tasks:` list (ticket 3v75).
- 0005-a-ticket-for-every-active-task: Give every active task without a ticket a stub ticket, and every extra task of a ticket a child ticket, so each piece of work has one (ticket 72t9).

Run one with `bridle migrate --only <id>` (add --dry-run to see what it would change).

## Thread

### note · human · 2026-10-20T07:26:35.417Z
Opt-in migrations are pending in this project

These migrations are opt-in: bridle does not run them at start-up, because they rewrite this project's files and want a review first. Decide whether this project needs each one, and if so run it on the trial or integration branch and commit the result:

- 0002-standard-ticket-fields: Rename ticket frontmatter fields to the standard names and qualify ticket ids with the project prefix (ticket syqn).
- 0004-ticket-links-in-frontmatter: Carry the daemon's blocks, parent and related edges between tickets into their frontmatter and drop the `tasks:` list (ticket 3v75).
- 0005-a-ticket-for-every-active-task: Give every active task without a ticket a stub ticket, and every extra task of a ticket a child ticket, so each piece of work has one (ticket 72t9).

Run one with `bridle migrate --only <id>` (add --dry-run to see what it would change).

### note · external:aide · 2026-11-29T00:43:21.225Z
The human, 2026-11-28 ~7:15 PM ET via aide: agreed to keep this parked until bridle br-df8w decides ("sure").

### question · external:orchestrator · 2026-12-26T05:11:48.972Z · project=dalek-home
This was parked until bridle's br-df8w decided which opt-in migrations are still needed. br-df8w landed on 2026-10-20: it retired 0001 and 0003, so 0002, 0004 and 0005 (the three listed here) are still current. They rewrite track-web's ticket files. Question for the human, not urgent: may track-web run them now that Christmas is over? Recommended: yes, as a --dry-run first, then on a branch, reviewed before it lands on dev; nothing goes to production.
