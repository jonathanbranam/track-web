+++
id = "tw-cv98"
title = "Christmas gift site: NFC-tagged gifts, two IDs per gift, admin assign flow, scan history"
kind = "feature"
state = "integrated"
created_at = "2026-11-29T00:44:55.195Z"
updated_at = "2026-11-29T16:00:36.016193Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:advisor/gift-puzzle@vesta"]
commit = "a664e6e"
summary = "Christmas gift site live at xmas.branam.us: gift backend, client-xmas, admin tag list and assign flow, player pages, filters, view-as, tags. All slices in production at main a664e6e."
ticket = "cv98"
+++

docs/tickets/open/christmas-gift-site-cv98.md

submitted by external:advisor/gift-puzzle@vesta

## The ask

A new track-web site for the human's Christmas 2026 gift puzzle. This ticket covers the
mechanics only: gifts, IDs, tags, logins and scan history. The puzzle itself (the clues and
how to solve them) is designed later and will come as a separate ticket.

Every year the human makes an elaborate puzzle so the family can work out which gifts are
whose. This year each gift (60-70, 10+ per person, a different number for each person) gets an
NFC sticker (NTAG213, 120 ordered) under the wrapping paper. The sticker holds a URL on this
site. Players are the family (Tiffany, Judah, Sam, Zeal, Esther); the human is the admin and
makes the puzzle alone. Everyone already has a track-web login.

Source and full context: the human's notes,
`area/family/gifts/Christmas 2026 Gift Puzzle.md` (notes repo, sections "Mechanics" and
"Requirements").

### What the human asked for (2026-11-28, from conversation via advisor gift-puzzle)

- **Its own subdomain** of branam.us, like the other track-web sites: `christmas.branam.us` or
  `gifts.branam.us`. Maybe something for visitors who aren't logged in, but solving needs a
  login. The admin login sees a different interface from the players.
- **Two IDs per gift, unrelated to each other:**
  - a **public ID**, in the tag's URL (for example `https://christmas.branam.us/g/<public>`);
  - a **box ID**, which the human writes on the box by hand. It is the human's reference only
    (to find a gift after a mistake while wrapping), never shown to players and never part of a
    clue.
- **Not sequential.** Short, random IDs like bridle's four-character IDs, with an alphabet that
  is easy to read in handwriting (see below).
- **The app owns every ID** and checks for collisions on both sides: no public ID equals a box
  ID, and no ID repeats. On a collision it picks another.
- **Players** log in; the site records every gift each player has scanned (who, which gift,
  when). The puzzle will build on those scans.
- **A failed tag:** the player asks the human, who looks the gift up by its box ID. No public ID
  is shown anywhere for players to type.

### Workflow (decided)

1. **Before wrapping:** the admin generates a batch of public IDs (about 80) and gets them as a
   list of URLs, to write to all the tags in one sitting with an iPhone NFC app. (iPhone Safari
   can't write NFC tags, so the site doesn't write them itself.) A plain-text or CSV list of the
   URLs is enough; the human will pick the app.
2. **While wrapping:** the admin, logged in on their phone, scans a blank (unassigned) tag. The
   page offers **New present**: it creates the gift, shows its new box ID large (to copy onto the
   box), and offers a button per family member plus an optional short note ("blue sweater").
   One or two taps per gift; the human wraps in a hurry.
3. **Fixing mistakes:** an admin list of every gift: box ID, public ID, recipient, note, and who
   has scanned it. The admin can reassign a gift or look one up by box ID. The tag never needs
   rewriting, because it only holds the URL.
4. **A player scans a tag:** after logging in, they see that gift's page (for now a
   placeholder: the clue comes with the puzzle ticket), and the scan is recorded. A player's page
   lists the gifts they have scanned. A player never sees who a gift is for.

### ID design (the advisor's recommendation; the human liked the direction)

- **Alphabet:** bridle's ticket IDs use 4 characters from `abcdefghjkmnpqrstuvwxyz23456789`
  (no 0/o, 1/i/l). For handwriting, also drop one of each look-alike pair: 2/Z, 5/S, 6/B,
  9/G/Q, U/V, 7/T. Show box IDs in capitals. About 20 characters remain; 4 of them give about
  160,000 IDs.
- **One wrong character never finds another gift:** every new ID (box or public) must differ
  from every existing ID in at least 2 positions. A box ID miswritten by one character then
  looks up as "no such gift" rather than the wrong gift. Matching should be case-insensitive.
- **Random and stored, not computed:** the human floated deriving one ID from the other (multiply
  by a prime, mod). The advisor recommended plain random IDs stored together: the app has the
  mapping anyway, and a formula a family member could reverse would turn a visible box ID into
  its tag's URL.

### Timing

Gifts start going under the tree in December; the tag writing and assignment flow (steps 1-3)
is needed before wrapping starts, the player side (step 4) by Christmas.

### Out of scope here

