**App**: xmas

## Purpose

The mechanics of the Christmas gift puzzle (`xmas.branam.us`): gifts carrying NFC tags, two unrelated IDs per gift, the admin's tag-writing and assignment operations, and each player's scan history. Backed by the `xmas_tags`, `xmas_gifts` and `xmas_scans` tables and the `/api/xmas/*` endpoints. The broken-system page players see after a scan is part of it, backed by `xmas_settings`. So is the daily Word Guess, with its clue unlocks and visit tracking (tables `xmas_words`, `xmas_custom_words`, `xmas_word_guesses`, `xmas_word_grants`, `xmas_word_seen`, `xmas_visits`). So is the game engine: shared family progress, clues, place tags, typed steps, time locks and the leaderboard (tables `xmas_clues`, `xmas_clue_texts`, `xmas_clue_finds`, `xmas_clue_attempts`, `xmas_clue_seen`, `xmas_gift_failsafes`, `xmas_game_settings`). What players get is set by the game phase, including present opening on Christmas morning, and by the presents the admin unlocks early.

## Requirements

### Requirement: One day boundary
A date on the xmas site SHALL begin at 6 AM by the US Eastern clock and run to 5:59 AM the next morning, on either side of a clock change. This one boundary SHALL decide everything that asks what day it is or when a date begins: the Daily Word, Connections release and Snowflake; the advent calendar (today, locked days, days until Christmas, and the day a time unlock belongs to); leaderboards, released counts, the NEW banner and activity counts; the share date and the received time of a shared or granted clue; the broken-system stages; and the one-stored-scan-per-day rule. A clue's own unlock date and time are exact and do not move, and stored timestamps are unchanged.

#### Scenario: The small hours
- **WHEN** it is 5:59 AM Eastern on 2026-12-20
- **THEN** the site is still on 2026-12-19, and the 2026-12-20 puzzles are closed until 6:00

### Requirement: App-owned public and box IDs
A **public ID** goes in a tag's URL; a **box ID** is written on the gift by hand. The system SHALL generate at random and store every box ID and public ID the admin has not chosen (see "Chosen box IDs" and "Chosen tag IDs"). Generated IDs SHALL be 4 characters from `abcdefghjkmnprstvwxyz348`, and every generated ID SHALL differ from every existing ID, chosen ones included, in at least 2 positions. Matching SHALL be case-insensitive, and box IDs SHALL be presented in capitals.

#### Scenario: One wrong character finds nothing
- **WHEN** the admin looks up a box ID with one character wrong
- **THEN** the server responds 404 and returns no other gift

### Requirement: Chosen tag IDs
The admin (session or API token) SHALL be able to make gift tags and clue tags with IDs of their own: `{ "ids": [...] }` to `/api/xmas/admin/tags` (instead of `count`; both together are 422) or `/api/xmas/admin/clue-tags`, 1 to 200 of them. An ID is 2 to 20 letters a-z, digits and dashes, trimmed and stored in lower case, and matched ignoring case everywhere; any other is 422, naming the bad IDs. An ID already a gift tag's (retired ones too), a clue tag's or a box ID, or listed twice in the request, is 409, naming each and what has it. Only an exact match is taken: the two-positions rule does not apply to chosen IDs. The list is all or nothing. A chosen tag is afterwards an ordinary tag. The Tags page ("+ Add gift tags") and the tag puzzle form SHALL offer a box "Or type your own IDs" (separated by lines, spaces or commas) with "Make these tags"; a clue tag made there joins the puzzle being edited. An error shows the server's message and keeps what was typed.

#### Scenario: A taken ID makes none
- **WHEN** the admin posts `ids` `["star2", "STAR1"]` and `star1` is a clue tag
- **THEN** the server responds 409 naming `star1` as a clue tag, and `star2` is not made

#### Scenario: A dashed ID in capitals
- **WHEN** a gift tag `rudy-star-1` is made and `/g/RUDY-STAR-1` is opened
- **THEN** it is that tag

### Requirement: Chosen box IDs
The admin (session or API token) SHALL be able to give a present's box ID, when creating it (`boxId` on `POST /api/xmas/admin/gifts`; left out, null or blank, one is generated) and afterwards (`boxId` on `PATCH /api/xmas/admin/gifts/:id`; left out, unchanged; null or blank, 422). A box ID is exactly 4 characters from `abcdefghjkmnprstvwxyz348`, trimmed, matched ignoring case, stored in lower case and shown in capitals; anything else is 422, naming the length or the characters not allowed and listing those that are. Nothing marks an ID as chosen. One that is exactly another present's box ID (retired ones too), a gift tag's or a clue tag's is 409, saying what has it; a present's own box ID is accepted.

