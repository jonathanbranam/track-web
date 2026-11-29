**App**: xmas

## Purpose

The mechanics of the Christmas gift puzzle (`xmas.branam.us`): gifts carrying NFC tags, two unrelated IDs per gift, the admin's tag-writing and assignment operations, and each player's scan history. Backed by the `xmas_tags`, `xmas_gifts` and `xmas_scans` tables and the `/api/xmas/*` endpoints. The puzzle itself (clues, stages, progress) is not part of this capability.

## Requirements

### Requirement: App-owned public and box IDs
The system SHALL generate every ID at random and store it. A **public ID** goes in a tag's URL; a **box ID** is written on the gift by hand. IDs SHALL be 4 characters from `abcdefghjkmnprstvwxyz348`, and every new ID SHALL differ from every existing public and box ID in at least 2 positions. Matching SHALL be case-insensitive, and box IDs SHALL be presented in capitals.

#### Scenario: One wrong character finds nothing
- **WHEN** the admin looks up a box ID with one character wrong
- **THEN** the server responds 404 and returns no other gift

### Requirement: Admin-only tag batches and tag URLs
The admin (user 1) SHALL be able to generate a batch of public IDs (default 80, at most 200) and list all of them with their tag URLs `https://xmas.branam.us/g/<publicId>`, whether each is assigned and whether it is retired.

#### Scenario: Generate a batch
- **WHEN** the admin posts to `/api/xmas/admin/tags` with no count
- **THEN** 80 new public IDs are stored and returned with their URLs

#### Scenario: Non-admin is refused
- **WHEN** a logged-in user other than user 1 calls any `/api/xmas/admin/*` endpoint
- **THEN** the server responds 403, and 401 when not logged in

### Requirement: Delete tags
The admin SHALL be able to delete any tag. Deleting SHALL remove the tag, its gift (box ID, what it is, paper, recipient) and the gift's scans, and SHALL NOT reserve either ID. The admin SHALL also be able to delete all blank tags at once; that SHALL leave retired tags and tags with a gift.

#### Scenario: Delete a tag with a gift
- **WHEN** the admin deletes a tag that has a gift
- **THEN** the tag, gift and scans are gone and the tag's URL behaves like an unknown ID

#### Scenario: Delete all blank tags
- **WHEN** the admin posts to `/api/xmas/admin/tags/delete-blank`
- **THEN** every tag with no gift that is not retired is removed, and the response counts them

### Requirement: Retire a blank tag
The admin SHALL be able to retire ("Not using") a blank tag, and to un-retire it. A retired tag SHALL stay stored, SHALL NOT count or be exported as blank, SHALL NOT be assigned to a gift, and its ID SHALL stay in the collision check so it is never issued again.

#### Scenario: Retire a tag with a gift
- **WHEN** the admin retires, through the tag endpoint, a tag that has a gift
- **THEN** the server responds 409 and nothing changes

#### Scenario: Open a retired tag
- **WHEN** anyone opens a retired tag's URL
- **THEN** a page says the tag isn't in use, and no scan is recorded

### Requirement: Retire a present
The admin SHALL be able to retire a gift and to un-retire it. Retiring SHALL retire the gift's tag (as for a blank tag: the public ID stays reserved and a player scan gets 410) and SHALL keep the gift, its box ID and its scans. A retired gift SHALL NOT be listed to players or in the admin's default Gifts list; the admin SHALL find it, marked retired, under Show retired and by box ID. Un-retiring SHALL restore the gift, its tag and its scans as before. Deleting a retired gift's tag removes everything, as for any tag.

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
The admin SHALL be able to check whether a scanned tag is blank, and bind a blank tag to a new gift. The gift gets a generated box ID, and an optional recipient name, description ("What it is", stored as `note`) and wrapping paper, each of which may be set later.

#### Scenario: New present
- **WHEN** the admin creates a gift for a blank tag
- **THEN** the response contains the new box ID in capitals

#### Scenario: Tag already used
- **WHEN** the admin creates a gift for a tag that has one
- **THEN** the server responds 409 and nothing changes

### Requirement: Remembered wrapping papers
Wrapping paper SHALL be free text, trimmed, at most 100 characters. The admin SHALL be offered the distinct papers on existing gifts, compared ignoring case; a paper matching one on another gift SHALL be stored in that spelling.

#### Scenario: Paper used before
- **WHEN** the admin saves "WHITE SNOWFLAKES" and another gift has "white snowflakes"
- **THEN** the gift gets "white snowflakes" and the list offers it once

### Requirement: Admin list, reassignment and lookup
The admin SHALL be able to list all gifts with box ID, public ID, recipient, note, paper and every scan (who and when), change or clear a gift's recipient, note or paper, and look a gift up by box ID. Reassignment SHALL NOT change either ID.