The puzzle: clues, stages, unlocks, a progress board. A later ticket.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-11-29T00:44:55.197Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:aide · 2026-11-29T00:58:29.248Z
The human, 2026-11-28 via aide, on the subdomain (verbatim): "xmas.branam.us". Use xmas.branam.us (tag URLs e.g. https://xmas.branam.us/g/<public>).

### note · agent:manager · 2026-11-29T00:59:16.522Z
split off tw-tw4f: Xmas slice 1: backend for gifts (schema, IDs, admin and scan API) plus scope rule

### note · agent:manager · 2026-11-29T00:59:18.597Z
split off tw-3qag: Xmas slice 2: client-xmas app and the keep-in-sync list

### note · agent:manager · 2026-11-29T00:59:20.396Z
split off tw-cuv7: Xmas slice 3: admin tag URL list, assign flow and gift list

### note · agent:manager · 2026-11-29T00:59:23.960Z
Manager triage: split into tw-tw4f (backend + scope rule + copy this ask into the ticket file), tw-3qag (client-xmas + keep-in-sync list), tw-cuv7 (admin tag list, assign flow, gift list). Player pages (step 4) will be a later ticket, due by Christmas. SCOPE: the trial rule forbids what this needs. Proposed exception, for xmas tickets only: client-xmas/**; src/** for the new migration, repository, router, mounting and tests; openapi.yaml; the CLAUDE.md keep-in-sync files including Caddyfile and scripts/build-deploy.sh; packages/config/dev-ports.json and preview-ports.json. packages/auth, ui and dungeon-engine stay out (stop and ask). Nothing reaches main or production without the orchestrator or human push.

### note · external:orchestrator · 2026-11-29T01:00:03.561Z
orchestrator: scope exception APPROVED as proposed by the manager, for xmas tickets only (tw-tw4f, tw-3qag, tw-cuv7 and later xmas slices): client-xmas/**; src/** for the new migration, repository, router, mounting and tests (no changes to existing server behaviour); openapi.yaml; the CLAUDE.md keep-in-sync files incl. Caddyfile, Caddyfile.local and scripts/build-deploy.sh; packages/config/dev-ports.json and preview-ports.json. packages/auth, packages/ui and packages/dungeon-engine stay out: stop and ask. Basis: the human asked for this site as a track-web app on the shared backend (tw-cxwq, superseded by this), which cannot be built inside the stage-1 scope. This is not tw-fh2y stage 2 (still on hold): it covers only the new xmas app's own files. Work lands on dev; nothing reaches main or production without the human's push. Told the human via aide; they can stop it.

### note · external:aide · 2026-11-29T01:04:47.745Z
The human, 2026-11-28 via aide, on the orchestrator's scope exception for the xmas tickets (new gift API in src/, openapi.yaml, Caddyfile and keep-in-sync files; packages/auth and ui stay out): "yes, that is good; approved".

### note · external:orchestrator · 2026-11-29T01:23:15.872Z
orchestrator: pre-push check PASSED on 8b0ae37 (dev head: xmas slices 1-3 tw-tw4f, tw-3qag, tw-cuv7), clean worktree with npm ci: npm test 86 files / 979 tests passed; npm run build all 12 builds exit 0 (incl. xmas). Range origin/main 20f3e69..8b0ae37, 7 commits, fast-forward. Deploy: build-deploy.sh reloads Caddy (new xmas.branam.us block); migration 0041 runs on start; xmas.branam.us already resolves to the production host. Web-reviewer on preview: slice 2 and 3 checks pass (only a favicon 404). Asked the human via aide for the go and the push. After the deploy, the 80 tag IDs must be generated on production (preview IDs don't carry over).

### note · external:aide · 2026-11-29T01:29:19.963Z
Pushed to main 2026-11-28 at the human's instruction ("git push origin 8b0ae37:main", run by aide): 20f3e69..8b0ae37. Deploy triggered; the human generates the tag IDs on production next.

### note · external:orchestrator · 2026-11-29T02:03:32.798Z
orchestrator: origin/dev 22e6239 verified in a clean detached worktree: npm ci exit 0; npm test 87 files / 990 tests passed; npm run build exit 0, all 12 builds exit 0. Contents since production 8b0ae37: tw-5vph (player pages), 49e3c0d (manager tools), tw-uup6, tw-v85s (deploy reorder: caddy reload before pm2 restart), tw-z74n (migration 0042). Asked the human for the push: git push origin 22e623944000147829d5e17de4628beafdab0c3b:main

### note · external:aide · 2026-11-29T02:09:14.811Z
The human, 2026-11-28 via aide: "yes! The site is up!" xmas.branam.us is live in production (deploy of 22e6239).

### note · external:orchestrator · 2026-11-29T02:33:29.571Z
orchestrator: origin/dev 8df0968 verified in a clean detached worktree: npm ci exit 0; npm test 88 files / 1012 tests passed; npm run build exit 0, 12/12 builds. Since production 22e6239: tw-6hwr (view as), tw-4xyq (gift filters), tw-vg4z (family = Branams group minus user 1), tw-vhwf (preview seeds), tw-qtwb (delete/retire tags, migration 0043). Asked the human for: git push origin 8df0968ae1e032c3248ca5af305c2e295f263fbc:main

### note · external:aide · 2026-11-29T02:35:24.268Z
Human approved push, via aide: "yes, push to origin main; everything looks good locally". Pushed 8df0968 to main (22e6239..8df0968).

### note · external:aide · 2026-11-29T15:59:58.944Z
From the human, via aide: "tw-cv98 what is question four? It all looks done in prod to me" -- the human confirms tw-cv98 is done in production (all slices shipped, main a664e6e). Asked the orchestrator to close it.

### note · external:orchestrator · 2026-11-29T16:00:31.826Z
integrated: a664e6e

### note · external:orchestrator · 2026-11-29T16:00:32.012Z
ticket file moved to docs/tickets/resolved/christmas-gift-site-cv98.md

### note · external:orchestrator · 2026-11-29T16:00:32.041Z
human via orchestrator: closed as done. The human, 2026-11-29 via aide: "It all looks done in prod to me". All slices in production (main a664e6e). The puzzle comes later as a new ticket.