An ID that differs from a gift tag ID, clue tag ID or box ID (retired ones too, the present's own current box ID left out) only by look-alikes SHALL be warned of: two IDs of one length are too similar when every position is the same or one of the pairs B R, B 8, R 8, B 3, 3 8, S 8, P R, C G, E F, H N, M N, V W, V Y, X Y, K X, A 4. The API answers 409 with `{ error, similar: [{ id, what }] }` and saves nothing unless `allowSimilar` is true. This does not change the IDs the system generates.

A changed box ID keeps everything tied to the present (tag, scans, clue, opened mark, open-after and open-together links); the old ID is free and finds nothing. Typed text that mentions it is not changed.

The New gift form ("Leave blank for a random one") and a present's Edit form SHALL have a "Box ID" field with the allowed characters listed under it. A new gift with a too-similar ID asks "STAB is easy to misread as STAR (a box ID). Use it anyway?". Saving a changed box ID on Edit asks once, "Change box ID ABCD to WXYZ? Write the new ID on the box: the old one will stop working.", with any too-similar warning in the same question. No keeps the form as typed. An error shows the server's message and keeps what was typed. `GET /api/xmas/admin/box-id` gives the site the allowed characters and, saving nothing, the refusal or look-alikes of an ID. The JSON import takes no box ID.

#### Scenario: A look-alike needs a yes
- **WHEN** a box is STAR and the admin sets another to STAB
- **THEN** nothing is saved until the admin allows it; STXB, like STAA beside STAX, saves without a warning

#### Scenario: Change a box ID
- **WHEN** the admin changes a present's box ID
- **THEN** the present is found by the new ID, not the old, with its scans and clue

### Requirement: Admin-only tag batches and tag URLs
The admin (user 1) SHALL be able to generate a batch of public IDs (default 80, at most 200) and list all of them with their tag URLs `https://xmas.branam.us/g/<publicId>`, whether each is assigned and whether it is retired.

#### Scenario: Generate a batch
- **WHEN** the admin posts to `/api/xmas/admin/tags` with no count
- **THEN** 80 new public IDs are stored and returned with their URLs

#### Scenario: Non-admin is refused
- **WHEN** a logged-in user other than user 1 calls any `/api/xmas/admin/*` endpoint
- **THEN** the server responds 403, and 401 when not logged in

#### Scenario: An API token of user 1 manages gifts
- **WHEN** a request to any `/api/xmas/admin/*` endpoint carries `Authorization: Bearer <token>` for an unexpired API token of user 1
- **THEN** it is treated as the admin; a token of another user gets 403, a missing, unknown or expired token gets 401 (a bad token does not fall back to the cookie)

#### Scenario: A token reaches no other admin route
- **WHEN** a user 1 API token is sent to any other `/api/admin/*` endpoint (deploy, backups, users, logs)
- **THEN** the server responds 401: those routes accept the session cookie only

### Requirement: Writing tags
Each tag SHALL be tracked as written or not written. The admin SHALL have a Write tags page (`/write`) showing only the next unwritten tag's URL without its protocol, a Copy button and a Written button. The server SHALL mint a new tag when no unwritten, free tag is left, and SHALL never offer a retired or assigned one. A tag SHALL be marked written by the Written button, by the admin opening its URL from a scan, and by putting it on a gift. Tags that carried a gift before this was tracked are written.

#### Scenario: Copy for NFC Tools
- **WHEN** the admin taps Copy
- **THEN** the clipboard holds `xmas.branam.us/g/<publicId>`

#### Scenario: Written
- **WHEN** the admin taps Written
- **THEN** the tag is marked written and the next unwritten one is shown

#### Scenario: Check read
- **WHEN** the admin scans a written tag that has no gift
- **THEN** it is marked written

### Requirement: Link a tag to a gift, either way round
The admin SHALL be able to put a tag on an existing gift both gift first and tag first.

Gift first: "Scan tag now" on a gift SHALL store on the server one system-wide record of the gift being scanned for, with a time, good for 30 seconds; a newer one replaces it. A blank tag opened while it holds SHALL offer to link it to that gift, after a confirm; that screen SHALL show the scanned tag's ID in monospace under its heading, above the box ID, and the "Replaces tag ..." line for an old tag. A tag already on another gift SHALL NOT be moved.

Typed instead of scanned: the gift's Link a tag and Replace tag blocks SHALL also have a text field and a Link button (Enter submits) taking the tag's public ID, as written on its sticker, or its full https://xmas.branam.us/g/<id> link, ignoring case and surrounding spaces. It SHALL call the same endpoint the scan flow ends in (`POST /api/xmas/admin/gifts/:id/tag`), so an unknown tag, a retired tag and a tag already on another gift are refused with the same messages and change nothing; replacing keeps the Retire it / Back to the free pool choice.

Tag first: a blank tag opened with nothing armed SHALL ask to pick a gift or create a new one. Picking SHALL list every gift that is not retired, of any status, filterable by recipient: untagged first in the order In hand, Delivered, Ordered, Not purchased, Wrapped, Under the tree; gifts with a tag last.

Tag first, the admin can choose the wrapping paper when picking a gift; gift first, linking or replacing keeps the gift's paper, which is changed on the edit form. Either way the box ID is shown large afterwards. Scans stay with the gift whatever its tag.

#### Scenario: Gift first
- **WHEN** the admin taps Scan tag now and within 30 seconds opens a blank tag and taps Link
- **THEN** the tag is on that gift and nothing is armed

#### Scenario: Too late
- **WHEN** a blank tag is opened more than 30 seconds after Scan tag now
- **THEN** the admin is asked to pick a gift or create a new one

### Requirement: Replace and retire tags
Linking a tag to a gift that has one SHALL replace it, and the admin SHALL choose what happens to the old tag: retire (default) or back to the free pool. The admin SHALL be able to retire a tag on its own; its gift is kept, with no tag. A retired tag SHALL never be offered for writing or linked while retired, and a scan of it does nothing.

#### Scenario: Replace
- **WHEN** a gift's tag is replaced and the old one retired
- **THEN** a player scanning the old tag gets 410 and nothing is recorded

### Requirement: Delete tags
The admin SHALL be able to delete any tag. Deleting SHALL remove the tag, its gift (all its fields) and the gift's scans, and SHALL NOT reserve either ID. The admin SHALL also be able to delete all unwritten blank tags at once; that SHALL leave written tags, retired tags and tags with a gift.

#### Scenario: Delete a tag with a gift
- **WHEN** the admin deletes a tag that has a gift
- **THEN** the tag, gift and scans are gone and the tag's URL behaves like an unknown ID

#### Scenario: Delete all blank tags
- **WHEN** the admin posts to `/api/xmas/admin/tags/delete-blank`
- **THEN** every unwritten tag with no gift that is not retired is removed, and the response counts them

### Requirement: Retire a blank tag
The admin SHALL be able to retire ("Not using") a blank tag, and to un-retire it (the admin's explicit undo). A retired tag SHALL stay stored, SHALL NOT count or be exported as blank, SHALL NOT be assigned to a gift, and its ID SHALL stay in the collision check so it is never issued again.

#### Scenario: Retire a tag with a gift
- **WHEN** the admin retires, through the tag endpoint, a tag that has a gift
- **THEN** the tag is retired and the gift is kept with no tag

#### Scenario: Open a retired tag
- **WHEN** anyone opens a retired tag's URL
- **THEN** a page says the present isn't in use, and no scan is recorded

### Requirement: Retire a present
The admin SHALL be able to retire a gift and to un-retire it, with or without a tag. Retiring SHALL retire the gift's tag, if any (as for a blank tag: the public ID stays reserved and a player scan gets 410) and SHALL keep the gift, its box ID and its scans. A retired gift SHALL NOT be listed to players or in the admin's default Gifts list; the admin SHALL find it, marked retired, under Show retired and by box ID. Un-retiring SHALL restore the gift, its tag and its scans as before. Deleting a retired gift's tag removes everything, as for any tag.

#### Scenario: Retire a gift a player has scanned
- **WHEN** the admin retires it
- **THEN** it leaves that player's list, and their other gifts are numbered as if it had not been scanned

#### Scenario: Un-retire
- **WHEN** the admin un-retires it
- **THEN** it returns to players' lists with its scans, and the numbers are as before

#### Scenario: Not the admin
- **WHEN** another user posts to `/api/xmas/admin/gifts/<id>/retire` or `/unretire`
- **THEN** the server responds 403 and nothing changes

### Requirement: Assign a blank tag to a new gift
The admin SHALL be able to check whether a scanned tag is blank, and bind a blank tag to a new gift. The gift gets a generated box ID unless one is chosen, and an optional recipient name, description ("What it is", stored as `note`) and wrapping paper, each of which may be set later.

#### Scenario: New present
- **WHEN** the admin creates a gift for a blank tag
- **THEN** the response contains the new box ID in capitals

#### Scenario: Tag already used
- **WHEN** the admin creates a gift for a tag that has one
- **THEN** the server responds 409 and nothing changes

### Requirement: Gifts without a tag
The admin SHALL be able to create a gift with no tag: what it is, an optional recipient, a status and notes. Every gift SHALL get a box ID when created and SHALL keep it unless the admin changes it (see "Chosen box IDs"). A gift with no tag SHALL have no public ID or URL. The admin SHALL be able to delete a gift, with its scans and its tag if it has one.

#### Scenario: One New gift button
- **WHEN** the admin opens the Gifts page
- **THEN** the only add control above the filters is one New gift button, which opens `/gifts/new`: a page with two labelled sections (Gift, Import JSON); Back to gifts returns to the list with its filters, and after an import a button returns to the list

#### Scenario: New gift from the list
- **WHEN** the admin saves the Gift form on the New gift page with the Tag field blank
- **THEN** the gift is created and its page shows the box ID large; wrapping paper can be set there later

### Requirement: Import gifts
The admin SHALL be able to import a JSON list of gifts (`name`, optional `recipient`, `status`, `notes`; format in `docs/xmas/gift-import.md`). The import SHALL create untagged gifts; a bad entry SHALL add none. An entry SHALL be skipped when an existing gift (retired ones included) or an earlier entry has the same name and recipient, compared ignoring case and surrounding spaces, with the labels of one person (see "The family") treated as the same; no recipient SHALL match only no recipient. The response and the screen SHALL give the numbers added and skipped and list each skipped name and recipient.

#### Scenario: Bad entry
- **WHEN** the second entry has an unknown status
- **THEN** the server responds 422 naming gift 2, and nothing is added

#### Scenario: Import again
- **WHEN** the admin imports a list holding a gift that already exists, even retired
- **THEN** it is not added, and is listed as skipped

### Requirement: Gifts opened together
Each gift SHALL have a list of the other gifts to be opened at the same time, empty by default. Linked gifts SHALL be one set: every gift in it lists all the others. Any gifts SHALL be linkable, whoever they are for, with or without a tag. Every gift in an admin response SHALL include `openWith` (the other gifts' IDs), and `PATCH /api/xmas/admin/gifts/:id` SHALL accept it (admin session or admin API token; not on create or import) to set the rest of that gift's set. An unknown ID or the gift's own ID SHALL be refused with a clear message and nothing changed. Deleting a gift SHALL take it out of its set; retiring SHALL keep the link. Outside present opening (see "Present opening") nothing about it SHALL appear in any player or game response; it SHALL NOT affect scans, clues or unlocks.

The admin gift page SHALL have an "Open together with" list showing each linked gift's name, recipient and box ID, each opening that gift and each removable, with a search (as elsewhere in the admin) to add gifts. The admin Gifts list SHALL mark linked gifts.

#### Scenario: Linking sets joins them
- **WHEN** A is linked to B, D is linked to E, and A is then linked to D
- **THEN** A, B, D and E each list the other three

#### Scenario: Removing one
- **WHEN** the admin removes C from the list on A's page, A, B and C being one set
- **THEN** A and B list each other and C lists none

### Requirement: Box size
Every gift SHALL have an optional size, `S`, `M` or `L`, set on create, on the gift's Edit form or on the admin gift page (which saves it as soon as it is picked). The gift import does not take it.

### Requirement: Opening order
Every gift SHALL have an optional "open after": one other gift to be opened before it. It SHALL be set on create, on the gift's Edit form or on the admin gift page, where the earlier gift is picked and named by its box ID and paper only. An unknown gift, the gift itself, or a choice that would make the chain loop back SHALL be refused with a clear message and nothing changed. Retiring a gift SHALL keep the order. Deleting a gift SHALL make the gifts after it come after the one before it (or after none).

#### Scenario: Loop refused
- **WHEN** B is opened after A, C after B, and the admin sets A to open after C
- **THEN** it is refused and A keeps no "open after"

#### Scenario: Deleting the middle of a chain
- **WHEN** B is opened after A, C after B, and B is deleted
- **THEN** C is opened after A

### Requirement: Opened
Every gift SHALL record when it was opened and by whom, both empty until it is opened; this is not a status. The admin gift page SHALL show them when set, with an Undo that clears both (`DELETE /api/xmas/admin/gifts/:id/opened`). Players clear them from the present page (see "Present opening").

The admin gift page SHALL also have a "Mark opened" button on a gift not yet opened (`POST /api/xmas/admin/gifts/:id/opened`, any phase), recording the admin; a gift already opened keeps its first record.

An opened gift (`openedAt` set) under the tree SHALL count as registered by every family member, scanned by them or not: it stays in the total and is found in Family progress (and so in the share that starts the puzzle), Your progress, the leaderboard's registered counts and family total, overall completion's gift percent and the TV's per-player gifts. No scan is recorded for it, and "registered first" still goes by real scans only, so a gift nobody scanned has no first. A gift the player scanned stays on their My gifts, keeps its number and shows "Opened"; "From gift N" on its clues still works. Opened gifts the player never scanned get no row: one line under the list says "1 opened present also counts for everyone" or "N opened presents also count for everyone", and the number in the "My gifts (N)" heading includes them (`openedOthers` on `GET /api/xmas/scans`). Rules that need a real scan (a gift's own clue) are unchanged, a retired gift never counts, and clearing the opened mark (`DELETE .../opened`) goes back to real scans.

Size, open-after and opened SHALL appear only in admin responses (`/api/xmas/admin/*`), except as above and as "Present opening" says.

### Requirement: Unlocked early
The admin SHALL be able to unlock one gift, and lock it again, in any phase: an "Unlocked" checkbox on the admin gift page (`POST` and `DELETE /api/xmas/admin/gifts/:id/unlocked`, stored as `unlockedAt`, null while locked). A present is **unlocked for a viewer** when the phase is Present opening, or when the admin unlocked it and the viewer is its recipient (the admin is Dad), or its recipient is Everyone and the viewer is in the family. It is also unlocked, with nothing for the admin to do and no registering, for such a viewer when its present's clue opens after a story puzzle they have solved (all the players, when that clue waits for everyone); this is computed from the solves, so earlier solves count, and such a present is listed to open whatever its status. A present with no recipient is unlocked for nobody before Present opening, and the page says so.

Outside Present opening, a viewer with an unlocked present to open SHALL see a banner "You have an unlocked present" (or the number of them) on the pages that carry the "New since last visit" banner (not on a solved puzzle's page, which shows its own, and for a player or View As not while the finale is on, see "Finale screens and play"), the admin included, and on their home page the box ID form and their list of those presents, by paper, box ID and size. Its present page SHALL work for them as in "Present opening", by typed box ID, from My gifts, or after a player's tag scan. A player's tag scan outside Present opening SHALL be recorded as always, and then show the present page instead of the broken-system page. The one exception: a present unlocked only by a solve still answers a tag scan with its clue's message, when it has one, and the banner leads to the present. The admin's tag scan outside Present opening shows the admin gift page as usual. The family's remaining count is not shown outside Present opening.

Nobody else SHALL learn anything: for anyone else an unlocked present behaves exactly as a locked one. View As shows what the player sees and records nothing.

#### Scenario: Recipient only
- **WHEN** the admin unlocks Sam's present in Pre-launch
- **THEN** Sam sees it in their list and can open it, and everyone else gets the same 404 as before

#### Scenario: Everyone
- **WHEN** the admin unlocks a present whose recipient is Everyone
- **THEN** every family member sees it and any of them may open it

#### Scenario: Warning about a locked present
- **WHEN** an unlocked present is to be opened after, or together with, a present still locked for the viewer
- **THEN** the page warns of "another present", with no box ID, paper, size or recipient, and opening the whole set marks only the presents unlocked for the viewer

### Requirement: Gift status and notes
Every gift SHALL have a status, in this order: Not purchased, Ordered, Delivered, In hand, Wrapped, Under the tree. Any status SHALL be changeable to any other. Every gift SHALL have free-text notes (at most 2000 characters). A gift created without a tag SHALL default to Not purchased, one created on a tag to Wrapped; gifts that existed before statuses are Wrapped.

#### Scenario: Skip back
- **WHEN** the admin changes a gift from Under the tree to Ordered
- **THEN** it is saved

#### Scenario: Change status from the gift's page
- **WHEN** the admin picks another status in the drop-down on a gift's page (not retired)
- **THEN** it is saved at once, with no Save button, and "Saved" is shown inline on the same row as the drop-down, and clears after 10 seconds (a new pick restarts the 10 seconds; nothing shifts); if saving fails, an error is shown (it stays until the next try) and the drop-down goes back to the stored status

#### Scenario: Status pill in the Gifts list
- **WHEN** the admin views the Gifts list
- **THEN** each card shows its status as a coloured pill beside the "Status:" label, one colour per status (Not purchased red, Ordered amber, Delivered blue, In hand teal, Wrapped violet, Under the tree green), with the label text as well as the colour; the colours come from one map in the client

### Requirement: Remembered wrapping papers
Wrapping paper SHALL be free text, at most 100 characters, and SHALL be stored trimmed, with inner spaces collapsed, in lowercase. The admin SHALL be offered one list, sorted A-Z without duplicates: the canonical papers (a constant on the server: mario santa, pastel trees, colored snowflakes, snowman, red snowflakes, gold snowflakes, green grid, brown pines, green trees) plus every other paper on a gift. A migration lowercases papers already stored.

#### Scenario: Paper used before
- **WHEN** the admin saves "Red Snowflakes"
- **THEN** the gift gets "red snowflakes" and the list offers it once

#### Scenario: No gifts yet
- **WHEN** no gift has a paper
- **THEN** the list still offers the canonical papers

### Requirement: Wrapping paper field
Wherever the admin chooses a wrapping paper (the gift form and linking a tag to a picked gift), the field SHALL show only a drop-down of the offered papers, plus the current paper if it is not among them, and an "Add a new paper" (+) button. The button SHALL replace the drop-down with a focused text input, and Cancel SHALL go back to the drop-down and the earlier paper. With no papers yet, or when the list fails to load, the text input SHALL be shown directly.

#### Scenario: Add a new paper
- **WHEN** the admin taps +, types a paper and saves
- **THEN** the gift gets that paper

#### Scenario: No papers yet
- **WHEN** no gift has a paper
- **THEN** the field is a text input

#### Scenario: Pick a paper on the gift page
- **WHEN** the admin picks a paper in the gift page's Paper drop-down (not in the edit form)
- **THEN** it saves at once and shows "Saved" inline beside the drop-down for 10 seconds, as Status does; "No paper" clears it; a paper not in the list is shown as the first option, and a retired gift shows its paper as plain text

### Requirement: Admin list, reassignment and lookup
The admin SHALL be able to list all gifts with box ID, public ID, recipient, note, paper, status, notes and every scan (who and when), change or clear a gift's recipient, note, paper or notes, change its status, and find a gift by box ID in the Gifts list search (there is no separate Box ID look-up; a retired gift is found under Show retired). Reassignment SHALL NOT change either ID; only the admin setting a box ID (see "Chosen box IDs") changes one.

#### Scenario: Reassign
- **WHEN** the admin changes a gift's recipient
- **THEN** the recipient changes and the note, paper, box ID and public ID do not

### Requirement: The family
The family SHALL be every member of the group named "Branams" (matched ignoring case; "Branam" is accepted too) except user 1, named by display name (or the start of the email when there is none). An admin-only API SHALL return it. If several groups match, one created by user 1 wins. The recipients offered for a gift SHALL be the family, the admin (user 1), the dogs Beckett and Lola, who are not users and never log in, and Everyone: a present for anyone in the family (clue boxes and other general presents), which is not the same as no recipient. A gift's recipient SHALL be stored as a name string, and existing ones SHALL keep showing whether or not they match a member. As a recipient, the admin SHALL be shown as Dad and Tiffany (first name) as Mom, whether stored under their own name or as Dad or Mom; account display names SHALL NOT change, and player names (view-as, leaderboard) are unaffected.

#### Scenario: Group members
- **WHEN** the admin opens the view-as picker
- **THEN** it offers the group's members, not including the admin

#### Scenario: Recipients
- **WHEN** the admin opens a gift form or the Gifts list person filter
- **THEN** it offers the group's members, the admin as Dad, Beckett, Lola and Everyone

#### Scenario: Mom and Dad
- **WHEN** a gift is stored for the admin's name or for Tiffany
- **THEN** admin screens show and filter it as Dad or Mom

#### Scenario: No family group
- **WHEN** no group has a matching name
- **THEN** the admin screens say there is no group named "Branams" instead of showing an empty list

### Requirement: Admin Gifts list filter
The admin's Gifts list SHALL show each gift's status and offer a person filter, a status filter (default All; its Not under the tree choice, URL value `not_under_tree`, lists every gift whose status is not Under the tree) and a text filter, both applied to the list already loaded (no server query). The person filter SHALL default to All and offer each recipient (see "The family"), any other recipient already on a gift, and No recipient. The text filter SHALL be a forgiving search over a gift's note ("What it is"), paper, recipient and notes, plus its box ID and public ID, applied as the admin types. Case, accents and punctuation (hyphens included) SHALL be ignored, so "one punch", "one-punch" and "onepunch" find each other. Every query word SHALL match some field (not necessarily the same one). A word SHALL match as a whole word, a word start, text inside a word, or with a typo (1 edit for words of 4 to 7 letters, 2 for 8 or more, none shorter). Box and tag IDs SHALL match whole only. Results SHALL be ordered closest first (exact, word start, inside, typo; ties keep the list order), and a gift whose box ID or tag ID equals the query SHALL come first. Pressing Enter in the search box SHALL open the first match. The box SHALL have a clear control and the list a count such as "3 of 67". The search text, person, status and Show retired SHALL be kept in the page URL as the query params `q`, `person`, `status` (the status value) and `retired` (`1`), each omitted at its default (empty, All, All, off) and written without adding history entries, so returning from a gift restores them and a reload keeps them. All SHALL combine.

#### Scenario: Pick a person
- **WHEN** the admin picks Judah in the person filter
- **THEN** only gifts for Judah are listed, and picking All lists every gift again

#### Scenario: Gifts with no recipient
- **WHEN** the admin picks No recipient
- **THEN** only gifts with no recipient are listed

#### Scenario: Text search
- **WHEN** the admin types part of a box ID, public ID, what it is, paper or recipient, in any case
- **THEN** only gifts containing that text are listed, and a search matching none says "No gifts match."

#### Scenario: Forgiving search
- **WHEN** the admin types "one punch", or "sokcs" for "Socks"
- **THEN** gifts noted "One-Punch ..." or "Socks" are listed, closest first

#### Scenario: Search kept
- **WHEN** the admin searches, opens a gift and goes Back
- **THEN** the search text and person are still set

#### Scenario: Enter opens the first match
- **WHEN** the admin presses Enter in the search box with at least one match
- **THEN** the first listed gift opens

#### Scenario: Both filters
- **WHEN** a person and text are both chosen
- **THEN** only gifts meeting both are listed

### Requirement: Admin screens
The `client-xmas` app SHALL give the admin, on a phone, screens to generate a batch of tag IDs and copy or download their URLs as plain text or CSV, to retire or delete tags, to record and edit what each gift is, its wrapping paper and its recipient, to delete a gift's tag from its page or edit form, and to list all gifts and find one by box ID in the search. Any other user SHALL see only the player screens.

#### Scenario: Open a gift by box ID
- **WHEN** the admin taps the box ID on a Gifts list row
- **THEN** that gift's page (`/gifts/<id>`) opens

#### Scenario: Scan a blank tag
- **WHEN** the admin opens `/g/<publicId>` for an unassigned tag, nothing armed, and taps New present
- **THEN** the gift is created, its box ID is shown large above the gift form: What it is, wrapping paper (see "Wrapping paper field"), and an optional recipient button for each family member (and for the gift's current recipient if not one of them), saved together

#### Scenario: New present from a typed tag
- **WHEN** the admin types a tag ID in the optional Tag field of the Gift form on the New gift page, or a full `https://xmas.branam.us/g/<id>` URL, in any case and with spaces trimmed, and saves
- **THEN** the tag is checked first: an unknown ID shows "No such tag", and a tag already on a gift or a place clue says so; in each case nothing is created. A free tag gets the new gift linked to it, and the gift's page opens showing the tag

#### Scenario: Scan an assigned tag
- **WHEN** the admin opens `/g/<publicId>` for an assigned tag
- **THEN** its box ID is shown large, then an Edit button; then its What it is, paper (a drop-down that saves as soon as it is picked, like status), status (a drop-down that saves as soon as it is picked) and recipient; then Clue in this present, then a single Replace tag button (between Clue and Retire) that opens the tag box, which starts closed and has no wrapping paper field; then Retire present and Delete

#### Scenario: Untagged gift layout
- **WHEN** the admin opens a gift with no tag
- **THEN** its box ID is shown large, then an Edit button and the Link a tag block (open) come first, above the details; the details, Clue in this present, Retire present and Delete follow

#### Scenario: Tagging an untagged gift
- **WHEN** the admin links or scans a tag on an untagged gift's page
- **THEN** the page switches to the tagged layout: the Replace tag button moves below the details, between Clue in this present and Retire present

#### Scenario: Edit a gift
- **WHEN** the admin taps Edit on a gift, on its page or in the Gifts list
- **THEN** one form changes What it is, paper and recipient (or clears it), and Save updates them together

#### Scenario: Gift with no recipient
- **WHEN** the Gifts list holds a gift with no recipient
- **THEN** that gift is highlighted and the list says how many have none

#### Scenario: Admin scan
- **WHEN** the admin opens a gift's tag URL
- **THEN** no scan is recorded

#### Scenario: Tags page
- **WHEN** the admin opens `/tags`
- **THEN** blank tags (each with Not using and Delete, plus Delete all blank tags), tags with a gift (with Delete), retired blank tags (with Use again) and retired presents (with Delete; un-retired from the gift's page or card) are listed in separate sections

#### Scenario: Retire from a gift
- **WHEN** the admin taps Retire on a gift's card, page or edit form
- **THEN** a confirm naming the box ID and what it is comes first, and a retired gift offers Un-retire in place of Edit

#### Scenario: Confirm a delete
- **WHEN** the admin taps Delete
- **THEN** a confirm is shown first: for a gift it names the box ID, what it is and the number of scans; for a blank tag it says this is for tags never written to a sticker; for all blank tags it states the count

#### Scenario: Non-admin
- **WHEN** any other user opens `/`, `/tags` or `/g/<publicId>`
- **THEN** no admin screen is shown

### Requirement: Player scans
A logged-in user SHALL be able to record a scan of an assigned tag and list the gifts they have scanned. A scan SHALL be stored with user, gift and time only if that user has no stored scan of that gift on the same xmas day (see "One day boundary"); the earliest is kept, and a repeat scan that day still opens the gift but stores nothing. Existing rows are not changed. Except for a present unlocked for the viewer (see "Present opening" and "Unlocked early"), player responses about a gift SHALL contain only scan times, except that the list SHALL also give each gift's wrapping paper and a reference to open it by (the player's own first scan, not an ID of the gift): no public ID, box ID, recipient, what it is, status or notes.

#### Scenario: Scan a gift
- **WHEN** a logged-in user posts a gift's public ID to `/api/xmas/scans`
- **THEN** the scan is recorded and the gift appears in that user's list only

#### Scenario: Repeat scan the same day
- **WHEN** a user scans a gift they already scanned earlier the same project day
- **THEN** the gift opens as usual and no new scan is stored

#### Scenario: Blank or unknown tag
- **WHEN** a user posts a public ID that no gift has
- **THEN** the server responds 404 (410 for a retired tag) and records nothing

### Requirement: Player screens
The `client-xmas` app SHALL give a logged-in user other than the admin a gift page at `/g/<publicId>` and a home page listing the gifts they have scanned. Except for a present unlocked for the viewer, neither SHALL show a public ID, box ID, recipient, note, status or notes, or any admin option; the wrapping paper SHALL be shown on the home page only. Gifts SHALL be told apart by a number given in the order the user first scanned them, with times in US Eastern. Player-visible wording SHALL say "registered" for a present, never "scan", "scanned", "tag", "NFC" or "found" (a place clue, hidden under a present or elsewhere, keeps "found"); the opening phase may say "scan" (tw-bb6h).

#### Scenario: Scan a gift's tag
- **WHEN** a player opens a gift's tag URL
- **THEN** the scan is recorded once for that visit and the page says the gift is on their list and shows the broken system (see "Broken-system page")

#### Scenario: Scan a gift whose clue is open
- **WHEN** a player opens the tag URL of a gift whose clue is open to them
- **THEN** in place of the broken system the page says the gift is on their list, shows the clue's own text on a highlighted clue card with nothing more to tap, and links to `/hunt` and home
- **AND** that clue alone is marked seen, so the new-clue box does not count it; View As records nothing

#### Scenario: Scan a gift whose clue is not open
- **WHEN** a gift has no clue for the player, or its clue still waits for a puzzle
- **THEN** the response and the page carry nothing of a clue

#### Scenario: Scan a tag with no gift
- **WHEN** a player opens `/g/<publicId>` for an unassigned, unknown or deleted tag
- **THEN** a "Not a gift yet" page is shown and nothing is recorded

#### Scenario: Scan before signing in
- **WHEN** a logged-out user opens a tag URL
- **THEN** a themed page says they registered a gift for GIFTNET and need to log in to track it, with a Log in button to `/login`; it asks the server nothing about the gift and shows nothing of it
- **AND** when they then sign in they arrive at that tag's page and the scan is recorded
- **AND** any other logged-out URL goes straight to `/login`

#### Scenario: Scan again
- **WHEN** a player scans a gift they found earlier
- **THEN** it is listed once, with the same number, its first scan time and its last scan time

### Requirement: Open a gift from My gifts
Each gift on My gifts SHALL show its wrapping paper as the admin set it (nothing when unset) and SHALL open, at `/found/<ref>`, its present page when it is unlocked for the viewer (see "Present opening" and "Unlocked early"), and otherwise the view a saved scan of it shows: that the gift is on the list, the broken system and, with the games on, the waiting-clue link when its clue is visible. Opening SHALL NOT record a scan or change the list. The server SHALL answer `GET /api/xmas/scans/<ref>` only for a gift on the caller's own list (a retired gift is not on it), and 404 otherwise; View As applies.

#### Scenario: Open a gift
- **WHEN** a player taps a gift on My gifts
- **THEN** its scan view is shown and no scan is recorded

#### Scenario: Not on the list
- **WHEN** a player asks for a reference that is not on their list
- **THEN** the server responds 404

### Requirement: Admin views as a player
The admin (user 1, session cookie) SHALL be able to view the player screens as one player, chosen from the family (see "The family"). The choice is sent as `?viewAs=<userId>` on `/api/xmas/scans`, and the server SHALL honour it only for user 1, ignoring it from anyone else. While viewing as a player, no scan SHALL be recorded, the player's screens SHALL be shown as that player sees them, and a banner SHALL say who is being viewed, that scans are not recorded, and offer a one-tap return to admin. The choice SHALL last, across tabs opened by scanning tags, until the admin returns.

#### Scenario: Scan a tag while viewing as
- **WHEN** the admin, viewing as a player, opens a gift's tag URL
- **THEN** the player's gift page is shown and no scan is recorded

#### Scenario: My gifts while viewing as
- **WHEN** the admin, viewing as a player, opens the home page
- **THEN** that player's scanned gifts are listed

#### Scenario: Non-admin sends viewAs
- **WHEN** a user other than user 1 sends `viewAs` with a request
- **THEN** it is ignored: they see their own gifts and their own scan is recorded


### Requirement: Way home
Every Christmas-site screen SHALL have a way back to the home page (`/`). The "Xmas" title in the page header SHALL be a link to `/`. Every link to `/` SHALL be labelled "Home", including on the word and connections puzzle pages and lists (`/words`, `/words/<date>`, `/connections`, `/connections/<id>`), the hunt (`/hunt`), a day's page (`/day/<date>`) and the gift and present pages; a link beside an existing list link (All passwords, All days, All grids) keeps that link. The "My gifts" heading on the home page keeps its name. Going home SHALL NOT end View As: the admin, viewing as a player, reaches the player's home page still viewing as that player.

#### Scenario: Home from a puzzle
- **WHEN** a player opens a word or connections puzzle, the hunt, or a day's page
- **THEN** a "Home" link is visible beside the page's other links, and it opens the home page

#### Scenario: Title goes home
- **WHEN** a player taps the "Xmas" title in the header of any screen
- **THEN** the home page opens

#### Scenario: Home while viewing as
- **WHEN** the admin, viewing as a player, taps "Home" on any puzzle or gift screen
- **THEN** the player's home page opens, still viewing as that player with the banner shown

### Requirement: Admin ribbon
The admin screens SHALL have, under the page title, a row of six group tabs and under it the pages of the current group, the current group and page highlighted; on a phone each row uses smaller text and tighter padding, and wraps onto a second line rather than scrolling sideways, and View As stays at the right of the title row. Groups and pages, in order, with their addresses (which do not change, so old links keep working): **Presents** (Gifts `/`, Gift tags `/tags`, Write tags `/write`, Xmas morning `/opening`); **Games** (Passwords `/puzzles`, Connections `/groups`, Snowflake `/snowflakes`, Decoder `/decoder`); **Hunt** (Puzzles `/story-puzzles`, Clues `/clues`, Clue tags `/tag-puzzles`, Typed answers `/answers`); **Players** (Activity `/activity`, Easier mode `/players/easier`, Typing codes `/players/typing`); **Finale** (Remote `/remote`, TV screens `/finale/tv`: the GIFTNET Terminal connections and a link to the TV preview); **Settings** (Game `/system`: game state, advent calendar start; Look `/system/look`: player theme; Story `/system/story`: the broken-system page). On the admin pages only the story puzzles are called puzzles: the daily games are passwords, Connections grids and Snowflakes; a clue of kind `step` is a "typed answer" clue; sets of clue tags are "clue tags". Player screens, the API and its kinds do not change. Every add and edit form on the admin pages SHALL start collapsed behind a button, open when pressed (Edit on a list item opens its form filled in) and close after a save; read-only status shows at once and nothing is remembered between visits.

### Requirement: Broken-system page
After a saved scan, the player's gift page SHALL show the gift tracking system as broken, under the software's name. It SHALL be built from `GET /api/xmas/system`, which takes no tag, gift or player and returns only the stage, the software name, the good AI's name, that stage's rogue AI lines and the names: the recipients (see "The family", without Everyone) and the admin's extra decoy names. It SHALL NOT depend on the scanned gift: a flickering recipient field shows any of those names or noise, never chosen by the real one. Effects SHALL be CSS and React only, readable on a phone, with no full-screen flashing; with reduced motion preferred nothing animates, reboots or flickers and the rogue lines are shown whole. If the request fails, the page still says the gift is on the list. The Recipient field SHALL change about every 1.2 seconds. The Gift registry panel SHALL be its label, a bar of ten blocks and a percentage: at stages 1 and 2 they climb, fall back and climb again from 61% and 34%, at stage 3 the bar jumps erratically beside `??%`, and at stage 4 it is full at 100%. Before stage 4 the Last error panel SHALL report the glitch that just fired, each kind (recipient change, title, panel tear, reboot, rogue line) with its own error number (the recipient's varies within one family), in the rogue AI's wording at stage 3; after another kind, recipient changes SHALL NOT replace it for about 1.2 seconds. No error line SHALL depend on or hint at a recipient or gift. With reduced motion preferred, and at stage 4, the bar is still at the stage's starting value and Last error is one fixed line.

#### Scenario: Same page for any recipient
- **WHEN** a gift's recipient changes
- **THEN** `GET /api/xmas/system` returns the same response

### Requirement: Stages by date
There SHALL be four stages: 1 glitching (jitter, swapped letters, scan lines, an error code), 2 failing (more of it, a failed panel and periodic reboots), 3 takeover (a watching eye, the rogue AI in control) and 4 restored (a clean page; the owner reveal is not part of it). Stages 2 and 3 SHALL begin on admin-set dates (defaults 2026-12-13, 12-20) at 6 AM Eastern. Stage 4 SHALL have no date: players see it only while the admin's "Restore the system" switch is on, and stage 3 lasts until then. Rogue AI lines for stages 1 to 3 type out on the page (stage 1 has none by default); `{ai}` and `{system}` stand for the names.

#### Scenario: A stage begins
- **WHEN** it is 6 AM Eastern on the takeover date
- **THEN** players see stage 3 with its lines only

#### Scenario: No date restores the system
- **WHEN** it is 2026-12-25 or later and the switch is off
- **THEN** players see stage 3, also where a stage 4 date was saved before the switch existed

### Requirement: Restore the system
The System screen SHALL have a "Restore the system" switch, off by default, showing its state. Turning it on SHALL ask to confirm, saying what players will see; turning it off SHALL ask too. It SHALL be set only by `PUT /api/xmas/admin/restored { restored }` (admin only), so saving the other System settings SHALL NOT change it. While on, players see stage 4 on any date.

#### Scenario: Turned on
- **WHEN** the admin turns the switch on in early December and confirms
- **THEN** players see stage 4

#### Scenario: Confirm refused
- **WHEN** the admin cancels the confirmation
- **THEN** nothing changes

### Requirement: Broken-system settings and preview
The admin SHALL have a Settings group (see "Admin ribbon"); its Story page (`/system/story`) SHALL edit the software name (default GIFTNET), the good AI name (default ELF), the stage 2 and 3 dates (in order), the rogue AI lines by stage and the extra decoy names (a default Christmas-and-computer themed list, all removable; decoys are never offered as recipients), and SHALL be able to preview any stage (`/system/preview/<stage>`) with the saved settings without changing dates or restoring the system.

#### Scenario: Preview
- **WHEN** the admin previews stage 3 in early December
- **THEN** stage 3 is shown to the admin and players still see stage 1

#### Scenario: Dates out of order
- **WHEN** the admin saves a takeover date before the failing date
- **THEN** the server responds 422 and nothing changes

### Requirement: Takeover look
**App**: xmas

While the games are on and the stage is 3, the player screens (and View As)
SHALL be in Rudy's look; Pre-launch, Present opening and the admin's own pages
are unaffected. It is display only: nothing is locked, no game, clue or puzzle
works differently, and its text says nothing about any of them. Leaving stage 3
SHALL put everything back, on an open page within about 10 seconds.

- **Colors**: a dark red set replaces the admin's theme (also on the TV), with
  the games' letter states and group colors clearly different from each other.
  The header shows Rudy's eye and "Under Rudy's control".
- **Rudy's line**: the home page, Clues and puzzles and a day's page each show
  one of the admin's stage 3 lines near the top; with none set, no line.
- **The scene**: once per player per device (local storage), full screen: ELF
  starts a message, is cut off, the screen breaks up, the eye opens and Rudy
  types "<system name> belongs to me now." It has a Skip, and a tap goes on. It
  is not shown over a scan's page (`/g/`, `/c/`, `/found/`, `/present/`), the
  finale's `/play`, or in View As. No full-screen flashing; with reduced motion
  it is a still picture.
- **TV**: the scene plays once when the stage turns to 3 while the board is
  showing, then the board returns by itself.
- **Admin preview**: `/system/preview/3` also shows the header, a line and a
  button that plays the scene.

#### Scenario: First visit after the takeover
- **WHEN** a player first opens the home page at stage 3 with the games on
- **THEN** the scene plays, and after a tap the page is in Rudy's colors; a reload does not play it again

#### Scenario: Restored
- **WHEN** the admin restores the system
- **THEN** the player screens and the TV are back in the chosen theme with no line or header mark

### Requirement: Game phase
The admin SHALL set the game phase on the System screen: **Pre-launch** (the default, also for settings saved before phases existed), **Games on** or **Present opening**, switched by hand only (never by the stage dates), any way at any time. Turning the games on or starting present opening asks for a confirm. Saving the other System settings SHALL NOT change the phase.

In Pre-launch a player has only the broken-system page after a scan, My gifts, and the family's scan counts. The server SHALL refuse (403) players every Word Guess, Connections and game (hunt, clue, step) route; a scan of a place tag SHALL answer as a tag with no gift (404) and record no find; a gift scan SHALL be recorded but report no unlock. No banner, link or screen for games or clues SHALL be shown (their addresses lead to My gifts). Everything in "Daily Word Guess" and the requirements after it applies to players only with the games on; each puzzle's and clue's own dates and locks still apply then. In Present opening players can play (tw-7heg): every game and clue route and page, the hunt, leaderboards, calendar, hints and Decoder included, SHALL work as with the games on, with each player's results, clues and progress as they were, and what is said of "the games on" for those routes and pages applies. Everything else that happens only with the games on does not happen in Present opening: a scan of a place tag or a clue tag answers as in Pre-launch, there is no banner about new games or clues and no takeover look or scene, and the Terminal is unchanged. "Present opening" says what the home page shows. `GET /api/xmas/phase` says `live` (games on) and `playing` (the games can be played: either phase) apart. Admin routes are the same in every phase, and View As SHALL show what that player gets in the current phase.

#### Scenario: Before launch
- **WHEN** a player asks for `/api/xmas/game`, `/words` or `/connections` in Pre-launch
- **THEN** the server responds 403

#### Scenario: Playing on Christmas morning
- **WHEN** a player asks for `/api/xmas/words` or `/game` in Present opening
- **THEN** the server answers as with the games on, and a guess or answer counts

#### Scenario: Scans carry over
- **WHEN** a player scanned a clue present in Pre-launch and the admin turns the games on
- **THEN** the clue unlocks as for any earlier scan

### Requirement: Player theme
The player screens (login, My gifts, scan and broken-system page, Word Guess, Connections, hunt, banners, account sheet) SHALL be shown in one of three color themes: **CRT green and muted red** (`crt-red`, the default, also for settings saved before themes existed), **Pure CRT green** (`crt`) or **Christmas** (`christmas`). The admin SHALL pick it on the Look page (`/system/look`); saving the other System settings or switching the game phase SHALL NOT change it. `GET /api/xmas/theme` SHALL answer it without sign-in, so the login screen is themed. The admin screens SHALL NOT be themed, except the broken-system preview and View As, which show what players get. Themes use system fonts only, and keep the reduced-motion behaviour.

#### Scenario: Switch theme
- **WHEN** the admin picks Christmas
- **THEN** a signed-out request for `/api/xmas/theme` answers `christmas` and players see that theme

#### Scenario: Not the admin
- **WHEN** a player sends `PUT /api/xmas/admin/theme`
- **THEN** the server responds 403

### Requirement: Family scan counts
`GET /api/xmas/leaderboard` SHALL give the family, in any phase, each member's name and number of presents scanned, and nothing else: nothing about any present or whose it is. In Pre-launch My gifts SHALL show it.

#### Scenario: Counts only
- **WHEN** a player has scanned one present
- **THEN** the list shows their name with 1

### Requirement: Daily Word Guess
The family SHALL each play their own game of guessing a hidden word in 6 tries, one word per date, opening at 6 AM US Eastern; past days stay playable. Each letter of a guess SHALL be marked right place, wrong place or not in the word, a repeated letter only as often as the word holds it. Words are 3 to 8 letters (usually 5). A guess SHALL be accepted when it is the word, a dictionary word (`an-array-of-english-words`, server only) or one of the admin's extra words. No response to a player SHALL contain the word, also after a failed game. The page has the broken-system look with a taunt from Rudy, an on-screen keyboard coloured by used letters, and the names of the family who solved it. Nothing here refers to any gift.

#### Scenario: A new day
- **WHEN** it becomes 6 AM Eastern on a puzzle's date
- **THEN** the family can play it

#### Scenario: Out of tries
- **WHEN** a player's sixth guess is wrong
- **THEN** the game is over for them and the word is not shown

#### Scenario: Try again
- **WHEN** a player who used all their guesses without solving presses "Try again"
- **THEN** they get an empty board with all 6 tries at once, as often as they need; the failed guesses are kept, and a solve on a retry is a solve like any other except on the leaderboard

#### Scenario: Nothing to retry
- **WHEN** a retry is asked for while the game is running or solved, or by the admin viewing as a player
- **THEN** the server refuses it

#### Scenario: Not family
- **WHEN** a user outside the family asks for the puzzles
- **THEN** the server responds 403

### Requirement: Rudy lies
On a day the admin turns it on, one tile in one of a player's first three guesses SHALL show a false mark (never a false "right place", never on a solving guess), the same on every load. The player SHALL be told Rudy may lie that day, and when the game ends SHALL see the true mark with the lied tile pointed out. A player in easier mode is never lied to: every mark is true, no tile is pointed out and no warning shows, following the setting as it is at each load. The admin's trial game is not affected.

#### Scenario: Easier mode on a lying day
- **WHEN** a player in easier mode plays on a day Rudy lies
- **THEN** every mark is true and there is no warning, during and after the game, and other players still get both

#### Scenario: Game over
- **WHEN** the player solves after being lied to
- **THEN** the tile shows its true mark and is ringed

### Requirement: Editable taunts
Rudy's lines in Word Guess, Connections and Snowflake, and ELF's and Rudy's in the finale, SHALL be content the admin (user 1, session cookie or API token) reads and replaces as one document with `GET|PUT /api/xmas/admin/taunts`. Each entry is an ordered set of 1 to 30 lines of 1 to 200 characters, and the game shows one of the set's lines. Word Guess has a set for each number of guesses used (before the first, then after 1 to 5), one when solved and one when locked. Connections has a set for each mistake (first to fourth), and one each for Rudy reorganizing the grid, a solved grid and four mistakes. Snowflake has a set for a refused word and one for a solve; a document without them SHALL be accepted and takes the built-in lines. The finale (`restore`) has ELF's and Rudy's sets for each of four bands of the restore progress, optional in the same way; `{ai}` and `{system}` stand for the names. A document that is incomplete or has other keys SHALL be refused. With nothing loaded, both games SHALL show the built-in lines. Lines MAY change at any time, also after players have guessed; a game shows the new ones the next time it hears from the server. A reload need not show the same line. A trial game shows the same lines. The play-history reset SHALL NOT remove them.

#### Scenario: Nothing loaded
- **WHEN** no document has been loaded
- **THEN** each level and event shows its built-in line, and reading the taunts returns those lines

#### Scenario: A level's set
- **WHEN** the set for five guesses used holds several lines
- **THEN** a player with one guess left sees one of them

### Requirement: Easier mode hints
Each daily password, Connections grid and Snowflake puzzle SHALL have one ordered list of hint texts, set by the admin over the API and in each game's admin editor (a Hints box, one hint per line), with no link to groups or words. Only a player in Easier mode SHALL get hints: no response to another player SHALL contain one, and the game page SHALL show them nothing new. The page of an Easier mode player SHALL have one Hint button when the puzzle has hints left; each press SHALL open the next hint, and every hint opened so far SHALL be listed at the bottom of the page, in order. The button SHALL be gone when the list is used up, and there SHALL be no button for an empty list. Solving a group or finding a word SHALL NOT change the list. How many hints a player has opened SHALL be kept on the server, and the server SHALL send only the opened ones. Opened hints SHALL change nothing in scores, solves, leaderboards, streaks or the NEW banner; their only other use is to break ties for Best on the GIFTNET Terminal. The Snowflake length hint stays for everyone. View As SHALL show the viewed player's hints and record nothing; "Try it" has none.

#### Scenario: Hints one at a time
- **WHEN** an Easier mode player presses Hint on a password with three hints
- **THEN** the first hint is shown, then the second on the next press, then the third and the button goes; a reload shows the same ones

#### Scenario: Not in Easier mode
- **WHEN** another player asks for the same puzzle's hints
- **THEN** they get none, and their page has no Hint button

### Requirement: Snowflake
The family SHALL each play their own Snowflake puzzles, one per date, opening at 6 AM Eastern on that date and staying playable; a date without one shows nothing. Seven different letters are shown as hexagons, one in the center and six around it. An entry counts when it has 4 letters or more, uses the center letter and only the seven (repeats allowed), and is a bonus word or a dictionary word. Bonus words are chosen by the admin and count even when not in the dictionary; the admin MAY mark any of them as clue words, which are bonus words in every other way. Other accepted words are regular words: they are just accepted, with no label. A puzzle MAY have no bonus words; it then has a points goal and is solved when the player's score reaches it. With bonus words the page shows "Found N of M bonus words", clue words included, without saying how many are clue words; with none it shows "N of GOAL points" and offers no bonus-word list or hint, and the list of puzzles says the same and nothing about hidden words. The page lists the player's bonus words, marking each found clue word as a clue, apart from their regular words (which have no heading), and marks a word using all seven letters as a Blizzard. A refused entry costs nothing and says why. Finding all M bonus words, or reaching the goal when there are none, solves the puzzle and shows its unlock text, if any; the solve's time is that of the word that did it. On a puzzle with bonus words a Hint button any player may press shows the lengths of the bonus words not yet found. After it, a second button any player may press shows the pattern of one more hidden bonus word, the shortest first (ties in alphabetical order): its length in blanks with every occurrence of the center letter shown, such as `_ _ S _ S`; each press shows one, the button says how many words are left and is gone when none is, and a found word's pattern goes away. Both buttons say their cost. On a puzzle dated 2026-12-21 or later each press of either costs 5 points off the score, which is never below 0 and reads such as "Score 41 (hints -15)" on the page, and the list of puzzles shows the same score; earlier puzzles keep both hints free and their scores. Solves, the leaderboards and Easier mode hints are not affected by the cost. A pattern press counts like the lengths hint (the puzzle is started, the admin can no longer change its words), View As shows the viewed player's patterns and records nothing, and a history reset of snowflakes clears them. The server SHALL send only the patterns pressed for and never an unrevealed pattern or word. The page shows the player's score (1 for a 4-letter word, 1 a letter for longer ones, 7 more for a Blizzard, and 5 more for a bonus word, clue words included), never out of a total. The outer letters move on the player's Shuffle button, and Rudy rearranges them when the player is idle on an unsolved puzzle, on Connections' idle timer, with taps on letters ignored until they settle; he never does for a player in easier mode, and the center and the word being typed stay put. The page may also glitch: a letter garbles for a moment, one outer letter opens in static labelled TAP TO REPAIR until tapped, and a refused word shudders the board. A glitch never costs anything, changes an answer or lets a tap land on the wrong letter; with Reduce Motion there is no animation and no garble or static. The server SHALL judge every entry, and no response to a player SHALL contain a bonus or clue word they have not found, its length before they ask for the hint, or which of the two it is. One player's words are never shown to another; the page names who has solved it.

The admin SHALL enter a puzzle by date (letters, center, bonus words and which of them are clue words, or a points goal, unlock), on a screen or over the API. A bonus word the letters cannot make SHALL be refused, and so SHALL a clue word not among the bonus words, or a puzzle with neither bonus words nor a goal. A goal is from 1 to 10000, kept only when there are no bonus words; the screen offers 50. Beside the goal the admin is shown the points all the puzzle's words are worth together. The admin is shown the dictionary words using all seven letters. Once a player has found a word or asked for the hint, only the unlock text may change (the goal and clue marks are locked like the letters); the puzzle may be deleted. "Try it" plays any puzzle without saving anything. Resetting play history clears finds and hints and keeps puzzles. Players are refused while the games are not on, and View As records nothing.

#### Scenario: Secrecy
- **WHEN** a player opens a puzzle they have not played
- **THEN** they receive the letters and the number of bonus words, and no bonus or clue word, length or kind

#### Scenario: Solved
- **WHEN** a player enters the last bonus word, clue words among them
- **THEN** the puzzle is solved and its unlock text is shown

#### Scenario: Clue words are not enough
- **WHEN** a player has every clue word and not every bonus word
- **THEN** the puzzle is not solved

#### Scenario: Saved before bonus words
- **WHEN** a puzzle saved with clue words only is upgraded
- **THEN** every one of them is a clue word and a bonus word, and players keep what they found

#### Scenario: Easier mode
- **WHEN** a player in easier mode leaves a puzzle idle
- **THEN** the letters stay where they are

#### Scenario: Points goal
- **WHEN** a puzzle has no bonus words and a player's score reaches its goal
- **THEN** the puzzle is solved and its unlock text is shown, and until then it is not solved

#### Scenario: Neither words nor goal
- **WHEN** the admin saves a puzzle with no bonus words and no goal
- **THEN** it is refused

#### Scenario: Impossible bonus word
- **WHEN** the admin saves a bonus word that lacks the center letter
- **THEN** it is refused and nothing is saved

### Requirement: Clue unlocks and admin override
A word MAY carry an unlock text. Solving SHALL show it to the solver only, until it is shared (see "Sharing near the end"). The admin SHALL be able to give any word's clue, or open any puzzle before its date, to one family member or all current ones, solved or not. A grant is not taken back.

#### Scenario: Share a clue
- **WHEN** the admin gives a clue to the whole family
- **THEN** each of them sees it without solving

### Requirement: Admin trial games
The admin SHALL have a "Try it" button on each word (`/puzzles`) and each grid (`/groups`) that opens the player's game screen, themed as players see it, marked as a trial. It SHALL play as a player's game does: the same checks and marks, Rudy's taunts and lie, mistakes, the wait and retry on grids, and the unlock once solved. A trial SHALL save nothing (no guesses, solves, seen marks, visits, activity, solver names or clue unlocks), so the puzzle stays editable and can be started over any number of times. It SHALL work for any date and in any phase. Only user 1 MAY use it; its routes are admin routes, and the player routes still refuse the admin.

#### Scenario: Try a future puzzle
- **WHEN** the admin tries and solves a word dated next week in Pre-launch
- **THEN** the unlock is shown, nothing is recorded, and the word can still be changed

### Requirement: Connections mini game
The family SHALL each play their own Connections puzzles: 16 words in a 4x4 grid, in four named groups of four, easiest to hardest by color. A player picks four and submits; a right group locks in as a colored row with its name, a wrong one costs one of four mistakes, and "one away" is said when three are right. Shuffle and deselect SHALL be offered. After four mistakes the player may try again from a full board, after the puzzle's wait (default none). The page shows who in the family solved it. No response to a player SHALL contain a group they have not found (also after failing, or when its unlock is shared). Glitches are cosmetic: a tile garbles briefly, a wrong guess shudders the grid with a Rudy comment, a shuffle sometimes scatters and returns, and now and then one tile shows static, labelled TAP TO REPAIR, until tapped; with reduced motion preferred, the animated and random effects are off, except Rudy's shuffle, which then happens without animation.

Rudy SHALL also shuffle the grid himself from time to time, with a line from him and a slower scatter than the Shuffle button's, on an idle timer that every interaction starts again: 35 to 65 seconds after the last one, never for a player in easier mode, not while the page is hidden, and not once the player has done nothing for 3 minutes. Picked words stay picked, and it never costs a mistake. Whenever tiles move (Rudy's shuffle, the Shuffle button, a found group leaving or returning), taps and clicks on tiles SHALL be ignored from just before the move until 500 ms after it, and so is a press that began before or during that time, however late it is released. A trial game behaves the same.

A puzzle SHALL open at 6 AM Eastern on its release date and, if so marked, once the puzzle has started. It MAY carry an unlock, shown to its solver, shared per "Sharing near the end", and given by the admin like a word's (see "Clue unlocks and admin override"). The admin SHALL enter, edit and delete puzzles on `/groups`, see attempts, guesses, mistakes and solves per person, and open a puzzle early or give its unlock to one or all. Groups with guesses SHALL NOT be changed. Players list them on `/connections`; the new-since-last-visit boxes, home buttons and activity counts include them. Nothing is recorded while viewing as a player.

The admin MAY mark one of a grid's 16 words as broken (off by default). Its tile SHALL show static labelled TILE LOST for the whole game, and SHALL be picked and submitted like any other, so the grid is solved by elimination. No response to a player, a trial included, SHALL contain that word until its group is found: the tile carries a stand-in ID, which the server judges as the word. Once found, the group shows the word. The TAP TO REPAIR tile and the flicker SHALL skip it.

#### Scenario: Broken tile
- **WHEN** a player opens a grid with a broken word, or makes a wrong guess with its tile
- **THEN** nothing they receive contains the word, and the tile still says TILE LOST

#### Scenario: Broken tile's group found
- **WHEN** a player submits the broken tile with the other three words of its group
- **THEN** the group locks in and shows all four words

#### Scenario: One away
- **WHEN** a player submits three words of one group and one of another
- **THEN** they are told one away and lose a mistake

#### Scenario: Press across a shuffle
- **WHEN** a player presses a tile before a shuffle and releases it after
- **THEN** nothing is selected

#### Scenario: Rudy shuffles an idle board
- **WHEN** a player leaves the visible board alone for about a minute
- **THEN** Rudy says a line and the tiles scatter into a new order

#### Scenario: Four mistakes
- **WHEN** a player makes a fourth mistake
- **THEN** the remaining groups are not revealed and they may try again

### Requirement: Easier mode
The admin SHALL be able to turn a "make the game easier" setting on or off for each family member, on the Easier mode page (`/players/easier`) and over the admin API; it is off by default and stored by account ID. It is general, not specific to one game: every game that shuffles on its own SHALL NOT do so for a player in easier mode, and other easier behaviour added later SHALL use this same setting. Its effects are that Rudy's idle shuffle never runs and that Rudy never lies about a letter in Word Guess; the Shuffle button, its occasional scatter and the other glitches stay. The player is not told, nothing shows it to other players, View As shows the viewed player's setting, and resetting play history leaves it.

#### Scenario: An idle board in easier mode
- **WHEN** a player in easier mode leaves the visible board alone
- **THEN** the tiles do not move

#### Scenario: Everyone else
- **WHEN** another player leaves their board alone
- **THEN** Rudy shuffles it as before

### Requirement: Typing a code
The admin SHALL be able to let each family member type a code instead of holding a phone to it, on the Typing codes page (`/players/typing`) and over the admin API; it is off by default, stored by account ID, separate from Easier mode, and resetting play history leaves it. A player with it on SHALL get a box labelled "Type the code from a present or a clue", with a Go button (Enter submits) on the home page, in every phase, and on `/play` during the finale, with a link to the Enter Clue ID page on the home page. Nobody else sees either, nothing tells other players who has it, and View As shows the viewed player's setting.

The box SHALL take a present's box code, a gift tag's or clue tag's ID, or its full `/g/<id>` or `/c/<id>` address, ignoring case and spaces, and SHALL open that tag's page (for a box code, the present's tag), so that everything after is exactly as if the tag had been opened on a phone. A box code SHALL work the same for a present with no tag: its page registers the present and shows what a tag's page would, and a tag given to it later keeps what was registered. The server SHALL take a box code only from a player with the setting on (the admin too; in View As, the viewed player's setting). A box code of a retired present, a box code from anyone without the setting, and anything else SHALL answer "Nothing has that code. Check it and try again.", keep what was typed, record nothing and say nothing about what it might belong to. The answer says nothing about the present beyond what its page shows. The present page's box ID form is unchanged.

A page at `/clue`, titled "Enter Clue ID", SHALL offer the same field for clue tags only to any signed-in family member, with or without the setting; a present's ID or box code gets the unknown answer there. A person signed out who opens it returns to it after signing in. The wording players see SHALL never say "tag" or "scan". The setting only shows the box: tag addresses remain open to any signed-in player.

#### Scenario: A typed gift code
- **WHEN** a player with the setting on types a present's ID in capitals with spaces
- **THEN** its page opens and the present is registered as on any open

#### Scenario: A typed box code
- **WHEN** a player with the setting on types the box code written on a present
- **THEN** that present's page opens as if its tag had been opened on a phone

#### Scenario: A box code without the setting
- **WHEN** a player without the setting asks the server for a box code
- **THEN** the answer is that of an unknown code

#### Scenario: A box code of a present with no tag
- **WHEN** a player with the setting on types it
- **THEN** the present is registered once and its page is as after opening a tag

#### Scenario: An unknown code
- **WHEN** a player types a code nothing has, or the box code of a retired present
- **THEN** they are told to check it, what they typed stays, and nothing is recorded

#### Scenario: Everyone else
- **WHEN** a player without the setting opens their home page
- **THEN** there is no box and no link to Enter Clue ID

### Requirement: Grid names
Players SHALL see a Connections grid by its release day, written as the Daily Word's day ("Sun, Dec 13"), never by its database ID. When two or more grids the player can see share a release day, they SHALL be numbered within it, "Sun, Dec 13 (1)", "(2)", in ID order (grids have no release time). Only the grids the player can see count toward the numbers, so a grid they cannot see never shows in or changes a name. The name SHALL be the same on every player screen that names a grid: the list (`/connections`, newest day first, the grids of one day in their numbered order), the grid page title, the home page's Connections button, and the calendar day page's Connections entry (which reads "Rudy's files (Connections)" with the number added when its day has several). The server computes the name in one place and sends it. The admin screens keep the ID. The admin's "Try it" names a grid by the numbering over every grid on the day.

#### Scenario: Two grids on one day
- **WHEN** two grids released on Sun, Dec 13 are both visible to a player
- **THEN** the list shows "Sun, Dec 13 (1)" above "Sun, Dec 13 (2)" in the list's order, the grid pages, home button and day page use the same names

#### Scenario: A hidden grid on the same day
- **WHEN** a second grid on the day is not visible to the player
- **THEN** the visible grid is named "Sun, Dec 13" with no number, and nothing tells the player the hidden grid exists

### Requirement: New since last visit
Every player page except a puzzle's own game screen (where it would push the keyboard off a phone) SHALL show at most one prominent box for new games and at most one for new clues, however many there are. Today is the site's day, as the server decides it.

The games box counts today's password, Connections grids and Snowflake that are playable and never opened by that player (no guess, word found, hint or visit): "3 new games to play. Tap to see." ("1 new game" for one), linking to the home page. It SHALL NOT show on the home page, whose buttons say it, and an older unfinished game never makes it.

The clue box counts every clue the player has received and not been shown, from any source (passwords, Connections, Snowflake, the hunt, clue tags): "2 new clues. Tap to see." ("1 new clue" for one), linking to `/hunt`. It SHALL be checked again when the page changes and when the player comes back to the site (no timer). It counts clues only; what waits for an answer has its own boxes (below). It SHALL NOT show on `/hunt` or on a clue tag's page (`/c/<id>`).

#### Scenario: Several days behind
- **WHEN** a player has opened nothing for four days and visits `/hunt` or `/words`
- **THEN** one games box counts only today's games

#### Scenario: Clue given by the admin
- **WHEN** the player next loads a page
- **THEN** the clue box counts it until they see it

#### Scenario: Clues from two sources
- **WHEN** a player has a new password clue and a new hunt clue
- **THEN** one box says "2 new clues. Tap to see."

### Requirement: Banners for what waits for an answer
**App**: xmas

While the games are on, everything that waits for a player's answer SHALL have its own banner box, apart from the new-clue box, from when the player can act on it until they have solved it; seeing it SHALL NOT end it. One rule SHALL cover every kind. It SHALL be checked when the other banners are, on the same pages, never over a daily game, and View As shows the viewed player's and records nothing. NEW marks in lists are unaffected.

A typed step counts while it is open to the player, unsolved and taking answers (not before `answerFrom`). One box covers all of them: "A question needs your answer" ("N questions need your answers" for more than one), "Tap to answer.", linking to `/hunt`. It SHALL NOT show on `/hunt` or `/c/<id>`, and SHALL NOT name the question, its label, its puzzle or its clues. Ordered tag puzzles are as in "Tag puzzles to put in order".

#### Scenario: Seen but not answered
- **WHEN** a step opens to a player, who visits `/hunt` and leaves without answering
- **THEN** the box still shows, and it is gone once they have answered it

#### Scenario: Too early to answer
- **WHEN** a step is shown to a player before its `answerFrom`
- **THEN** there is no box for it

#### Scenario: With a new clue
- **WHEN** a step waits and the player has a new clue
- **THEN** there are two boxes, one for each

### Requirement: Unfinished games on the home page
While the games are on, the home page's three game buttons (password, Connections, Snowflake) SHALL show what is unfinished: released to the player and not solved. A half-done game counts, and so does a lost password or Connections grid, which can be tried again (a grid also while its retry wait runs). A button with anything unfinished SHALL use the banner's alert style and say "3 unfinished", plus "NEW today" while one of today's is not opened. With exactly one unfinished it SHALL name the day ("1 unfinished: Sun, Dec 20") and open that game; otherwise it opens the game's list. With nothing unfinished it keeps the plain look and says "All done", or no line when none of that game has been released. Nothing of this is recorded as seen.

#### Scenario: One left
- **WHEN** a player has solved every password but Sunday's
- **THEN** the password button is red, names "Sun, Dec 20" and opens it

#### Scenario: A lost password
- **WHEN** a player's only unsolved password is lost
- **THEN** the password button is red and opens it, where "Try again" is

#### Scenario: A grid waiting to be retried
- **WHEN** a player's only unsolved grid is lost and its retry wait is running
- **THEN** the Connections button is red and opens it

#### Scenario: All solved
- **WHEN** a player has solved every released password
- **THEN** the password button says "All done"

### Requirement: Word admin
The admin SHALL have a Puzzles screen (`/puzzles`) to enter, edit and delete words by date, with each word's unlock and Rudy lies toggle, to edit the extra accepted words, to see each player's standing and to unlock. A word with guesses SHALL NOT be changed (its unlock and toggle may); deleting the puzzle removes its guesses and unlocks.

#### Scenario: Change a guessed word
- **WHEN** the admin saves another word on a date with guesses
- **THEN** the server responds 409

### Requirement: Activity tracking
The system SHALL count, per family member and Eastern date, visits (app opened), page views, games started, guesses and solves, shown to the admin on `/activity`. No page path is stored. Nothing SHALL be recorded while the admin views as a player. A Snowflake counts as a game, each accepted word as a guess (refused ones are not kept) and the word that solves it as a solve.

#### Scenario: Admin looks
- **WHEN** the admin opens Activity
- **THEN** each family member's days are listed, newest first

### Requirement: Shared family progress
Every count of presents shown to players SHALL count only gifts that are not retired and whose status is Under the tree (tw-zy3s): the progress bar, the share that starts the puzzle, the leaderboard (per person, family totals and the numbered first finds). A scan of any other gift SHALL still be recorded, and SHALL be counted once that gift is Under the tree. (The count of presents left to open is separate: see "Present opening".)

Players SHALL see one progress figure for the family: of those gifts, how many any family member has scanned (or unlocked by box ID), out of all of them, tagged or not. The puzzle SHALL start when the found share reaches the admin's percentage (default 80; 0 means at once) and SHALL stay started until the settings are saved again.

The player home page SHALL also show, in the same box as the family's bar and in a different color, a second bar, "Your progress": of the same gifts, how many the player has scanned themselves, out of the same total. It SHALL be the same count as the player's gift figure on the leaderboard; a gift unlocked by box ID for the family SHALL NOT count toward it. View As SHALL show the viewed player's. It SHALL say nothing about which gifts are missing. `GET /api/xmas/game` returns it as `progress.yours`.

#### Scenario: Your own scans
- **WHEN** one player scans a gift under the tree and another is unlocked by box ID
- **THEN** the family bar counts both, that player's bar counts one, and another player's bar counts none

#### Scenario: A gift not under the tree
- **WHEN** a player scans a Wrapped gift
- **THEN** the scan is recorded and neither the progress bar nor the leaderboard counts it

#### Scenario: Most presents found
- **WHEN** the found share reaches the percentage
- **THEN** clues that wait for the puzzle to start can unlock

### Requirement: Clues
The admin SHALL have a Clues screen (`/clues`) to create, edit and delete clues of four kinds: a clue present (by box ID), a place tag, a typed step and a time unlock. Each has the admin's private name for it, a default text and optional per-player texts, an optional not-before date and time (Eastern), an optional wait for the puzzle to start, and an optional box it says may be opened. A present or tag SHALL hold at most one clue. Ordinary presents have none. An unlocked clue with no text shows a placeholder.

A player SHALL see a clue once its time and start locks are past and they have: scanned the present (a scan before the date counts), scanned the place tag, typed the step's answer, or, for a time unlock, nothing more. Each player sees their own text. Nothing SHALL depend on whose gift a present is.

#### Scenario: Another player's scan, early on
- **WHEN** one player scans a clue present before the share date
- **THEN** the others see no clue until they scan it themselves

#### Scenario: Scanned before the date
- **WHEN** a player scans a clue present before its date
- **THEN** the scan counts toward progress (if the gift is under the tree) and the clue appears when the date comes

### Requirement: No gift details for players
This requirement is relaxed only for a present unlocked for the viewer (every present while the phase is **Present opening**, else see "Unlocked early"), and only for the routes and screens of "Present opening": they MAY then see a present's box ID, wrapping paper, size and recipient. Its public ID, what it is, notes, status and scans SHALL never be shown, players MAY also see, in Present opening, the count of presents left to open, and for any present not unlocked for them nothing is relaxed.

No game response to a player SHALL contain a gift's public ID, box ID, recipient, what it is, notes or status, or the admin's name for a clue. In a game response a wrapping paper SHALL appear only in the notice that a box may be opened ("the box in the gold star paper"), shown with an unlocked clue; a box with no paper set gets no notice.

An opened clue for everyone (see "Clues") is the one other exception: its box ID is shown with it.

#### Scenario: Box notice
- **WHEN** a player unlocks a clue that opens a box
- **THEN** the page names that box by its paper only

### Requirement: Present opening
While the phase is Present opening, a family member (and the admin) SHALL be able to look a present up by scanning its tag or by typing its box ID (case-insensitive), from their home page or the admin's gift list. The present's page SHALL show its recipient, wrapping paper, size, box ID and an "I've opened it" button, and whether it is already opened. A box is known by its paper and box ID only, so every other present the page names is named by both. A tag scan shows this page instead of recording a scan. A retired gift is not a present (404 by box ID; 410 for its tag); a tag with no gift says "Not a gift yet". The admin's scan of a present's tag SHALL show the same page with a link to the admin gift page; any other tag shows the admin page as usual.

The routes are `GET /api/xmas/presents/box/:boxId`, `GET /api/xmas/presents/tag/:publicId` and `POST /api/xmas/presents/box/:boxId/open { wholeSet? }`. Someone outside the family gets 403. For a present not unlocked for the caller (see "Unlocked early"), each SHALL answer the same 404 as for no present, saying nothing.

Before the button the page SHALL warn, without blocking:
- of the nearest earlier present in its "open after" chain that is neither opened nor retired: "You need to open box ID ABCD first, wrapped in <paper> paper."
- of the other presents of its open-together set not yet opened: "This gift should be opened at the same time as the following: <person> <box ID> <paper>". What any of them needs opened first is warned of too.

A warned-of present that is locked for the viewer is named only as "another present" (`null` in `openFirst` and `openWith`, once per list).

A present **to open** is a gift that is not retired, not opened, and Wrapped, Under the tree or unlocked by the admin, so ideas not yet bought or wrapped are never listed or counted. One opened early is not counted as remaining.

A family member's home page (and the admin's, above the gift list) SHALL list their own presents to open, those whose recipient is their name (the admin is Dad) or Everyone, each by wrapping paper, box ID and size, linking to its present page. It and each present page SHALL show "N presents remaining to open": every present to open, including those for dogs and with no recipient. Both SHALL be refreshed every few seconds by polling, which stops while the page is hidden or left. `GET /api/xmas/presents` answers `{ mine, remaining }` (View As applies); outside Present opening `mine` holds only presents unlocked early for the caller and `remaining` is null. A gift on My gifts opens as its present (`GET /api/xmas/presents/scan/:ref`, only for a gift on the caller's list).

The home page list SHALL show opening orders and open-together sets; the server decides the order and the client does not sort again:
- A present in an "open after" order (something comes before or after it, retired gifts passed over) SHALL show "Number N in order", N being its place in the whole chain, from 1, counting other people's presents and opened ones, so it does not change as presents are opened. Presents of one chain (those behind the same first gift; two may share a number) SHALL be listed next to each other as one group, lowest number first. Groups come before the presents in no order, sorted by their chain's first gift (paper, then box ID); the rest keep the paper and box ID order.
- A present with others of its open-together set not yet opened SHALL show "Open together: Bob: 2, Alice: 1": the set's unopened presents, itself included, counted by recipient ("Everyone", "No name"), most first, then by name.
- A chain or set holding a present locked for the viewer SHALL show no mark.

A present on the viewer's own list SHALL have Prev and Next on its present page, to the presents before and after it in the list's order (no Prev on the first, no Next on the last). After "I've opened it" they SHALL still lead to its old neighbours that are still to open. A present not on the list when the page was loaded has neither.

In Present opening, someone sorting presents SHALL be able to see other people's: above the home page list, a wrapping row of buttons, "Me" and one for each other recipient with presents to open (the family, Dad, dogs, "Everyone" and "No recipient"), each with its count, the one showing marked. The page opens on the viewer's own; another button shows that person's in its place, under "<name>'s presents to open (N)" ("Presents with no recipient (N)"), sorted and marked as one's own list is. A person's list holds the presents under their name only (Everyone's are under "Everyone", and also on the viewer's own), including those their own solve unlocked. Prev, Next and Home on a present page opened from a list stay with that list (`?list=<name>`). `GET /api/xmas/presents` answers these as `others [{ name, presents }]` (name null for no recipient), only in Present opening; in other phases it says nothing of anyone else's presents. Who may ask is unchanged, and View As shows what that player gets.

`GET /api/xmas/presents` gives each listed present `order { group, number }` and `together [{ name, count }]`, each only when it applies.

In Present opening a player's home page (and View As) stays about presents, with one "Games and clues" button below the list of presents to open. It opens `/games`, which has what the home page has with the games on: the Decoder when it is open, the progress bar, clues and puzzles, the leaderboard, the daily games and the calendar, and a "Back to presents" button.

The admin SHALL have an Opening screen (`/opening`, `GET /api/xmas/admin/opening`), refreshed the same way, to call turns from: the family total and, for every recipient (dogs and Everyone included, an Everyone present counted once in the total, and "No recipient" when such a gift is left), how many they have to open and their next in order. Next is, of their presents to open that are in an "open after" order, the one that can be opened now, earliest in its chain first; if all of them wait, the earliest, with the present it waits for. There is none when no present of theirs is in an order. Turns are not enforced. The screen is available in every phase. It starts with the turn now and what marks presents opened (see "Marking opened from the Opening screen"), then the turns to come, and ends with the turn order (see "Whose turn").

With a warning, "I've opened it" takes one confirm ("I've opened it anyway"). In an open-together set the confirm asks to mark the whole set opened ("We've opened all N"), or "Only this one". Opening records when and by whom (see "Opened"); a present already opened keeps its first record. While the admin views as a player nothing is recorded.

An opened present SHALL have a quiet "Mark unopened" button under "Opened", to fix a mistake, straight after opening and on any later look. It asks first ("Mark this present unopened?", with "Mark unopened" and "Cancel"); nothing changes until confirmed. `DELETE /api/xmas/presents/box/:boxId/open` then clears when and by whom, for this present only, also when its whole set was opened in one go. Whoever may mark it opened may do this (the same family and unlocked checks and 404), not only the one who opened it. A present not opened stays as it is, with no error, and while the admin views as a player nothing is recorded.

#### Scenario: Opened by mistake
- **WHEN** a family member confirms "Mark unopened" on an opened present
- **THEN** its page has the warnings and "I've opened it" again, and it is back in its owner's list and the counts

#### Scenario: Nothing outside the phase
- **WHEN** a player asks for a present by box ID or tag in Pre-launch or Games on
- **THEN** the server responds 404 with no gift details, the same as for an unknown ID

#### Scenario: Open out of order
- **WHEN** B is opened after A, A is unopened, and a player looks B up
- **THEN** the page says to open A's box first, and still opens B after one confirm

#### Scenario: Retired gift in a chain
- **WHEN** B is after A, C is after B, B is retired and A is unopened
- **THEN** C's page warns about A

#### Scenario: My presents
- **WHEN** a player has a wrapped present, one not yet purchased and one opened
- **THEN** only the wrapped one is listed and counted

#### Scenario: Next in order waits on another person
- **WHEN** Kim's only ordered present is after Sam's, which is unopened
- **THEN** the Opening screen shows it as Kim's next, waiting for Sam's box

#### Scenario: Open a set
- **WHEN** A and B are linked and a player opens A and takes the whole set
- **THEN** both are recorded as opened by that player

### Requirement: Marking opened from the Opening screen
**App**: xmas

The admin's Opening screen SHALL mark presents opened with no confirm, with the existing routes:

- **"Opened it"** under each item of the turn now ("Opened all N" for an open-together set, which is marked in one go). It marks the box IDs shown, never "whoever is next". For about a second after another turn comes up its buttons take no tap, whether a mark or the polling moved it.
- **A box ID field**, in any case, at the fourth character, on Enter or with its button. It marks that present only, any person's and in any order, in every phase; that it was to wait for another, or belongs to a set with others unopened, is said after. The field is then cleared and keeps the cursor.

A box ID no present in use has, or a present already opened, SHALL be said and change nothing. Nothing SHALL look marked until the server has answered; a failure is shown, and a typed ID stays in the field.

The last 8 marks since the page was loaded SHALL be listed, newest first, with person, box ID and paper, each with an Undo that puts back what that mark itself opened and nothing else: a present of the set opened before it stays opened. The turn comes back as with "Mark unopened" (see "Whose turn"). An undone mark stays in its place, marked "Undone"; a failed undo says so and can be tried again.

#### Scenario: Set with one already opened
- **WHEN** a set of three is on turn, one of them is opened elsewhere, and the admin marks the set and then undoes it
- **THEN** the other two are marked, then put back, and the first stays opened

#### Scenario: Tapped twice
- **WHEN** the admin taps "Opened it" twice quickly
- **THEN** only the present shown at the first tap is marked

#### Scenario: Typed box ID
- **WHEN** the admin types the fourth character of an unopened present's box ID
- **THEN** it is marked opened, listed with Undo, and the field is empty for the next

#### Scenario: No signal
- **WHEN** a mark cannot be saved
- **THEN** the screen says it was not saved, nothing is listed as marked, and a typed ID is still in the field

### Requirement: Whose turn
**App**: xmas

In Present opening the server SHALL suggest whose turn it is and which presents to open, going round everyone presents are for (the family, Dad and the dogs) in the **turn order**, so that all finish in about the same round. It is only a suggestion: nothing is enforced and nothing warns because another present was opened. It is greedy and best effort, and SHALL always offer something while a present is left to open.

A **round** is planned from what is left. The rounds left are half of the most anyone has, rounded up, or the fewest any person has (dogs aside, someone who has opened all theirs counting as none, someone who never had any left out) if that is more. Each person's number for the round is what they have left divided by the rounds left, rounded up, so never more than two. Once something has been opened in it, who is in it, their order and their numbers are fixed until it is over; a present suggested stays suggested while it is unopened and can be opened.

- The turn goes to the next person after the last, passing over anyone who has opened their number or has nothing that can be opened now. It stays with someone until their number is opened.
- Any present of theirs opened in the round counts, early or not, suggested or not, whoever marked it. "Mark unopened" on one opened in the round gives the turn back, with that present.
- A present that waits for an unopened one is not offered. An open-together set is offered whole, on the turn of any of its people, counts for each of them, may take someone over two, and is not offered while any of it waits for a present outside it.
- Of the presents someone can open, the one with the most rounds of others waiting behind it goes first; on a tie one in an opening order, then by paper and box ID.
- Everyone's presents and those with no recipient come last, or as soon as everything else waits for them.
- When orders and sets contradict each other so that nothing can be opened, the next person's is offered anyway, with what it waits for.

The turn order and the round are kept in the system settings document: saving other settings SHALL NOT change them, and a round is dropped when the phase is not Present opening. If the round is lost, a new one starts.

The admin's Opening screen SHALL show the turn now at the top and the turns to come below the marks (see "Marking opened from the Opening screen"), each box ID linking to its present, and SHALL have a "Turn order" list of everyone presents can be for, changed by dragging or with up and down buttons and saved by itself (`PUT /api/xmas/admin/opening/order { names }`). Until it is set the order is that of the recipients list; someone new comes at the end. A change in the middle of a round counts from the next one.

A player's home page SHALL have, at the top, a box with their own next presents, whoever's turn it is, each by box ID, paper and size and linking to its page, a set with its people, and anything it waits for. On their turn it stands out, headed "Open next"; before it, "Your next gift to open" ("gifts" for more than one), with whose turn it is and "You're next" when so. Everyone in a set on now sees it as their turn. Someone with none of their own left sees Everyone's once it is among the turns to come. It follows the list's polling (`turns` of `GET /api/xmas/presents`), and View As shows what that player gets.

Nothing of it SHALL be answered outside Present opening but the turn order, to the admin, and never a gift's note or description.

#### Scenario: Evened out
- **WHEN** three people have 2, 3 and 4 presents in no order
- **THEN** all are opened in two rounds: 1, 2 and 2, then 1, 1 and 2

#### Scenario: Opened early
- **WHEN** Alice, with one to open this round, opens hers before her turn
- **THEN** she is passed over when her turn comes

#### Scenario: Marked by mistake
- **WHEN** Bob's present is marked opened, the turn goes to Carol, and it is marked unopened
- **THEN** it is Bob's turn again, with that present

### Requirement: Place tags
A place tag SHALL be an xmas tag on a place clue instead of a gift. It SHALL NOT count as a blank tag or a present. The admin SHALL link one by its ID or URL on the clue, or by opening a blank tag and choosing the clue.

#### Scenario: Player scans a place tag
- **WHEN** a player opens its URL
- **THEN** the find is recorded and the page says it is a clue tag, and whether it unlocked something

A present's clue MAY also open after one story puzzle (`opensAfter`, as for a typed step; `requiresId` SHALL be refused on it with 400). Until a player has solved that puzzle, nothing sent to them SHALL show a clue: not for their own scan, the present's page, the game or clue list, NEW marks or family sharing. The scan still counts for progress and the leaderboard. Once they solve it, a present they scanned earlier SHALL give its message without a second scan, as a NEW clue. The admin's unlock and the failsafe still give it. A present's clue with no shared text but texts for some players SHALL show nothing at all to a player without one; with no text at all it reads "[Clue to come]".

Once a present is marked opened (by the admin, or by a player in present opening), its clue SHALL leave Open clues and SHALL NOT be NEW, for every player who has it, looked at or not. A player who has solved the puzzle it opens after SHALL read it on that puzzle's solved page; a player who has it with no such page (no `opensAfter`, or only the admin's unlock or the failsafe) SHALL find it under Used clues. Clearing opened SHALL put it back in Open clues, NEW for a player who had not looked at it. Clues of other kinds and the used mark are unchanged.

#### Scenario: Present opened
- **WHEN** a present with a clue is marked opened
- **THEN** the clue is in no player's Open clues or NEW marks, and is on the solved page of the puzzle it opens after

#### Scenario: Scanned before solving
- **WHEN** a player scans their present and later solves the story puzzle
- **THEN** the message is in their clues, NEW, without scanning again

#### Scenario: Someone else's present
- **WHEN** a player with no text for a present's clue scans it, solved or not
- **THEN** it is an ordinary present, with no clue

A present's clue MAY instead wait until **every family player** has solved that puzzle (`opensAfter.everyone: true`; only on a present's clue, 422 on a step). "Everyone" is the family players, never the admin. A solve the admin marks counts. Until the last one, nothing sent to a player SHALL show the clue, and a scan of its box looks like any other present. Once all have solved it, every player SHALL have it, NEW until they view it, with no scan of the box; lists label it "From box <ID>", and a scan of the box or the tag gives it. Its not-before date, start wait, per-player texts, the admin's unlock and the failsafe work as for any present's clue. `GET /api/xmas/admin/game` SHALL name who is still missing, and editing the clue without sending `opensAfter` keeps the setting. Without `everyone` nothing changes.

The page of a clue tag whose tag puzzle is that story puzzle's solution SHALL, after a right open, show the tag's line and then **Clue pending**, "This clue opens when everyone has scanned it.", "Scanned (N of M)" with the names and those still to scan, with no mention of a box or a present. It SHALL refresh every few seconds while showing (`POST /api/xmas/clue-tags/:publicId/everyone`, which records no open), and once the clue opens SHALL show it with its box ID. A clue shown there is marked seen, as is the tag's own line; View As records nothing. This relaxes "No gift details for players" for the box ID of an opened everyone clue only. A tag opened before the puzzle opens says it is too early and does not count.

#### Scenario: One player missing
- **WHEN** all but one player have opened the tag
- **THEN** each sees "Clue pending" with the names, and a scan of the box shows no hint of a clue

#### Scenario: The last one
- **WHEN** the last player opens the tag, or the admin marks them solved
- **THEN** every player has the clue with its box ID, open pages show it within seconds, and those who have not viewed it get the new-clue box

### Requirement: Clue tags
A clue tag is a second kind of tag, for things that are not presents, with the URL `https://xmas.branam.us/c/<id>`; `/g/` is for gift tags. Its ID is chosen by the admin (see "Chosen tag IDs") or app-made, with the length and letters of a generated gift tag ID, differing in at least 2 positions from every gift tag ID, box ID and other clue tag ID, so no ID is ever both. `/g/<clue tag id>` and `/c/<gift tag id>` SHALL answer as an unknown ID. The Write tags page SHALL also write clue tags (next unwritten ID, Copy, Written), apart from gift tags, and a clue tag is never offered for a present. The admin MAY type or paste only an ID the app made. Place clues already on a `/g/` tag keep working; the admin screens no longer put a new one on a gift tag (the API still can).

#### Scenario: Wrong prefix
- **WHEN** a clue tag's ID is opened under `/g/`, or a gift tag's under `/c/`
- **THEN** the answer is the one for an unknown ID

### Requirement: Tag puzzles
The admin (session or API token) SHALL create, change and delete tag puzzles: a name (admin only), a launch time (Eastern, required), an optional too-early message (default "You haven't unlocked this yet. Try again later."), and its tags, each a clue tag ID on no other puzzle with a private label (never sent to a player), optional text for players saying where its clue came from, right or wrong, a message and a used mark. A tag removed from a puzzle, or whose puzzle is deleted, stays a clue tag and loses its log. An admin who opens a blank clue tag's URL picks a puzzle for it; one in use goes to its puzzle. When the URL was opened by a scan (not an in-app link), the puzzle's form SHALL say at the top which tag it was ("You scanned:" its label, or "(no label)", its player-facing name in brackets for an ordered puzzle, and its ID) and SHALL highlight that tag; an ordinary visit says nothing, and players see nothing of it.

A signed-out visitor to `/c/<id>` is asked to log in and returns to the same page, in words that do not call it a gift. Before the launch time, when the games are off, and for a clue tag in no puzzle, the page SHALL show only the too-early message, and nothing is recorded for the player (no find, clue or progress). From the launch time, whether or not the hunt has started, a right tag SHALL show its message at once, spoken by ELF (the good AI's name), and the clue is the player's: in their clue list with the same text, shown as from the admin's text for players, or "From a hidden clue". A wrong tag SHALL show its message at once, spoken by Rudy, any number of times, and is never a find: not in the clue list, banner, calendar, counts, TV board or sharing. No response to a player SHALL say which other tags exist or which is right. A right one is shared from the share date as other clues are. The TV board counts it but never names who found it. View As shows what that player would get and records nothing; the admin's own opens record nothing. The admin sees per tag who opened it and when (right, wrong and too early). Player wording never says "tag" or "scan". One function decides whether a puzzle is open for a player.

A tag puzzle MAY "open after" one password, Connections grid, Snowflake, hunt clue, other tag puzzle or story puzzle (the player's own solve of it, never shared); a loop SHALL be refused. It is then open for a player only when the launch time has passed and that player has solved it: by their own solve (of a tag puzzle, a right tag opened), or given to them by the admin, or shared with the family from the share date. Until then every tag in it, right or wrong, SHALL answer exactly as before the launch time, nothing SHALL say what it waits for, and the open is not kept as a find. It may be set, changed or cleared at any time; a clue a player already has stays in their list, and sharing a right one is not held back by it. Deleting the required puzzle removes the requirement and warns the admin. The admin sees what each puzzle waits for and, per player, whether it is open.

#### Scenario: Waiting for another puzzle
- **WHEN** a player who has not solved the required puzzle opens a right tag, after the launch time
- **THEN** they see the too-early message, and have to open it again after solving

#### Scenario: One player's solve
- **WHEN** one player solves the required puzzle before the share date
- **THEN** it opens for that player only

#### Scenario: Too early
- **WHEN** a player opens a tag before the launch time
- **THEN** they see the too-early message, and have to open it again later

#### Scenario: Wrong
- **WHEN** a player opens a wrong tag, after the share date too
- **THEN** they see its message and nothing appears in any list, count or board

#### Scenario: Right
- **WHEN** one player opens a right tag before the share date
- **THEN** only that player has the clue

### Requirement: Tag puzzles to put in order
**App**: xmas

A tag puzzle MAY be set `ordered` (left out on a change, it stays): players open every one of its tags, then put them in order. It SHALL have two or more tags, each with a short name players see (unique in the puzzle, apart from the admin's label), listed in the right order, and exactly one marked right, whose message, "came from" text and used mark are what solving gives. Launch time, too-early message and "opens after" are as for any tag puzzle.

Opening one of its tags, once the puzzle is open for the player, SHALL count it once, in any order, for that player alone, and say its name and how many of how many they have found. Before the launch time it answers as other tags and is not counted. Once a player has found one, "Clues and puzzles" SHALL lead to `/order/<id>`, which shows the names found; with all found, they drag them into order (or move them with up and down buttons, without the page scrolling under a drag) and send it. The order first shown is the same on each visit and is never the right one. Nothing can be sent before all are found. The admin and View As can send nothing.

A wrong order SHALL get a line from Rudy, never which are in the right place, and the wait that typed answers have (see "Waits after wrong answers"). The right order solves it once for that player: ELF's message, a clue in their list (shared as any right tag's), and it solves a story puzzle whose solution is this tag puzzle, or satisfies an "opens after" on it. No response to a player SHALL carry the right order, or that message, before they have solved it. The development reset's `clues` clears a player's finds, tries and solve.

While a player has found at least one and not solved it, and the games are on, each page that carries the "New since last visit" banner SHALL show one for that puzzle, linking to `/order/<id>`: "Put them in order" with all found, "Keep finding them" before, with "You have found N of M." It SHALL NOT show on `/hunt` (which has the same as a card), on an `/order/` or clue tag page, or over a daily game. View As shows the viewed player's.

#### Scenario: Banner to the order page
- **WHEN** a player has opened two of five tags and goes to their home page
- **THEN** a banner says "Keep finding them", "You have found 2 of 5." and leads to `/order/<id>`, and it is gone once they have solved it

#### Scenario: Scan then order
- **WHEN** a player has opened all five tags and sends them in the right order
- **THEN** they see ELF's message, have it as a clue, and other players' progress is unchanged

#### Scenario: Wrong order
- **WHEN** a player sends a wrong order
- **THEN** Rudy taunts them and they must wait, and nothing says which were right

### Requirement: Waits after wrong answers
**App**: xmas

Every wrong answer to a typed step, a tag puzzle to put in order or the finale's puzzle step SHALL start a wait: 15 seconds after the first, 30 seconds after the second and each later one, never longer. The count SHALL start over 2 minutes after that player's last answer taken there (from the answer, not the end of the wait; a refused one does not move it). The same wrong answer or order sent again counts like any other; an answer with nothing to compare does not count. A player in Easier mode SHALL wait 5 seconds after every wrong answer, never longer. The server SHALL work the wait out from the stored attempts and the site's clock, and refuse an answer sent during it without judging or storing it. The pages SHALL show "RUDY: Cool your circuits. Try again in 0:15", counting down, keep what was typed or arranged, and open the send button by themselves at zero. All the waits SHALL come from one function, with the normal, Easier and finale times set as named constants in one place (the finale's can be changed alone). The Connections retry time after a lost grid is not one of these waits.

#### Scenario: Repeating a wrong answer
- **WHEN** a player sends a wrong answer, waits it out and sends the same one again
- **THEN** they wait 30 seconds

#### Scenario: Idle
- **WHEN** a player's next wrong answer comes 2 minutes or more after their last one
- **THEN** they wait 15 seconds

#### Scenario: Easier mode
- **WHEN** a player in Easier mode sends a third wrong answer in a row
- **THEN** they wait 5 seconds

### Requirement: Typed steps
A typed step SHALL have a question and one or more right answers (`answers` on the admin API, the single `answer` meaning a list of one; on the Clues screen one per line), and MAY require another clue to be unlocked by that player first. Answers SHALL be compared ignoring case, spaces and punctuation, keeping `#`, so note letters can be typed for the piano step. Any of the right answers solves the step, with the same result. Every attempt SHALL be recorded and counted per player on the Clues screen. Only the first listed answer is sent to players, and only to a player who solved the step, in their clue list, whichever answer they typed; the others are never sent to a player.

Every typed answer SHALL be listed for the admin at `GET /api/xmas/admin/game/answers` (screen `/answers`, linked as "Answers" from each step's card on Clues): newest first, with time, player, step and the answer as typed, marked right or wrong by the step's answers as they stand, and filterable by step (`clueId`) and player (`userId`). Each player SHALL see their own earlier answers to a step, as typed, under its question box while it is open (`tried` on the step in `GET /api/xmas/game`) and after the solve (`tried` on its `received` entry). A player SHALL never be sent another player's answers, and a non-admin SHALL get 403 from the log.

#### Scenario: Answers log and own answers
- **WHEN** Kim types "zion" and Sam types "Trinity" then "neo" on a step whose answer is "Neo"
- **THEN** the admin log lists neo (right), Trinity (wrong), zion (wrong), newest first, Kim sees only "zion", and Sam sees "Trinity, neo" before and after the solve

#### Scenario: Several right answers
- **WHEN** a step lists "matrix" then "the matrix" and a player types "The Matrix"
- **THEN** the step is solved and their clue list shows "matrix"

A typed step MAY also "open after" one story puzzle or one daily game (`opensAfter: { type, id }`, type `mystery`, `word`, `connections` or `snowflake`; a present's clue takes a story puzzle only, and a daily game on one is refused). It is then closed to each player until that player has solved it; solves from before the requirement was set count. A story puzzle counts however it was solved (a first present, a tag, a typed step, or the admin's mark), and another player's solve never opens the step, nor does sharing from the share date. A daily game counts as it does for a tag puzzle: the player's own solve, a clue the admin gave them, or, from the share date, another family player's shared solve. While closed, the player is sent nothing of the step and an answer is refused as for an unknown one; nothing sent to a player says what it waits for or that a puzzle they have not solved exists. Once open it is NEW until seen, and a step with no not-before time waits for no date. The admin's unlock of the step, and a player's own earlier answer, still give it to them. A loop SHALL be refused, also through a story puzzle's solution, whether it would be made by saving the step, a tag puzzle or the story puzzle. A deleted required puzzle or game SHALL leave the step closed and warn the admin until the requirement is set or cleared. The Clues screen shows what each step waits for and, per player, whether it is open.

A typed step MAY also have a time from which it takes answers (`answerFrom`, Eastern, apart from the not-before time that decides when it is shown), set on the Clues screen or the admin API; left out of a PUT it is kept, and `null` clears it. Before that time a player for whom the step is open SHALL see its question with no answer box, and in its place when they can answer ("You can answer this from Sunday, Dec 20, 6 AM."). An answer sent before then SHALL be refused without being judged or stored. From that time, by the site's clock, the box SHALL appear at the latest on the next load. The admin's unlock still gives the step.

Wrong answers to a typed step SHALL make that player wait before the next answer to it (see "Waits after wrong answers"). The wait is per player and per step. An answer sent during it SHALL be refused with the time the wait ends, without being judged or stored, even if right. During it the box and its button SHALL be disabled, keeping what was typed. The admin marking the step solved works during a wait, and the play-history reset clears it.

#### Scenario: Waiting after wrong answers
- **WHEN** a player sends a wrong answer to a step
- **THEN** for 15 seconds their answers to that step are refused, and other players and other steps are unaffected

#### Scenario: Shown but not yet answerable
- **WHEN** a player sends the right answer before the step's time
- **THEN** it is refused, nothing says it was right and no attempt is counted

#### Scenario: Wrong answer
- **WHEN** a player types a wrong answer
- **THEN** they are told so and may try again

#### Scenario: Opened by a story puzzle
- **WHEN** a player solves the story puzzle a step waits for
- **THEN** the question is on their `/hunt`, marked NEW, and on nobody else's

### Requirement: Sharing near the end
From the admin's share date (default 2026-12-23, 6 AM Eastern), anything one family member has solved (present scan, place tag, right clue tag, step, password, Connections grid, Snowflake) SHALL unlock for the whole family after the admin's delay (default 7 minutes). A solve made earlier is shared the delay after that date begins. Locks by date, time and puzzle start still apply.

#### Scenario: A solve on the 24th
- **WHEN** one player solves something and the delay passes
- **THEN** every family member sees their own text for it

### Requirement: Admin unlock and box-ID failsafe
The admin SHALL be able to unlock any clue for one family member or the family, overriding every lock; it is not taken back. For a failed tag the admin SHALL enter the present's box ID: the present counts as found and its clue, if any, is unlocked for all current family members.

#### Scenario: Tag will not scan
- **WHEN** the admin enters the box ID on the Clues screen
- **THEN** progress counts the present (if under the tree) and everybody has its clue

### Requirement: Clue list
While the games are on, `/hunt` SHALL be titled "Clues and puzzles" and SHALL show, first, the story puzzles open to the player and unsolved (see "Story puzzles"), then each section with its heading and one line under it: **Needs your answer (N)**, "Work this out from your clues, then type the answer." (hunt steps waiting for an answer, each with its answer box, shown only when there are some); **Open clues (N)**, "Each one helps solve a puzzle. We won't say which one." (every clue the player has received that is not used, newest first, or plain words saying there are none); and **Solved puzzles (N)**, "Clues you've used are kept here." (the player's solved story puzzles, each opening `/solved/<id>`, or plain words saying there are none). Below them **Used clues** (every used one, newest first) SHALL be shown only when there are some. The page SHALL NOT show the family progress bar. A clue is a solved password, a solved Connections grid, a solved Snowflake that has an unlock text (answer: its bonus words, none for a puzzle without them; a Snowflake has no used mark), or an unlocked hunt clue (gift scan, hidden place tag, time unlock, solved step), or a right clue tag, and also a password's, grid's or Snowflake's unlock given or shared to the player without solving. `GET /api/xmas/game` returns the list as `received`.

Each clue SHALL show where it came from: "From the password, Dec 13"; "From Connections, Dec 19", with its number when the day has several; "From Snowflake, Dec 19"; "From gift 3" as numbered on My gifts, or "From a gift" for one the player has not registered; "From ELF, Dec 15" (the good AI's name) for a time unlock; "From an answer you typed" for a step the player answered, else "From a puzzle step"; "From a hidden clue" for a place tag; and for a clue tag the text the admin wrote for players, or "From a hidden clue" when it is blank. It SHALL also show when it was received, the answer where there is one, the clue text, any box it says may be opened, and a link to the puzzle, gift or calendar day it came from, where it has one. A used clue SHALL show all of that in full, set apart only by its section and a "Used" label. The puzzle pages SHALL NOT change for a used clue.

The answer SHALL be shown only for what the player solved: a password's word, a grid's groups with their words, or a step's question and answer. A clue given by the admin, or shared (see "Sharing near the end"), SHALL show only its unlock text; if a puzzle has no unlock text there is then nothing to list. A solved puzzle with no unlock text SHALL be listed with its answer alone.

#### Scenario: Review what has been received
- **WHEN** a player who solved yesterday's password and scanned a clue present opens `/hunt`
- **THEN** both are listed under Open clues, newest first, the password with its answer and unlock text

#### Scenario: Given without solving
- **WHEN** the admin gives a player a password's clue
- **THEN** the list shows the unlock text and not the word

### Requirement: Story puzzles
**App**: xmas

A story puzzle is something the family has to figure out that moves the story forward. It is not a daily game (password, Connections, Snowflake) nor a tag puzzle; code and API call it a "mystery" to keep them apart. It SHALL have a name players see once they have solved it, an admin-only note, clues (any password, Connections or Snowflake clue, hunt clue or right clue tag) and one solution: registering a first present, a right tag in a chosen tag puzzle, a solved hunt step, or only the admin's mark. The admin SHALL manage them on `/story-puzzles` and by `/api/xmas/admin/mysteries` (session or API token), see who solved each and when, mark a player or the family as solved, and undo a mark (never a solve the player made).

A solve SHALL be stored once per player and puzzle, with its time and how it happened; only family members have solves, so the admin's scans make none. Solves that happened before the puzzle existed, or before its solution was chosen, SHALL be filled in with their real times. Changing the solution drops the solves the old one made, not the admin's marks. The migration SHALL make Puzzle 1, "How to register gifts", solved by a first present scan, with a solve for every family member who has one.

A player SHALL see only the puzzles they have solved: listed on `/hunt` (`/solved` sends the player there), each with a page `/solved/<id>`, linking back to "Clues and puzzles", saying "Congratulations!" and that they solved it, then each present the solve unlocked for them (see "Unlocked early"; "You get to open a present!" while one is unopened, and "Opened" once it is, with nothing about a present when there is none), when, its reward (the right tag's line or the step's clue, when the player has it) and its clues in full. A clue SHALL leave Open clues only when the player has solved every puzzle it belongs to; a clue of two puzzles is then on both pages. A clue received after that goes straight to the page and is never NEW. Open clues SHALL NOT say which puzzle a clue is for. Of a puzzle the player has not solved, a player response SHALL contain only what "Opening" below allows: its number and who has solved it, and only while it is open to them; never its name, note, clues or their count, solution or link, and nothing at all, not even a count, of one that is not open. Its page answers 404 like an unknown one, open or not.

**Opening.** The admin SHALL set, per puzzle, when it shows as unlocked: always; a date and time (Eastern); an earlier story puzzle (lower in the list) the player must have solved; or both of the last two. With none set it never shows. A later or unknown required puzzle is refused, so there can be no loop. A deleted required puzzle keeps it closed, with a warning to the admin. The admin sets it on `/story-puzzles` or as `opening: { always, at, after }` on `POST`/`PUT /api/xmas/admin/mysteries` (left out on PUT, kept). Nothing else SHALL open a puzzle: not its solution, a tag puzzle's or question's locks, or a daily game. It is display only and changes nothing about when a tag, question or clue works. The migration set only Puzzle 1 to always.

`/hunt` SHALL show above "Needs your answer", for each puzzle open to the player and not solved, a box "Puzzle N unlocked" (N is its place in the admin's list, by id) with "Solved by ..." naming the other family members with a solve, earliest first, without times, or "Nobody has solved it yet." When there is none it SHALL say "No puzzle to solve right now. Watch for the next one.", left out while a question the player can answer now is showing. A solved puzzle, in the list and on its page, SHALL say "Also solved by ..." when others have. The preview's fake time applies, and View As shows the viewed player's. One player's solve SHALL move nothing for another. View As records nothing. The family-wide used mark applies only to clues of no puzzle. A play history reset SHALL clear the solves made by the history it removes (`scans`, `clues`, and for `unlocks` the admin's marks) and keep the puzzles.

A right order or a right typed answer that solves a story puzzle SHALL take the player straight to its page.

#### Scenario: Solving shows the present
- **WHEN** a player who never registered their box solves the puzzle its clue opens after
- **THEN** its page shows the box ID, paper, size and "I've opened it", and another player's page does not

#### Scenario: First present
- **WHEN** a player registers their first present
- **THEN** Puzzle 1 is in their solved puzzles with that time, and its clues are on its page

#### Scenario: Another player
- **WHEN** one player solves a puzzle
- **THEN** another's clues and pages do not change

#### Scenario: Ready to solve
- **WHEN** a puzzle's time has passed and the player has solved the puzzle it opens after, but not it
- **THEN** `/hunt` shows "Puzzle N unlocked" and who else has solved it, and nothing else about it

#### Scenario: Not open
- **WHEN** either condition is not met
- **THEN** no player response mentions it

#### Scenario: Made afterwards
- **WHEN** the admin creates a puzzle solved by a tag some players have already opened
- **THEN** each has a solve at the time they opened it

### Requirement: Used clues
The admin SHALL be able to mark any hunt clue, password or Connections grid used, and not used again, on its card on `/clues`, `/puzzles` or `/groups` (`PUT /api/xmas/admin/game/clues/:id/used`, `/words/:date/used`, `/connections/:id/used`, each `{ used }`). The mark SHALL be family-wide: it moves the clue to Used clues for every player who has it. It SHALL NOT change what anyone has unlocked or may play. A used clue SHALL never be NEW: no mark on `/hunt` or the password and Connections lists, and no banner or home badge. Editing or resetting play history SHALL keep the mark.

#### Scenario: Retire a clue
- **WHEN** the admin marks a password used
- **THEN** every player who has its clue sees it under Used clues, and none sees it as new

#### Scenario: Undo
- **WHEN** the admin marks it not used
- **THEN** it returns to Open clues, new again for a player who had not looked at it

### Requirement: Hunt page and leaderboard
The player home page SHALL show two boxes: the gift progress bar, and "Clues and puzzles", linking to `/hunt`, with a line such as "3 open clues, 1 needs an answer, 2 solved" (open clues are those received and not used; the answer and solved parts are left out at zero) and a NEW badge while any clue is new. It SHALL link to `/leaderboard` separately. `/leaderboard` SHALL show the overall completion table and the gift leaderboard: gifts registered and registered first per family member, the family totals, and who first found each present, numbered in the family's order of discovery. Newly unlocked hunt clues SHALL be announced by the clue box ("New since last visit") until the player visits `/hunt`. It SHALL count new clues only; open steps are announced as in "Banners for what waits for an answer". Visiting `/hunt` SHALL also count the listed password and grid clues as seen.

#### Scenario: A time unlock passes
- **WHEN** the player next loads a page after the time
- **THEN** the banner announces it

#### Scenario: A step appears
- **WHEN** a step opens to a player and nothing new is unlocked
- **THEN** a banner says a question needs an answer, not that there is a new clue

### Requirement: Puzzle leaderboards and overall completion
While the games are on, `/words` SHALL show a Daily Word leaderboard `/connections` a Connections leaderboard, `/snowflake` a Snowflake leaderboard, and `/leaderboard` an overall completion table, each with every family member (`GET /api/xmas/boards`; 403 outside the games for players and View As, and for anyone outside the family). Only puzzles released to the whole family by now count: words dated today or earlier, grids whose release date has come and, if so marked, once the puzzle has started, and Snowflakes dated today or earlier. A puzzle the admin opened early for someone counts from its release.

The Snowflake board SHALL give solved, first solves and words found (all kinds, counts only). Each other board SHALL give per player: solved out of released; first solves (released puzzles they solved before anyone else in the family); and fewest mistakes (released puzzles they solved with no more mistakes than any other family solver). Ties all count. A word's mistakes are its wrong guesses; a grid's are the wrong guesses of every try up to the solve. A failed or unsolved puzzle counts for nothing. A word solved after a failed try counts as solved, with the failed tries' guesses as mistakes, but earns neither first solve nor fewest mistakes: those go to the best solvers without a failed try, if any.

Overall completion SHALL give per player the percent of released words, grids and Snowflakes together that they have solved, and the percent of the gifts under the tree (as counted by "Shared family progress") that they have registered themselves, both rounded down, 0 when there is nothing to count. No response SHALL contain a word, group or gift detail.

#### Scenario: Progress
- **WHEN** two words and one grid are released and a player has solved one word
- **THEN** the word board shows them 1 of 2 and their overall games figure is 33%

#### Scenario: Fewest mistakes
- **WHEN** one player solves a word on the second guess and another solves it later on the first
- **THEN** the first has the first solve and the other the fewest mistakes

#### Scenario: Not yet released
- **WHEN** a player has solved a puzzle the admin opened early
- **THEN** no board counts it until its release

### Requirement: Advent calendar
While the games are on, a player's home page SHALL show, above My gifts, a calendar of the days to Christmas (2026-12-25): weeks of Sunday to Saturday under a "N days until Christmas" heading, from the first day to the 25th, blank outside them. The admin SHALL set the first day on the System screen (`PUT /api/xmas/admin/calendar { start }`, from 2026-11-01 to 2026-12-25; default 2026-12-13); saving the other System settings SHALL NOT change it. In Present opening it is on the `/games` page instead (see "Present opening"). In Pre-launch there is no calendar and the server SHALL refuse (403) its routes; View As shows the viewed player's calendar.

A day turns over at 6 AM Eastern, as the Daily Word does. A day's content is what was released to the player on that date: the Daily Word of that date, Connections puzzles with that release date (one waiting for found presents only once it is out, or was opened for them), the Snowflake of that date (done when solved, in progress once a word is found or the hint asked for), and time unlocks whose not-before date it is, once unlocked. Clues from presents, place tags and typed steps have no date and stay on the hunt page. A word or grid is done only when solved, and in progress once guessed at: one that was lost stays in progress, whatever its retries or wait, so a day already ticked can lose its tick; a time unlock is done once the player has seen it on the hunt page.

A day is shown as: locked (in the future), nothing (past or today with no content), not started, started, or complete (everything on it done). Today is highlighted. Past days and today with content open a day page (`/day/<YYYY-MM-DD>`) listing each item with Not started, In progress or Done and a link to the game, or to the hunt page for a clue.

No calendar response SHALL contain a word, group, answer, clue text or the admin's name for a clue, or anything about a future day beyond its date and that it is locked, even for a puzzle opened early for the player. A future day, and a day off the calendar, SHALL answer 404 alike.

#### Scenario: A finished day
- **WHEN** a player has solved every game and read every time unlock released on a date
- **THEN** that day shows as complete

#### Scenario: A lost game
- **WHEN** a player has run out of tries on a date's password or Connections grid
- **THEN** it is in progress and the day is not complete, until they solve it on a retry

#### Scenario: A future day
- **WHEN** a player asks for tomorrow's day
- **THEN** the server responds 404

### Requirement: Decoder
The Decoder (`/decoder`) SHALL open the phone's camera, recognize one of six printed cards, and draw that card's letter over it, placed on the card. It SHALL open to a player once they have themself solved every daily game of 2026-12-21 (Word Guess, Connections, Snowflake; another player's solve, a shared or a given unlock do not count), and always to the admin; View As shows what that player has. Before that a player SHALL see nothing of it: no link, and `/decoder` goes home. While it is open: the solved page of any 2026-12-21 daily game SHALL say "ELF: You repaired my Decoder!" with a button "Open the Decoder", at once on the solve that opens it, without a reload; Home SHALL have an "ELF's Decoder" button near the top; and the Clues and puzzles page SHALL link to it. No player text SHALL mention cards: the Decoder speaks of a "scrambled clue", says neither how many there are nor that a letter appears, and before the camera starts says "ELF: You repaired my Decoder! Now we can use it to unscramble Rudy's codes. Find a scrambled clue and point your camera at it, and I'll see what I can make out."

It SHALL close to a player once they have solved every story puzzle that uses the 2026-12-21 games' clues (all of those clues have moved to solved puzzles for them): no box, button or link, `/decoder` goes home and letters are refused. It stays open to players who have not, and to the admin. Clues linked to no story puzzle do not close it. No puzzle ID is fixed in the code.

The letters SHALL live on the server only: no client code, static file or source map holds them. A letter is sent only to someone the Decoder is open to, one card to a response, when that card is first seen. The page SHALL show only the letter of the card in view. A refused or missing camera SHALL be explained in plain words. The camera SHALL stop when the page is left or hidden, and the page SHALL NOT reload itself while on it (the new version bar shows instead). The recognition code and files are served as they are, outside the app's bundle, and fetched only by this page.

#### Scenario: Two of three
- **WHEN** a player has solved two of the day's three games
- **THEN** the Decoder is closed to them and every request for a letter is refused

#### Scenario: All three
- **WHEN** the player solves the third
- **THEN** the Clues and puzzles page links to the Decoder, and a card held up shows its letter

#### Scenario: The camera is refused
- **WHEN** the player does not allow the camera
- **THEN** the page says how to allow it

#### Scenario: The third game is solved
- **WHEN** a player solves the last of the 2026-12-21 games, whichever kind it is
- **THEN** that game's page shows "ELF: You repaired my Decoder!" and "Open the Decoder", with no reload

#### Scenario: The puzzle that uses it is solved
- **WHEN** a player solves the story puzzle the day's clues are linked to
- **THEN** the Decoder is closed to that player and still open to one who has not solved it

### Requirement: Development-only reset of play history
`POST /api/xmas/admin/dev/reset` `{ who, what, item? }` SHALL clear play history so puzzles can be replayed, with the same access as the other `/api/xmas/admin/*` routes. It SHALL answer 404 unless the server's `NODE_ENV` is exactly `development` (unset included). `who` is a family member's or the admin's user ID, or `"family"` for everyone's history. `what` is `"all"` or any of `scans`, `words` (guesses, seen, Easier mode hints opened), `connections` (guesses with retries, seen, Easier mode hints opened), `snowflakes` (words found, hints asked, Easier mode hints opened, seen marks), `clues` (finds from scans and answers, attempts, seen), `unlocks` (word and grid grants, admin clue finds, and for `"family"` only the box-ID failsafes), `visits` and `opened` (the gifts' "opened" time and user, for gifts that user opened). `item` MAY limit it to one gift by box ID (scans, clues, unlocks, opened), word by date (words, unlocks), grid by ID (connections, unlocks) or clue by ID (clues, unlocks). A password or grid limit clears only that one's opened hints; the hint texts stay. It SHALL answer the rows removed per kind, in one transaction. An unknown player or item, a kind the item has nothing of, or a malformed body SHALL be refused with nothing removed. Removing scans or failsafes SHALL also un-start the puzzle, which starts again by itself if enough presents are still found. It SHALL never change content (beyond clearing "opened"): gifts, tags, words, grids, clues and their texts, settings or the game phase.

#### Scenario: Replay after a reset
- **WHEN** in development the admin resets `"all"` for one player, who then scans a gift again
- **THEN** it is recorded as their first scan, and other players' history and all content are unchanged

#### Scenario: Not in development
- **WHEN** the admin calls the reset while `NODE_ENV` is unset or `production`
- **THEN** the server responds 404 and nothing is removed

### Requirement: Development-only mark solved
**App**: xmas
`POST /api/xmas/admin/dev/solve` `{ who, item }` SHALL mark one thing solved for a family member, so test players can be set up without playing, with the same access as the other `/api/xmas/admin/*` routes. It SHALL answer 404 unless the server's `NODE_ENV` is exactly `development`. `item` is one of a password by date (`{ word }`), a Connections grid by ID (`{ grid }`), a Snowflake by date (`{ snowflake }`), a tag puzzle by ID (`{ tag }`, as if the player opened its right tag) or a typed step by clue ID (`{ step }`, as if they answered it). It SHALL store what the player's own solve stores, so the clue, the answer, "opens after", the calendar, leaderboards, lists and story puzzles follow as for a solve, and the reset undoes it. It SHALL work whatever the player has done, a failed password or grid starting a new try without waiting. Something already solved SHALL change nothing. It SHALL answer `{ changed }`. An unknown player (the admin included) or item SHALL be 404; a malformed body, a tag puzzle with no right tag or a Snowflake whose words cannot reach its goal 422; all with nothing recorded.

A password, grid or Snowflake that is not yet released MAY be marked. In development, a solve of one that no player was given early SHALL show nothing to any player, nor be shared with the family, until it is released.

#### Scenario: Opens the next puzzle
- **WHEN** in development the admin marks the grid a tag puzzle opens after
- **THEN** the player's opening of its right tag counts

#### Scenario: A future game
- **WHEN** in development the admin marks tomorrow's password
- **THEN** the player sees nothing of it until tomorrow, and then sees it solved

### Requirement: Development-only fake today
While the server's `NODE_ENV` is exactly `development`, the admin SHALL be able to set a fake "today" for the whole xmas site, with an optional Eastern time of day, on the System screen or with `PUT /api/xmas/admin/dev/today { date: "YYYY-MM-DD", time?: "HH:mm" }`, and to return to the real date ("Use real date", `DELETE`, or `{ date: null }`), which clears both; `GET` answers `{ date, time }` as set, null when unset. A date that does not exist, a bad time, or a time without a date SHALL be refused (422). A time names the instant within that xmas day (6 AM to 5:59 AM, so before 6 AM is the next calendar morning) and the fake clock SHALL run on from it, across 6 AM into the next day. With no time, the clock is the real Eastern time of day within the fake date. Every date the server decides by SHALL come from this clock: the broken-system stage, Daily Word, Connections and Snowflake release, tag puzzle and clue opening times, the share date and delay, and the advent calendar (today, days left, locked days).

While a fake date is set, what players do SHALL be stamped from the same clock: present scans, password guesses and retries, Connections guesses and retries, Snowflake finds, clue-tag opens, clue finds, attempts and unlocks, presents opened, visits and story-puzzle solves, including those made by `/admin/dev/solve`. The once-a-day rule for stored scans and the Connections retry wait (on the server and in the page's countdown) SHALL use it too. Sessions, the "Scan tag now" countdown, the finale's timers, the Terminal pass and admin edit times SHALL stay on the real clock. Moving the fake clock back leaves later stamps in place; the development reset clears them. While a fake date is set, every signed-in xmas screen (admin, player and View As) SHALL show a banner naming it, and the time when one is set.

Outside development these routes SHALL answer 404, the System screen SHALL show no control, there SHALL be no banner, and a stored fake date SHALL be ignored.

#### Scenario: Preview a later day
- **WHEN** in development the admin sets a later date
- **THEN** players see what is released by that date and time of day, under a banner naming it

#### Scenario: The minute before a day opens
- **WHEN** in development the admin sets date 2026-12-19 and time 05:59
- **THEN** what is released on 12/20 is not there yet, and a minute later it is

#### Scenario: Stamps follow the fake clock
- **WHEN** a player solves a game on fake date 2026-12-23 with a share delay of 7 minutes
- **THEN** others receive the clue 7 fake minutes later, not at once

#### Scenario: Stored date outside development
- **WHEN** a fake date or time is stored and `NODE_ENV` is unset or `production`
- **THEN** every response is as for the real date, every stamp is the real time, and the fake-date routes answer 404

### Requirement: An open page keeps itself current
**App**: xmas

An open page SHALL learn of a new release and of a new game day (6 AM Eastern,
by the server's clock) when it is opened, when it becomes visible again and when
the player moves to another page. A player's or admin page SHALL make no timed
check; the Terminal, where nobody changes pages, SHALL also check every 5 minutes
while it is showing. A new release is a known sha
from `/api/version` that differs from the one the page was built from; a release
whose commit is older than the page's (a deploy part way through) is not new. A
new day is a date from `GET /api/xmas/day` (no sign-in needed) other than the
first one the page was told.

It SHALL then reload itself only when it has just become visible or the player
has moved to another page, and nothing would be interrupted: not while something
is typed or a box is being typed in, a finger or button is held down, a game
(Daily Word, Connections, Snowflake, ordering, finale play) or what a scan opened
is on the screen, or the takeover scene plays. Otherwise it SHALL show a small
"New version, tap to refresh" bar, which reloads when tapped.

The Terminal SHALL reload by itself with no tap, at any time but during a finale
game or the takeover scene, and stays connected; it acts on a new day a check
after first learning of it, so that the takeover scene can play first. The admin SHALL only ever get
the bar.

A page SHALL reload itself at most once for a release or a day, also when the
reload brings the old page back from a cache; it then shows the bar. An `unknown`
sha, a failed request or a restarting server SHALL never cause a reload, nor
SHALL a browser that cannot remember that it reloaded.

In production Caddy SHALL send `Cache-Control: no-cache` for everything on the
site but the hashed files in `assets/`; the page's own reload does not depend
on it.

#### Scenario: A release while a phone is away
- **WHEN** a release is deployed and a player returns to an open page with nothing typed and no game or scan on it
- **THEN** the page reloads

#### Scenario: A page left open
- **WHEN** a release is deployed and a player's page stays on the screen, untouched
- **THEN** nothing changes until the player moves to another page or returns to it

#### Scenario: A release during a game
- **WHEN** a player with letters typed in the Daily Word returns to the page after a release
- **THEN** the letters stay and the bar shows

#### Scenario: An old page from the cache
- **WHEN** the reload brings back the old page
- **THEN** it does not reload again and shows the bar

### Requirement: Opening together
**App**: xmas

In Present opening, the page of an unopened present whose open-together set has unopened presents for two or more people who can press Ready (the family and Dad) SHALL have a "Begin opening together" button above "I've opened it", for anyone in the family. When another present should be opened first, Begin takes one confirm. Every other set, and "I've opened it" itself, work as in "Present opening". Whoever begins goes to the event's page, `/together`. A set already begun is joined; beginning another while one is on is refused, saying who is opening together.

**Find.** While the event is on, everyone with a present in the set, whoever began it and the admin SHALL have a banner on every page within a few seconds, "Gift opening together: tap here", which opens `/together`. That page lists their own gifts first and largest, then everyone else's by person (box ID, wrapping paper, size), who is ready, and a big "I'm ready" button. The banner goes at OPEN or when the event ends. A gift marked opened by hand meanwhile leaves the lists; with none left the event ends.

**Ready.** Dogs, Everyone and gifts with no recipient have nobody to press Ready: they are listed and not waited for. Anyone in the event can press "Start anyway", with one confirm. When nobody is missing, or on Start anyway, the server starts the countdown: a second of "get ready", so that every screen has asked, then 5, 4, 3, 2, 1, one a second, then OPEN! The server sends the time left, not a time of day. The phones say to look at the TV, with the count, then OPEN!; it works with no Terminal connected.

**After.** At OPEN the server SHALL mark the whole set opened, once, by whoever began it, whether or not any screen is asking. OPEN! stays for 15 seconds, then the Terminal goes back to its board. A present marked unopened after that stays unopened.

Anyone in the event, and the admin, SHALL be able to cancel it before OPEN, with one confirm; nothing is marked opened. It ends by itself 10 minutes after the last press, and at once when the phase changes or the finale is turned on. It is held in memory, so a server restart ends it. Outside Present opening or while the finale is on it is not offered, and its routes begin nothing. View As sees what the player sees; pressing anything is refused (403).

**On the Terminal.** During an event the Terminal shows it in place of the board: one card per person with READY once pressed. Every person and their mark SHALL be on the screen, with nothing cut off, scrolled or taking turns. All cards use the same form, the first that fits when measured: each gift on one line with box ID, paper and size (a paper name of more than about 20 letters may be cut short); box IDs only; or how many gifts, with "Your gifts are on your phone", where those with nobody to press Ready keep their box IDs. Six people with two gifts each fit in full.

#### Scenario: From Begin to OPEN
- **WHEN** Sam begins for a set with gifts for Sam and Kim, and both press "I'm ready"
- **THEN** the Terminal and both phones count down from 5 and say OPEN!, the set is marked opened once, and 15 seconds later the Terminal is back at its board

#### Scenario: One person's set
- **WHEN** a set has two gifts for Sam, or one for Sam and one for a dog
- **THEN** there is no "Begin opening together"

#### Scenario: No phone at hand
- **WHEN** Kim has not pressed Ready and Sam confirms "Start anyway"
- **THEN** the countdown starts

#### Scenario: Cancelled in the countdown
- **WHEN** Kim confirms the cancel before OPEN
- **THEN** the event ends on every screen and nothing is marked opened

### Requirement: GIFTNET Terminal
**App**: xmas

A family status board SHALL be shown at `/terminal` on a browser that holds a
display pass, for a TV in plain view. It has no header or
navigation, fits the window with a 5 percent margin without scrolling, and uses
the player theme and system stage. It polls every 10 seconds (every 2 in Present
opening, and every second while a set is opened together); when the server
can't be reached it keeps the last picture, marks it, and recovers by itself.
Several Terminals MAY be connected at once, each with its own pass; connecting one
leaves the others, and the finale shows on every one. A Terminal not seen for 90
days is removed when another connects.

System SHALL list the connected Terminals, each with when it was connected, when
it last asked for the board (kept to about a minute) and its own Disconnect.

`/terminal` in a browser with no pass, signed in or not, SHALL show a pairing code
of 6 characters (none of 0, O, 1, I, L), good for 10 minutes and one use, then
replaced by a new one, with where to type it, and nothing about the family or the
games. Only the admin with a session cookie can approve a code. The pass goes only
to the screen that asked, which proves itself with its own secret, not the code;
it is the display pass and never a login. Waiting codes are held in memory, capped
in number and limited per address.

While the games are on it SHALL show the days until Christmas, the calendar with
how many of the family have finished each day, the overall leaderboard, today's
puzzles with who has solved each, the family's gift progress and each member's
count, how many clues the family has found, who found the latest, the text of
clues every member has and still needs, and now and then a typed line from Rudy (the current
stage's lines) or ELF (built in, no hints). What does not fit takes turns in
panels of about 20 seconds.

Once a story puzzle is unlocked for, or solved by, at least one family member, a
further panel SHALL show how many are unlocked and, by puzzle number only, who
has solved which. Each column is headed by the number alone ("1", "2"), large
enough to read across a room, and a screen reader hears "Puzzle 1". Six puzzles
SHALL fit with nothing cut off, with the whole family and long names. It SHALL say nothing else about any story puzzle, and nothing
at all about one nobody has unlocked.

A "Today's best" panel, after the leaderboard and daily games, SHALL show for
each daily game out today (each Connections grid by itself) its First and Best
solve among the family. First is whoever solved it first, by time alone, retries
or not (the players' leaderboards, which leave out a password solved after a
retry, are unchanged), with the time. Best names everyone who ties, in this
order: password, fewest retries, then guesses, then hints; Connections, fewest
retries, then wrong guesses, then hints; Snowflake, highest score now (which hint
costs already lower), then fewest hints. Beside each name are the guesses
("3 guesses"), wrong guesses ("1 wrong", or "no mistakes") or score ("84
points"), then hints and retries, each left out at zero. Guesses and wrong
guesses count over every try. Hints are the Easier mode hints opened, and for
Snowflake also the lengths hint and each pattern hint. A game nobody has solved
says "Nobody yet", and a day with none "No games today."

A "First to solve" panel, after the puzzles unlocked, SHALL give each story
puzzle a family member has solved: its number, the first solver, when ("Sat 7:12
AM", with the date once more than 6 days ago), and that player's wrong tries
before the solve, left out at zero: wrong typed answers for a typed step, wrong
orders for a put-in-order puzzle, wrong tags opened (each once) for a tag puzzle,
none for others. A solve the admin marked does not count, and a puzzle with only
those has no row. Newest puzzle first; rows that do not fit are left off, oldest
first. With no such solve there is no panel. It names a puzzle by number only.
Times on both panels are US Eastern.

The panels SHALL be changed by hand with "Previous screen" and "Next screen"
buttons or the left and right arrow keys, both wrapping; the panel chosen stays
60 seconds before the turns go on. A pause button SHALL stop the turns, saying
"Paused", until pressed again or for at most 15 minutes; changing panel while
paused stays paused and starts the 15 minutes again. Other keys do nothing. There
are no buttons or keys on the finale's screens, or in pre-launch.

Beside those buttons, and only where they are, a faint (i) SHALL open a debug
popup for checking the TV itself, without moving or shrinking the buttons or the
panels: the page's size, the screen's, the pixel ratio and the page size times
it, following a resize; the running commit, its time and the build time in US
Eastern, as the Admin app shows them; and the browser's user agent. A press
outside the popup, or Escape, SHALL close it and press nothing under it. When the
version can't be had the rest still shows. It says nothing about the family or the
games.

While there is more than one panel, a thin bar along the bottom SHALL start empty
when a panel comes up and be full when the turns leave it, whether the panel came
up by itself (20 seconds), by hand (60 seconds) or by Play. While paused there is
no filling bar. It covers and moves nothing. With one panel, and on the finale's
screens, there is none.

In Present opening the header SHALL keep the countdown, the gift counts are not
shown, there are no typed lines, and these panels take turns, changed, paused and
timed as while the games are on: first whose turn it is (see "Whose turn"), as
"Bob's turn" with "Open 2 this round", "1 more" or "Open together", over six rows,
one for each present by recipient, box ID, paper and size: those to open now,
marked, then the ones to come, on into the next round. The rows of an
open-together set stand together beside one colored bar, unlike the mark of the
turn now, with a gap between two sets; a set running past the sixth row shows the
rows that fit. The text is no larger than six rows of "Just opened", however few
there are. Then the presents remaining to open, with a bar of
those opened out of all and how many each recipient has left (dogs and Everyone
included; none left reads "done");
"Open together", each set still to be opened as its people with how many each has;
and "Just opened", the last six opened, newest first. A panel with nothing to show
is left out. A list too long for the screen shows what fits and "and N more". New
data SHALL NOT restart the turn or change the panel up.

A clue's text SHALL be left out once every family member has solved every story
puzzle it is linked to (the rule that moves it out of a player's Open clues), and
once it is the clue of a present marked opened.
Any other clue of no story puzzle stays. Texts SHALL be left out before the three newest
are picked, and the number found and who found the latest are unaffected. With no
text left, the clue box shows only those two.

The texts of shared clues SHALL be shown whole, in smaller text if need be (not
under 75 percent), then fewer of them, newest first; only one too long for its
whole box is cut. Rows of the leaderboard, daily games and gift counts grow to
fill their box.

The server SHALL build the board from an allow-list. It SHALL never carry a
password, group, bonus or clue word, the text of a clue some family member lacks
(or has with other text), or a gift's note or description. In pre-launch it
carries only the look, the countdown and the gift counts already public then. In
present opening it also carries, for its panels, presents' recipients, box IDs,
paper and size, and while a set is opened together (see "Opening together") the
names, box IDs, paper and sizes of that set.

#### Scenario: Present opening
- **WHEN** the game is in Present opening and a present is opened while the Terminal is up
- **THEN** the next poll moves it to "Just opened" and lowers its recipient's count, without restarting the turn
- **AND** no answer carries a gift's note or description

#### Scenario: A story puzzle unlocked for one member
- **WHEN** a story puzzle is open to one family member only, and another is open to nobody
- **THEN** the first is counted and has a column, and the second appears nowhere

#### Scenario: First and best are different people
- **WHEN** Sam solves today's password first after a retry, and Kit solves it later without one
- **THEN** First is Sam and Best is Kit

#### Scenario: A marked solve
- **WHEN** the only solves of a story puzzle are ones the admin marked
- **THEN** it has no row on "First to solve"

#### Scenario: A clue everyone is done with
- **WHEN** the last family member solves the last story puzzle a shared clue is linked to
- **THEN** its text leaves the board, an older shared clue takes its place, and the number found is unchanged

#### Scenario: Paused and left alone
- **WHEN** a paused screen has been up for 15 minutes
- **THEN** the turns start again by themselves

#### Scenario: Making a Terminal
- **WHEN** the admin confirms "Use this browser as the GIFTNET Terminal" on System
- **THEN** the browser gets a display-only HttpOnly pass (only its hash is stored), its session is ended on the server and its cookie cleared, `/terminal` opens, full screen is asked for and the screen is kept awake where the browser allows
- **AND** other devices stay signed in, and other Terminals stay connected

#### Scenario: The pass reads the Terminal only
- **WHEN** the pass is sent to any admin or player route, or a session or API token to the Terminal's route
- **THEN** it is refused

#### Scenario: Pairing by code
- **WHEN** the admin types a waiting screen's code under "Connect a screen" (any case, spaces ignored)
- **THEN** within about 5 seconds that screen shows the board

#### Scenario: The code without the screen
- **WHEN** someone who has only read the code asks for the pass, or a player or API token tries to approve it
- **THEN** they get no pass and the code stays unapproved

#### Scenario: Disconnect
- **WHEN** the admin disconnects one Terminal on System
- **THEN** its pass no longer works and its screen goes back to showing a code, and the others are still served

#### Scenario: Preview
- **WHEN** the admin opens the preview link
- **THEN** a normal tab shows the same board and the admin stays signed in

### Requirement: Finale games
**App**: xmas

The admin (session or admin API token) SHALL keep an ordered list of finale games
through `/api/xmas/admin/finale`. Each has a kind (`message`, `roll-call`, `quiz`,
`how-well`, `scan-order`,
`scan-together`, `first-scan`, `puzzle`), title, text, settings and a "restores the system" flag, off by
default. The same kind MAY appear any number of times, each with its own
progress. Settings SHALL be checked by kind and refused with a message naming
what is wrong: `message` and `roll-call` take none; `quiz` takes 1-100
questions, each either with 2-10 different choices and the index of the right
one, or with 3-8 different items in their right order;
`how-well` takes questions each with 2-10 choices and a subject that is one
family player or everybody, one game mixing both. Both MAY set a time limit. The
admin read of a `how-well` game SHALL say how many questions each player is the
subject of. A running game SHALL NOT be deleted or have its settings changed.

#### Scenario: An agent builds a game
- **WHEN** an admin API token creates, changes, reorders or deletes games
- **THEN** the list changes as asked, and bad settings are refused

#### Scenario: A player asks
- **WHEN** a player or the Terminal's pass calls a finale route
- **THEN** it is refused
- **AND** no player or Terminal response mentions the finale or any game

### Requirement: Finale switch and Remote actions
**App**: xmas

The finale switch SHALL be off until the admin turns it on; no date or timer
SHALL set it, and turning it on SHALL start no game. While off, no game action
SHALL work; turning it off returns to the status board and keeps progress. While
it is on, the Terminal SHALL NOT show the ordinary status board by itself. Each
game is not played, running, solved, ended early or skipped. Only one kind of game
start SHALL happen by itself: when a puzzle step, `scan-order`, `scan-together` or
`first-scan` game that does not restore the system is solved (by the family or the
Remote) and the next game to play is further down the list, it SHALL start 10
seconds after the solve, or after the last repair animation and story screen if
those are later. There is no timer: the server works it out from the stored solve
time and whoever next asks starts it, once, also after a restart; never with the
finale off, and starting everything over cancels it. The Remote SHALL say what was
solved and what comes next, with the seconds left when it starts by itself ("Next"
starts it at once), "Press Next for" it otherwise, and that nothing is left after
the last. The admin SHALL be able to start any game, play the next one (the
first not played or skipped), start a game over, move it a step on, add time to a timed round, finish it
(solved), end it early, end it and start the next, skip it and bring it back,
skip ahead to it, show the status board and start everything over (all progress
cleared, games kept). Starting everything over SHALL also turn the restore switch
off when a finale game turned it on (the Remote's confirmation says so); one the
human switched by hand is left. Each action sent twice SHALL be harmless. Reordering and
skipping SHALL NOT disturb a running game. The restore switch SHALL be turned on
only when a marked game is solved. All state survives a server restart.

#### Scenario: Before the switch
- **WHEN** the finale is off and a game is started
- **THEN** it is refused and nothing changes

#### Scenario: Next
- **WHEN** the admin asks for the next game after one is over
- **THEN** the first game not yet played or skipped starts, and asking again does nothing

#### Scenario: All repaired
- **WHEN** the last puzzle is solved and nobody touches the Remote
- **THEN** the next message starts by itself after the repairs have played, once

#### Scenario: Ended early
- **WHEN** a game marked "restores the system" is skipped or ended early
- **THEN** the restore switch is left as it was

### Requirement: Finale screens and play
**App**: xmas

While the finale is on, the admin SHALL run it from `/remote` (switch, list,
current game, every Remote action, a message's words, the status board, start
everything over, ending every TV pass). The Remote SHALL show any game still
running off screen with a way back to it or to end it, SHALL say when skipping
or ending a game that restores the system, and SHALL say what the TV shows and
the restore progress. The Terminal and its admin preview SHALL show that the
finale has begun (until a game is started), the game on the screen (one that is
over, solved or ended early, stays until the admin moves on), the restore
progress screen (whenever no game is on the screen), or, only when asked for from the Remote, the status
board marked "THE FINALE IS ON". Family players SHALL get a banner to `/play` ("The finale is on! Tap to play."), which
offers what they can do now or says to look at the TV. While the finale is on, that banner SHALL be the only
banner box a player (or View As) gets: none for unlocked presents, answers
waiting, new clues or new games on any page, and on `/play` none at all, also
while it loads. They SHALL go and come back within the usual poll, without a
reload. The admin's own screens keep theirs, except on `/play`. Players and the TV SHALL
NOT be told the list, how many games are left, or anything of a game not on the
screen. The server is the one truth: screens poll, repeated or old
taps change nothing, and no background timer runs.

While the finale is off, nothing a player or the Terminal is sent SHALL mention
it, and `/play` SHALL behave as an unknown address.

A game ended early SHALL stay on the TV and the phones as over, showing "Game
over" and, where the game has them, the scores so far: for the quiz and How well
do you know from revealed questions only, for First to scan from rounds won. It
SHALL NOT be shown as solved, restore anything or count in the restore progress,
SHALL take no answer or scan, and SHALL send nothing of its settings.

#### Scenario: Ended early on the TV
- **WHEN** a quiz is ended early during its second question
- **THEN** the TV shows "Game over" and the scores from the first, and nothing of the second
- **AND** it still does after a restart

#### Scenario: Message
- **WHEN** a message game is on the screen and its words are changed on the Remote
- **THEN** the TV shows the new words

#### Scenario: Roll call
- **WHEN** a family player presses their button, in the live or opening phase
- **THEN** their name lights up on the TV
- **AND** when every family player has pressed, the game is solved

#### Scenario: Restart mid-game
- **WHEN** the server restarts while a game is running
- **THEN** the game and what players have done are as before

#### Scenario: Other banners
- **WHEN** the finale is turned on while a player with an unlocked present is on their home page
- **THEN** within about 10 seconds that banner is replaced by the finale's
- **AND** it comes back when the finale is turned off

#### Scenario: Off
- **WHEN** the finale is off and a player asks for `/play`
- **THEN** they are sent home as from any unknown address

### Requirement: Finale games just for fun
**App**: xmas

While a game that does not count (`counts` false) is on the screen, getting
ready, playing, over or solved, the TV and the phones SHALL show only the game. A
message and the game that restores the system are steps of the finale and SHALL
look as any other, whether they count or not. The TV SHALL show the game's title
and the game, in larger lettering: no system name or status, restore bar, line
from ELF or Rudy, systems list, picture, self-test, hold bar, repair animation or
story screen. `/play` SHALL show no restore bar, systems, closing message,
presents, log, service panel, "On the TV" switch or code box. None of these SHALL
be sent. The banner on other pages SHALL say "A game is on! Tap to play."

Such a game SHALL change nothing of the finale's progress, and a picture or
self-test asked for by a phone during it SHALL be refused. The finale's own
screens SHALL be as before after it, playing again nothing solved before it.

#### Scenario: Played after the finale
- **WHEN** the system is restored and a "How well do you know" game just for fun is played to its scores
- **THEN** the TV and phones show the game alone at every step
- **AND** turning the finale off and on brings back the closing screen, with the progress as it was

#### Scenario: A story message
- **WHEN** a message with `counts` false is on the screen
- **THEN** the TV and phones show the restore bar and systems with it

#### Scenario: Started during a repair animation
- **WHEN** a game just for fun is started while a repair is playing
- **THEN** the TV shows the game at once, and the repair is not played after it

### Requirement: Finale getting ready
**App**: xmas

Every game but a message and roll call, a kind added later included, SHALL begin
with a getting-ready screen whenever it is started: from its Start, "Next", "End
and go to the next" or "Start over". Going back to a game left part way SHALL
resume it where it was. The TV SHALL show the game's title, for a quiz or How
well do you know how many questions there are, and each family player, lit once
ready. Each phone SHALL show the title and "I'm ready", then "Waiting for the
others". Nothing else of the game SHALL be sent or shown, no clock SHALL run,
and no scan, answer, hint, mark, excuse or Finish SHALL be taken. The game SHALL
begin by itself when every family player is ready, or when the Remote says
"Start now"; the Remote SHALL show who is still missing. Who is ready SHALL
survive a server restart and SHALL be cleared by "Start over". Ended early while
getting ready, a game SHALL be over with no scores and count nothing. The
restore progress SHALL show as during a game and not move.

#### Scenario: Everyone ready
- **WHEN** a timed quiz is started and the last family player presses "I'm ready"
- **THEN** the first question shows and its time limit starts then

#### Scenario: A player is missing
- **WHEN** the Remote says "Start now"
- **THEN** the game begins

#### Scenario: A scan too soon
- **WHEN** a player opens a game's tag during its getting-ready screen
- **THEN** it does not count

### Requirement: Finale quiz and How well do you know
**App**: xmas

A `quiz` and a `how-well` game SHALL be played one question at a time: the TV
shows the question, choices, who has answered (never what) and any time left;
everyone who may answer chooses once on their phone; a reveal shows the answer,
who chose what and the scores. In `how-well` the subject picks first and then
everyone else guesses the pick; a question for `everybody` is asked about each
family player in turn. A right answer SHALL score one point, with nothing for
speed, and the subject SHALL NOT guess or score on their own question. Until its
reveal, a quiz's right answer SHALL NOT be sent to the TV or any phone, and a
subject's pick SHALL NOT be sent to the TV or any other phone.

In `how-well` every answer SHALL be shown in lowercase; the stored game keeps its
own capitals. While the subject is choosing, the TV and the other phones SHALL
show the question and who is choosing, and SHALL NOT be sent the choices. On a
question about one named player, the subject MAY write their own answer instead:
trimmed, runs of spaces made one, a full stop at the end dropped, quotes made
straight, lowercase, 1 to 40 characters; anything else is refused. One that is
the same as a choice SHALL count as picking it. Any other SHALL take the place of
one of the choices, chosen at random once, so the number of choices stays the same
and everyone sees it in the same place. Until the reveal nothing sent to the TV,
the Remote or any other phone SHALL say whether the answer was written or picked,
and the reveal does not say so either. An `everybody` question takes no written
answer: from its second turn on the family knows its choices.

A round SHALL end when everyone who may answer has, or when its time limit (if
set) is up, an answer up to 1.5 seconds late still counting; the admin SHALL be
able to end it early or add 30 seconds. The admin SHALL move on from a reveal.
After the last one the TV and phones SHALL show the leaderboard and the game is
solved. A game finished early SHALL count only revealed questions.

A quiz MAY mix choice questions with put-in-order questions. For the latter
each player SHALL be given the items shuffled, never already in the right
order, SHALL order them (by dragging or with up and down buttons) and send the
order once; an order not sent when the round ends counts as no answer. The TV
SHALL show the items shuffled while the question runs, and at the reveal the
right order, how many players got it fully right and the scores; each phone
then shows how its own order did. An order SHALL score the share of one point
given by the largest set of items that are in the right order relative to each
other (the longest increasing subsequence), to two decimals; a set of one item
is no match and scores nothing. "Right" anywhere else means fully right. Until
the reveal, neither the right order nor anything that gives it away SHALL be
sent to the TV or any phone.

#### Scenario: One item out of place
- **WHEN** a player sends 1 2 5 3 4 for five items
- **THEN** that order scores 0.8 and is not counted as fully right

#### Scenario: Reversed
- **WHEN** a player sends 5 4 3 2 1
- **THEN** that order scores 0

#### Scenario: A missing player
- **WHEN** a player never answers and the admin ends the round
- **THEN** the reveal is shown and that player scores nothing for it

#### Scenario: No pick
- **WHEN** the subject's round ends with no pick
- **THEN** the reveal says so, nobody scores, and there is no guessing

#### Scenario: A written answer
- **WHEN** the subject writes "Hot Cocoa." for a question with four choices
- **THEN** everyone guesses among four, one of which is "hot cocoa", and guessing it scores

#### Scenario: A written answer that is a choice
- **WHEN** the subject writes the words of one of the choices, in any capitals
- **THEN** it counts as picking that choice, and the choices do not change

#### Scenario: Twice in one list
- **WHEN** two quiz games are in the list
- **THEN** each has its own answers and scores

### Requirement: Finale scan in order
**App**: xmas

A `scan-order` game SHALL hold 2 or more items in their right order, each a
different gift tag or clue tag with a label only the admin sees. An unknown or
retired tag SHALL be refused on save. A blank tag used by any game SHALL NOT be
offered for writing or for a new gift, or be removed by deleting all blank tags.

While the game is running on the screen, a family player opening an item's page
SHALL count as a scan, decided by the server, before anything else that page
does: the next right item lights one more light, any other item of the game puts
every light out, and the item just accepted does nothing. A tag not in the game
SHALL behave as otherwise. A present scanned SHALL also be registered. The phone
SHALL say right or wrong at once with a way to the game's page, and a reload
SHALL NOT scan again. All lights lit SHALL solve the game. While the game is not
running its tags behave as otherwise, and a tag only a game uses SHALL say there
is nothing there right now.

A game MAY also hold wrong ones, up to 10, each a tag with a label only the admin
sees and optionally a line from Rudy, under the same tag rules, each tag used
once in the game. While the game is running, scanning one is a wrong scan like
any other; if it has a line, the TV SHALL show that line as Rudy's reaction in
place of his laugh, and phones, which show no reaction of his, are not sent it.
A wrong one is never needed to solve the game and is in no count or light. Before
a MEMORY step it SHALL be told what an item is told, and once the game is solved
it answers as an item does. The TV and phones SHALL be sent nothing that says
wrong ones exist or which they are. The Remote SHALL show the admin their labels.

The TV and phones SHALL be sent only the title and start text, the number of
items, the number right, the number of the try, and who scanned last and whether
it was right, and the name of the system it restores if it has one: never the
order, a label, a tag ID, the next item, or anything of a present. On the TV the
game of the system MEMORY SHALL, once everyone is ready, show the pinball machine
(see "Finale puzzle step") with every system's box, and large over its lower half
the machine's memory modules, one per item, with no name or number, each going
dark as it is scanned (all lit again after a wrong one, all green once solved) in
place of the lights. Under the machine are the start text, Rudy's line, the count
and the try, and the restore bar. A finale whose systems the machine can't show
has the modules alone. The admin SHALL be able to mark the next item done, start the game over
or finish it.

#### Scenario: Right order by anyone
- **WHEN** different players open the items in their right order
- **THEN** every light is lit and the game is solved

#### Scenario: Wrong item
- **WHEN** an item is opened out of order
- **THEN** every light goes out and Rudy laughs on the TV

#### Scenario: Wrong module
- **WHEN** a wrong one that has a line is opened while the game runs
- **THEN** every light goes out, the try is counted and the TV shows Rudy's line

#### Scenario: Wrong module before the step
- **WHEN** a wrong one is opened before the memory step
- **THEN** the phone is told exactly what it is told for a right one

#### Scenario: Two at once
- **WHEN** the item just accepted is opened again
- **THEN** nothing changes

#### Scenario: Not running
- **WHEN** an item is opened and its game is not running
- **THEN** nothing is counted

### Requirement: Finale scan together
**App**: xmas

A `scan-together` game SHALL hold one gift tag or clue tag, a time limit (3
minutes unless set) and who must take part (every family player unless set,
never the admin), under the same tag rules as scan in order.

While the game is running on the screen, a required player opening the item's
page SHALL light their name, and doing so again SHALL do nothing. The first scan
of a try SHALL start the clock, which the server keeps. Every required player lit
before it ends SHALL solve the game. When it ends first, every name SHALL go dark,
Rudy SHALL gloat and the next scan SHALL start a new try.

The TV SHALL show every player's name as a light and a large countdown; a phone
the same, and "You're in" once its player has scanned. A counted
scan SHALL take the phone straight to that live page. They SHALL never be sent
the tag or anything of a present.

The admin SHALL be able to change the time limit while it runs, excuse a player,
mark one as done, start over or finish. Excusing or marking the last missing
player SHALL solve the game; an excusal SHALL last until the game is started over.

#### Scenario: Everyone in time
- **WHEN** every required player opens the item before the time is up
- **THEN** the game is solved

#### Scenario: Out of time
- **WHEN** the time ends with a player missing
- **THEN** every name goes dark and the next scan starts a new try

#### Scenario: Excuse the last one
- **WHEN** the admin excuses the only player still missing
- **THEN** the game is solved

### Requirement: Finale first to scan
**App**: xmas

A `first-scan` game SHALL hold 1 or more rounds, each a clue, one gift tag or
clue tag (a different one for each round, under the same tag rules as scan in
order) and optional extra hints.

The admin SHALL start each round, and its clue SHALL then show on the TV and the
phones. Nothing SHALL count before a round starts. The first family player whose
opening of the right item's page reaches the server SHALL win the round and a
point. Opening another item of the game SHALL say "Not this one" on that phone
and change nothing. Opening the right item once the round is won SHALL say who
found it. A present scanned SHALL also be registered.

The admin SHALL be able to show the next hint, skip the round, start over and
finish. After the last round is won or skipped the game SHALL be solved and the
points shown.

The TV and phones SHALL never be sent a tag, the item, a later clue, a hint not
yet shown or anything of a present.

#### Scenario: Two at once
- **WHEN** two players open the right item at the same moment
- **THEN** exactly one of them wins the round

#### Scenario: Late
- **WHEN** a player opens the item after it has been found
- **THEN** their phone says who already found it

#### Scenario: Not started
- **WHEN** an item is opened before its round starts
- **THEN** nothing is counted

#### Scenario: Several rounds
- **WHEN** the last of several rounds is closed
- **THEN** the points are shown and the game is finished
### Requirement: Finale puzzle step
**App**: xmas

A `puzzle` game SHALL hold 1 to 8 puzzles, all open while it runs, each with its
own symbol from a fixed set of named Christmas shapes, an optional clue, at most
one of typed answers (with other accepted spellings) or one gift tag or clue tag
(under the same tag rules as scan in order), an optional text it gives once
solved, and optional hints.

A family player SHALL answer at a GIFTNET prompt on their phone (for a step on
systems, on the system's own page, see "Finale phone page"). Otherwise it SHALL
offer only the puzzles that are open, unsolved and take an answer; with more than
one they pick with a button, and with one they just type. Answers SHALL be
compared ignoring case, spaces and punctuation. A wrong answer SHALL make that
player wait (see "Waits after wrong answers", with the finale's own times), the
count running per player across the whole puzzle step, with no other penalty,
and the TV MAY show a short line from Rudy without the answer. A puzzle with a tag SHALL be solved by a family
player opening its page. The admin SHALL be able to mark any puzzle solved and
see every answer tried. For each open, unsolved puzzle the Remote SHALL list all
its hints in order, marked sent or not sent, and SHALL send any one of them, in
any order, or a hint of the admin's own words (trimmed, 1 to 300 characters),
also for a puzzle with no written hints. An own hint SHALL show as a written one
does. A hint, or own words, already sent for that puzzle SHALL not be sent again.
Players SHALL see the hints sent, in the order sent, and a sent hint SHALL stay
once the puzzle is solved. A puzzle SHALL be solved once,
for the whole family, naming who did it unless the admin did. The game SHALL be
solved when every puzzle is, or when the admin finishes it.

Wherever a puzzle that names a system (see "Finale systems") is shown to the
family or on the Remote, it SHALL be called by the system's name beside its
symbol, and the symbol's name SHALL not be shown; one without a system goes by
its symbol's name. The TV's puzzle card SHALL show only the first sentence of what a
system's puzzle gave; phones and story screens show all of it.

On the TV, a step whose puzzles have systems SHALL be shown as the pinball
machine instead of cards, when each puzzle names one of POWER, SOUND, LAMPS,
MECHANICAL (left side), DISPLAY, WIRING, SELF-TEST or MEMORY (right side), none
twice; systems repaired outside the step take their places too. The machine is
in the middle, a box on each side for each system and a line from the box to
its part: red and dashed for FAULT, green and solid for OK, gray and dashed for
NOT OPEN. The view is a map: a box SHALL hold only the symbol, the system's name
and its state, never a clue, a hint or what a puzzle gave, also not after the
repair (the phones have them; a system's picture fills the screen and has no room
for a clue either). While any system on it is FAULT, "Use your phone to solve one
of the open problems." SHALL stand above the machine while one of the step's own
puzzles is at FAULT.

No frame of this view, the first and the still one included, SHALL give a
puzzle's real reading. A part with a FAULT SHALL be in motion with no logic to
it: the score display's digits flicker through jumbles that spell no digit, with
dropouts and blackouts; lamps flash at random, never near the set that is really
dead; the speaker bars jitter; sparks jump at the cut ends of the wiring; the
test button blinks; the NO SIGNAL static moves; the flippers twitch; the empty
module slots flicker. A part not open SHALL be dim and still (the score display
and every lamp dark). A repaired part SHALL be steady and lit: the score reads
906, the speakers and wave are lit, all lamps are on, and likewise the flippers,
screen, wiring, test button and modules. Nothing SHALL flash more than 3 times a
second, random parts SHALL not flash in step, and with reduced motion asked for
nothing moves. The same drawing is used when the self-test is played. Under the
machine are Rudy's line after a wrong answer, "All solved!" and the restore bar.

The TV and phones SHALL show the game's text and, for each puzzle, its symbol,
and either the clue and hints shown so far or who solved it and what it gave.
A puzzle MAY name other puzzles of its step that it waits on (never itself or a
loop). Until they are all solved it SHALL show only its symbol and system as not
open yet, and take no answer, scan or hint. The prompt SHALL not offer it. A
phone SHALL say it is not open yet when a player opens its tag, using up no try and
starting no wait; the same answer or tag SHALL work once it opens. The admin MAY
still mark it solved.
They SHALL never be sent an answer, a tag, a hint not yet shown, or what an
unsolved puzzle gives.

#### Scenario: A photo of a broken machine
- **WHEN** someone photographs the machine while POWER or LAMPS is a FAULT
- **THEN** the picture gives neither the score as it reads nor which lamps are dead

#### Scenario: LAMPS not open yet
- **WHEN** the TV shows the machine and LAMPS waits on another puzzle
- **THEN** every lamp is dark

#### Scenario: Several puzzles
- **WHEN** one of several puzzles is solved
- **THEN** the TV shows what it gave and who solved it, and the others stay open

#### Scenario: Wrong answer
- **WHEN** a player sends a wrong answer and another within 15 seconds
- **THEN** the second is not taken, and other players may answer

#### Scenario: Two at once
- **WHEN** two players send the right answer at the same moment
- **THEN** the puzzle is solved once, by one of them

#### Scenario: A hint skipped
- **WHEN** the Remote sends a puzzle's third hint and then one of its own words
- **THEN** players see those two in that order and nothing of the others

### Requirement: Finale pictures

A puzzle of a finale puzzle step MAY have one picture, a PNG or an SVG with a
`viewBox` of at most 1 MB, set, replaced, fetched and removed by the admin at
`/api/xmas/admin/finale/games/:id/puzzles/:symbol/picture` (the file as the
body). Other types and larger files SHALL be refused with a message. Pictures
SHALL be kept in the game's settings, not listed with them, and left alone when
the settings are saved.

A picture is reached once its game has begun and its puzzle is not waiting on
others. The TV pass SHALL be served it only while the finale is on and the
picture is reached, checked on every request; players SHALL never be served one.

During a puzzle step whose puzzles all name a system (the machine screen), no
picture SHALL come up by itself: the TV SHALL show the machine from the start
and again after every solve, until one is picked. During any other puzzle step,
while only one of its puzzles is open and unsolved, that puzzle's picture SHALL
be shown, from 8 seconds after any solve and after the repair animations and
story screens of what was solved; with several open the TV stays on the puzzle
cards.

The Remote, and `/play` outside the phone page below, SHALL have one control,
"On the TV": "The machine" first, then a button per reached picture with its
symbol and name, the one picked marked (none while a test result has the TV,
except that the solved self-test's page is that result). It SHALL hold nothing of
a puzzle not reached, and a request for one SHALL be refused. A pick SHALL stand
until another is made, something is solved or the screen moves on, and all phones
and the Remote SHALL show it. A pick made during a repair animation or story
screen SHALL take effect once that is over, and the control SHALL say so. While a
self-test is being played (until its result) a pick SHALL be refused with a short
message. A test result SHALL stay up until another view is picked, something but
its own puzzle is solved (by any time since the test began; a test being played
is finished first) or its time is up. A player's picks are also bound by the hold
(see "Finale phone page"). Once the system is restored and its last game solved,
with no other game on, a phone's pick or test SHALL be refused; the Remote's not.

A solved puzzle with a repair animation in SVG SHALL have as its picture the
last frame of that animation, at the animation's width; before that it SHALL NOT
be served.

A player SHALL be told of reached pictures only, and a request for any other
SHALL be refused as for one that does not exist. A shown picture SHALL be the only
thing on the TV, centred, `width` percent of the screen's width (less only where
its height would not fit), never cropped or stretched. A replaced picture SHALL
show on an open TV without a reload.

#### Scenario: Not reached yet

- **WHEN** the Terminal's pass asks for the picture of a puzzle that waits on another
- **THEN** it is refused

A `scan-order` game whose system is MEMORY SHALL have a page too, drawn by the
server (no upload): its modules large, glowing red, dark as each is pulled, green
once solved. It is reached from when any puzzle step, or that game, has begun.
Its settings MAY hold `about`, what phones are told of it while it is not repaired
(the system row's `note`), and `early`, what a family player is told on opening
one of its tags before the game has begun, while the finale is on; nothing is
recorded. Without `early`, and in every other case, the tag is answered as before.

Once the puzzle a test mode solves is solved, that puzzle's page SHALL be the test
result's picture, at the result's width, when both pictures are set.

#### Scenario: A module scanned early
- **WHEN** a player opens a module's tag before the memory step, with the finale on
- **THEN** they are told what it is and to hold on to it

#### Scenario: Brought back

- **WHEN** a picture's puzzle is solved and the Remote picks it again
- **THEN** the TV shows it alone at its set width

### Requirement: Finale phone page
**App**: xmas

While a puzzle step on systems is on the screen, begun and not ended early,
`/play` SHALL show one of two views. It SHALL be the phone's own, kept over polls
and a reload: looking at a system SHALL NOT change the TV.

- **The machine** (where a phone starts): every system in a grid, in the TV map's
  order (POWER, SOUND, LAMPS, MECHANICAL, DISPLAY, WIRING, SELF-TEST, MEMORY),
  with symbol, name and OK, FAULT or NOT OPEN, fitting a 390 by 844 screen. A
  solved one is marked in green and still opens. It SHALL show no clue, hint,
  answer box or service panel; the log is behind a button. While the TV shows a
  system it SHALL say which, with a button to put the machine back.
- **One system**, with "Exit to the machine" at the top: symbol, name, state, and
  its clue, hints and answer box. SELF-TEST has the service panel there, until it
  is solved. A solved system shows who solved it and what was said, and no answer
  box. Where there is a picture for it, a "Show on the TV" switch shows the TV's
  real state: on puts its page up, off the machine.

Each system SHALL keep its own typed text. After a right answer the phone SHALL
stay on that system.

**The hold.** A player who shows a system on the TV SHALL hold its switch for 30
seconds from that press: they may switch it to any system or to the machine,
which neither restarts nor ends the time, and no other player may switch it. For
the next 30 seconds any other player may take it by showing something, which
starts their own hold; the first holder may still switch, unprotected, and cannot
start a new hold. After that anyone may. Putting the machine up starts no hold.
The server SHALL decide and record it in one step, so of two presses at once one
wins. The Remote SHALL never be refused. A solve, a self-test, a new or restarted
step and "Start everything over" SHALL end a hold, and a pick made while a repair
or story screen is up starts none. Nothing on the TV changes because time runs
out. A phone that may not switch SHALL say who has the TV, what it shows and for
how long, its switch off until then; the holder's SHALL say how long they have
it, then when they can hold it again. During the holder's 30 seconds the TV SHALL
show a thin bar over a system's page or the machine, full at the start and empty
at the end, moving and resizing nothing under it.

**While a repair is on the TV** (until the last repair animation and story screen
are over, by their own lengths and the stored solve times, never by a word from
the TV), a player's answer in a puzzle step, for any system, and a self-test run
from the panel SHALL be refused with "You need to wait until this module is
finished repairing.". The answer SHALL NOT be looked at: it is no try, starts no
wait, draws no taunt and is not kept. The typed text stays, and the message goes
when the repair ends. The Remote is not held back.

#### Scenario: Taken back too soon
- **WHEN** a second player switches the TV 29 seconds into a first player's hold
- **THEN** they are refused, and at 31 seconds they are not

#### Scenario: A right answer during a repair
- **WHEN** a player sends LAMPS's answer while POWER is being repaired
- **THEN** they are told to wait, and the same answer is accepted afterwards

### Requirement: Finale repair animations
**App**: xmas

A puzzle of a finale puzzle step MAY also have a repair animation: an SVG (or
PNG) as a picture is, set, fetched and removed at
`/api/xmas/admin/finale/games/:id/puzzles/:symbol/repair`, whose CSS plays once
and holds its last frame. Until its puzzle is solved it SHALL NOT be served to
the TV pass or named to a TV or a player, and a player SHALL never be served one.

When a TV screen sees that puzzle solved, it SHALL show the animation at once,
alone and over whatever else is up, for 20 seconds from its first frame, and then
the story screen. Solves SHALL be shown one after the other, oldest first, none
lost. A screen opened afterwards SHALL not show one, and after "Start everything
over" it plays again. The Remote SHALL be able to cut short the one playing,
which goes on to the story screen. A puzzle without one is as before.

The load script (`scripts/xmas-finale/load.ts`) SHALL give each puzzle of the
story its picture from `tv-<system>.svg` and its repair animation from
`tv-<system>-fixed.svg` beside it (the system's name in lower case, without the
hyphen), and the test mode `tv-pattern.svg`, on any server, without replacing
one that is there. A missing file SHALL be reported and the rest loaded. Only
with `--replace` SHALL it replace one that differs from its file, leaving alone
the games and pictures already the same and saying which it replaced; it SHALL
then refuse before writing if any finale game was started, skipped or finished.

#### Scenario: Not solved
- **WHEN** the Terminal's pass asks for the animation of an unsolved puzzle
- **THEN** it is refused, and the TV has been told nothing of it

#### Scenario: Another picture is up
- **WHEN** a puzzle is solved while another puzzle's picture is on the TV
- **THEN** its animation plays at once

#### Scenario: Two in a row
- **WHEN** a second puzzle is solved while the first's animation plays
- **THEN** the first's animation and story screen finish, then the second's

### Requirement: Finale test mode
**App**: xmas

A puzzle step's settings MAY hold a test mode (`testMode`): a sequence of 1-12
presses of `left`, `right`, `start` and `coin`, how long its result stays
(10-3600 seconds, default 300), words, and a system name. Its result picture is
set as a puzzle's is, at `.../games/:id/test-mode/picture`. The family has it
while the finale is on and that game has begun (also once solved; not while
skipped or getting ready): the first such game in the list.

`/play` SHALL then show a service panel. The server alone SHALL check what is
entered. Right or wrong, the TV SHALL show the pinball machine and play the
entered presses in order, 1 second each, each named as it plays: a flipper
flips, the coin drops into its slot, START lights. The phones SHALL say that the
test is running on the TV until the TV has shown how it went. While one is
played, another entry SHALL NOT cut it off (that phone is told one is running).
A play SHALL wait until a repair animation or story screen on the TV is over.

A wrong sequence SHALL then show NO RESPONSE for 4 seconds, after which the TV
goes back to what it had; that phone is told it was wrong, with no wait and no
lock beyond the play. Nothing told SHALL say which press was wrong or how many
were right. While a result is up, a wrong one is only told to the phone.

A right one SHALL then show the machine with everything lit and SELF-TEST
running for 6 seconds, then the result
for its time: the picture, alone and sized as any finale picture, or without one
the words. It ends by itself; any family player or the Remote MAY end it ("Back
to the systems", which leaves no picture up) or, while the result is up, run it
again (only the self-test and result: nothing is played, as also for a run from
the Remote). It can be run any number of times. Two phones entering it at once SHALL
start one run, and a run SHALL survive a TV reload and a server restart. Solving
or starting a game, the status board, the finale switch and starting everything
over end it.

Its system, if named, SHALL be FAULT until the test is first run, then OK.

Instead of a system, a test mode MAY name a puzzle of its step to solve
(`solves`). It SHALL be refused when there is no such puzzle, the puzzle has
answers or a tag, or a system is named too. The panel SHALL be there only from
when that puzzle is open, and stay; before that a sequence SHALL be refused
without saying whether it was right. The first run SHALL solve the puzzle, by
the player who ran it, and the test SHALL stay on the TV, also when that solves
the step. Later runs change nothing. The puzzle solved from the Remote SHALL
leave the panel usable.
Neither the sequence nor the result SHALL be sent to a TV or player before it is
entered: a TV is sent only what was entered.

A test mode MAY hold `mocks`, Rudy's lines: after NO RESPONSE's start the TV SHALL
show one picked by the server, not the last one again, for 4 seconds longer, and
the log SHALL hold it from when the TV shows it. It SHALL not say which press was
wrong, and is not a try.

Once the puzzle the test solves is solved and both its page and the result's
picture are set, there SHALL be no panel on a phone (after a run being played is
over) and a phone's sequence or "run again" SHALL be refused: the puzzle's page is
the result. The Remote may still run it.

#### Scenario: Wrong sequence
- **WHEN** a player sends a wrong sequence
- **THEN** the TV plays it and shows NO RESPONSE, then goes back, and the right one can be entered

#### Scenario: One at a time
- **WHEN** a second phone runs a test while one is playing
- **THEN** the first plays on and the second is told a test is running

#### Scenario: A story screen is up
- **WHEN** a sequence is entered while the TV shows a story screen
- **THEN** it is played once the story screen is over

#### Scenario: Not yet
- **WHEN** the self-test is still running and the Terminal's pass asks for the result's picture
- **THEN** it is refused

#### Scenario: The test solves a puzzle
- **WHEN** a player enters the sequence while the puzzle the test solves is open
- **THEN** that puzzle is solved by them, what waits on it opens, and the test is on the TV

#### Scenario: Looking again after solving
- **WHEN** the self-test is solved and SELF-TEST is picked for the TV
- **THEN** the test pattern shows where the result did, and no phone has a panel

### Requirement: Finale restore progress
**App**: xmas

Each finale game SHALL count towards the system restore unless set otherwise
(`counts`, admin only). Of the games that count and are not skipped, each system
a game names (see "Finale systems") is one unit, done once repaired, and a game
that names none is one unit, done once solved. The progress SHALL be the units
done out of all of them, as a whole percentage rounded down. It SHALL
NOT go down: where a change to the list or a run would lower it, it holds until it
catches up; starting everything over resets it. It SHALL be 100 only when the
system is restored, and at most 99 until then. Solving the game that restores the
system SHALL make it 100 even with other systems not repaired, which are then
listed as OK. The TV and phones SHALL never show 100 or the restored screen with a
system at FAULT: with the switch on but the finale not finished (started over,
switched by hand, or a game being played again) the real share shows.

The TV SHALL show "SYSTEM RESTORE n%": large on the finale screen (with the title
of the last thing solved and a line each from ELF and Rudy), and as a thin bar at
the edge during a game (but see "Finale games just for fun"), with a line from one of them once it is solved, unless
the system is restored: then no reaction line shows. The
phones' page SHALL show the bar. The lines and colors SHALL follow four bands, 0
to 24, 25 to 49, 50 to 74 and 75 to 99, from Rudy's red to ELF's green. Neither
the list of games nor how many it has SHALL be sent to the TV or a player, beyond
the systems they name (see "Finale systems").

When the TV sees the system become restored it SHALL play, with no input, in about
20 seconds: the bar filling to 100%, Rudy's last words breaking up, a dark
screen, and ELF back in the restored look, which stays until another game is
started. A screen opened after the restore SHALL show the end of it at once.

#### Scenario: Skipped and fun games
- **WHEN** one of five counting games is solved, one is skipped and a game just for fun is solved
- **THEN** the progress is 25%

#### Scenario: Systems count one by one
- **WHEN** one of two systems of a puzzle step is repaired, and one other counting game names none
- **THEN** the progress is 33%

#### Scenario: Restored with a system unrepaired
- **WHEN** the restoring game is solved and an earlier system was never repaired
- **THEN** the progress is 100% and the closing message shows

#### Scenario: Started over with the switch on
- **WHEN** the switch is on and no game has been played
- **THEN** the TV shows every system at FAULT and not 100%

#### Scenario: The list grows
- **WHEN** games are added while the progress is 50%
- **THEN** it stays at 50% until the new share is higher

#### Scenario: Everything solved, not restored
- **WHEN** every counting game is solved and the system is not restored
- **THEN** the progress is 99%

#### Scenario: Between games
- **WHEN** the finale is on, a game has been played and none is on the screen
- **THEN** the TV shows the restore progress screen, also after a restart

### Requirement: Finale systems
**App**: xmas

A puzzle of a puzzle step, and any other finale game, MAY name a system in its
settings (other games MAY also say what the system gives). The systems of the
games not skipped, in the games' order, SHALL be listed on every TV finale screen
but the status board, and on `/play`, whatever game is on, except one just for fun. Each SHALL show FAULT
until its puzzle or game is solved, then OK, also the system of a game that is
not a puzzle step and has not been played; only a puzzle waiting on others shows
as not open yet. While the restoring game has not been played and another system is at fault, `/play` SHALL say
under its system that it can only be repaired when everything else is; it has no
answer box, and its tags count for nothing before the game is on the screen.
The phones' "On the TV" buttons SHALL be in the order of the list. While a puzzle step's cards are on the
TV there SHALL be no list: each system that is not one of its cards SHALL be a
card of its own after them, saying whether it is open. The TV's list SHALL show
the systems four to
a row, all boxes of a row alike, with name and state on one line. A signature
ending a line of a message SHALL be on its own line. What it gave SHALL be shown with it on the TV only between games
(while a game is on, the TV's list has just the name and OK, and the cards of a
puzzle step show the first sentence of what was given), and on phones in the finale log, which keeps it
readable for the rest of the finale. A screen that sees a system become OK SHALL show it being repaired for a few
seconds; a screen opened afterwards SHALL not.

Any game's settings MAY hold a closing message of several lines (the last codes).
It SHALL be sent only once the system is restored and that game is solved, and
SHALL then stay on the restored TV screen (also after a reload) and on `/play`.

The TV and phones SHALL never be sent what an unsolved system gives. A finale
that names no system SHALL look and be sent as without this requirement.

#### Scenario: Two open at once
- **WHEN** a puzzle step names three systems and one puzzle is solved
- **THEN** that system is OK with what it gave and the other two are FAULT

#### Scenario: Another game is on
- **WHEN** a later game is on the screen
- **THEN** the TV lists repaired systems as OK without what they gave
- **AND** the phones' log still has it

#### Scenario: The closing message
- **WHEN** the system is not yet restored
- **THEN** no TV or player response holds the closing message

### Requirement: Finale story screens
**App**: xmas

A puzzle MAY have a line from Rudy, and so MAY each item of a `scan-order` game.
When a TV screen sees a system become OK whose puzzle has such a line, it SHALL
show a story screen for about 15 seconds (what the system gave, then Rudy's
reply) and then go back by itself; two repairs SHALL be shown one after the
other, each after its puzzle's repair animation if it has one. A story screen
SHALL only cover the TV: puzzles stay open and answers are taken. While a test or a picture is on the TV it SHALL wait, and show afterwards.
One still waiting when something newer is solved SHALL be dropped (its words stay
in the log).
A screen opened afterwards SHALL not show it.

In a `scan-order` game the TV SHALL show an item's line while its light is the
last one lit by a right scan. The last item's line, once every light has been lit
by the family's scans, SHALL get a story screen before the restored ending.

A finale with no such lines SHALL have no story screens.

### Requirement: Finale ending and presents
**App**: xmas

A screen that sees the system become restored SHALL first show, after any story
screen, the whole machine fixed (every system OK, every line green, also with
reduced motion) for about 8 seconds, then the ending. A screen opened afterwards
goes straight to the closing screen, and so does a screen that has played the
ending, whenever a picture that took its place is taken off. From the solve,
`/play` SHALL show only the closing words, the player's own present and the log.

Any game's settings MAY name a story puzzle (`marksPuzzle`). Solving that game,
when it restores the system, SHALL mark the puzzle solved for the whole family,
once per run, when the TV's closing screen is up (worked out by the server's
clock from the solve; turning the finale off before then marks at once). Without
the setting nothing is marked, and nothing but a solve of that game marks it.
Starting everything over SHALL leave the mark; the admin takes it back on the
story puzzle's page. A mark taken back is not made again in the same run.

From then on `/play` SHALL show each player their own present: the box ID, paper
and message of each clue of kind `gift` that opens after that puzzle and has a
text for that player and none for everyone, whether or not they registered it.
A player SHALL never be sent another's. The clue is otherwise an ordinary one
(with "everyone" ticked, it opens for its owner with no scan).

#### Scenario: Before the closing screen
- **WHEN** the last module has been scanned and the closing screen is not yet up
- **THEN** no phone or TV is sent anything of a present

#### Scenario: Never registered
- **WHEN** the closing screen is up and a player never registered their present
- **THEN** their `/play` shows it, and only theirs

#### Scenario: A repair
- **WHEN** a puzzle with a line from Rudy is solved
- **THEN** the TV shows what it gave and then his reply, and returns to the systems

#### Scenario: A test is on the TV
- **WHEN** a system is repaired while a chosen picture is up
- **THEN** the story screen waits until it is gone

#### Scenario: Solved under a test result
- **WHEN** another system is repaired after the self-test solved SELF-TEST and its result is still up
- **THEN** the result goes, that repair and its story screen play at once, and SELF-TEST's story screen never does

### Requirement: Finale log
**App**: xmas

`/play` SHALL carry a log of everything of the finale shown so far, oldest first:
the words of messages and of puzzle and `scan-order` games reached, the clue of
each puzzle that has been open, hints shown, what each repaired system gave,
Rudy's lines heard, and a test's result in words. It SHALL stay whatever game is
on and after the end, and SHALL be worked out from the games' runs, so starting a
game or everything over empties it. It SHALL never hold an answer, a hint not
shown, a clue never open or anything of an unsolved puzzle's result. A
`scan-order` line stays in the log after a wrong scan. A puzzle step ended early
keeps what its solved puzzles gave, and drops the clues and hints of the
unsolved ones.

#### Scenario: Solved or finished from the Remote
- **WHEN** the Remote solves a puzzle or finishes a step
- **THEN** what those puzzles gave is in the log
- **AND** the clue of a puzzle that never opened is not

#### Scenario: Started over
- **WHEN** everything is started over
- **THEN** the log is empty