#### Scenario: Reassign
- **WHEN** the admin changes a gift's recipient
- **THEN** the recipient changes and the note, paper, box ID and public ID do not

### Requirement: The family
The family SHALL be every member of the group named "Branams" (matched ignoring case; "Branam" is accepted too) except user 1, named by display name (or the start of the email when there is none). An admin-only API SHALL return it. If several groups match, one created by user 1 wins. A gift's recipient SHALL be stored as a name string, and existing ones SHALL keep showing whether or not they match a member.

#### Scenario: Group members
- **WHEN** the admin opens a gift form, the Gifts list person filter or the view-as picker
- **THEN** it offers the group's members, not including the admin

#### Scenario: No family group
- **WHEN** no group has a matching name
- **THEN** the admin screens say there is no group named "Branams" instead of showing an empty list

### Requirement: Admin Gifts list filter
The admin's Gifts list SHALL offer a person filter and a text filter, both applied to the list already loaded (no server query). The person filter SHALL default to All and offer each family member, any other recipient already on a gift, and No recipient. The text filter SHALL be a case-insensitive substring match over a gift's box ID, public ID, note ("What it is"), paper and recipient, applied as the admin types. Both SHALL combine.

#### Scenario: Pick a person
- **WHEN** the admin picks Judah in the person filter
- **THEN** only gifts for Judah are listed, and picking All lists every gift again

#### Scenario: Gifts with no recipient
- **WHEN** the admin picks No recipient
- **THEN** only gifts with no recipient are listed

#### Scenario: Text search
- **WHEN** the admin types part of a box ID, public ID, what it is, paper or recipient, in any case
- **THEN** only gifts containing that text are listed, and a search matching none says "No gifts match."

#### Scenario: Both filters
- **WHEN** a person and text are both chosen
- **THEN** only gifts meeting both are listed

### Requirement: Admin screens
The `client-xmas` app SHALL give the admin, on a phone, screens to generate a batch of tag IDs and copy or download their URLs as plain text or CSV, to retire or delete tags, to record and edit what each gift is, its wrapping paper and its recipient, to delete a gift's tag from its page or edit form, and to list all gifts and look one up by box ID. Any other user SHALL see only the player screens.

#### Scenario: Scan a blank tag
- **WHEN** the admin opens `/g/<publicId>` for an unassigned tag and taps New present
- **THEN** the gift is created, its box ID is shown large above the gift form: What it is, wrapping paper (a drop-down of papers used before, or a new one typed), and an optional recipient button for each family member (and for the gift's current recipient if not one of them), saved together

#### Scenario: New present from a typed tag
- **WHEN** the admin taps New present on the Gifts page and types a tag ID, or a full `https://xmas.branam.us/g/<id>` URL, in any case and with spaces trimmed
- **THEN** a known tag opens `/g/<id>` (lower-case), where a blank tag offers New present and an assigned tag shows its gift; an unknown ID shows "No such tag" and creates nothing

#### Scenario: Scan an assigned tag
- **WHEN** the admin opens `/g/<publicId>` for an assigned tag
- **THEN** its box ID, What it is, paper and recipient are shown, with an Edit button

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
A logged-in user SHALL be able to record a scan of an assigned tag and list the gifts they have scanned. Every scan SHALL be stored with user, gift and time. Player responses SHALL NOT contain a recipient, note, paper or box ID.

#### Scenario: Scan a gift
- **WHEN** a logged-in user posts a gift's public ID to `/api/xmas/scans`
- **THEN** the scan is recorded and the gift appears in that user's list only

#### Scenario: Blank or unknown tag
- **WHEN** a user posts a public ID that no gift has
- **THEN** the server responds 404 (410 for a retired tag) and records nothing

### Requirement: Player screens
The `client-xmas` app SHALL give a logged-in user other than the admin a gift page at `/g/<publicId>` and a home page listing the gifts they have scanned. Neither SHALL show a public ID, box ID, recipient, note or paper, or any admin option. Gifts SHALL be told apart by a number given in the order the user first scanned them, with times in US Eastern.

#### Scenario: Scan a gift's tag
- **WHEN** a player opens a gift's tag URL
- **THEN** the scan is recorded once for that visit and a placeholder gift page says the gift is on their list

#### Scenario: Scan a tag with no gift
- **WHEN** a player opens `/g/<publicId>` for an unassigned, unknown or deleted tag
- **THEN** a "Not a gift yet" page is shown and nothing is recorded

#### Scenario: Scan before signing in
- **WHEN** a logged-out user opens a tag URL and signs in
- **THEN** they arrive at that tag's page

#### Scenario: Scan again
- **WHEN** a player scans a gift they found earlier
- **THEN** it is listed once, with the same number, its first scan time and its last scan time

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

