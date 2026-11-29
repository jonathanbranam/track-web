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
The admin (user 1) SHALL be able to generate a batch of public IDs (default 80, at most 200) and list all of them with their tag URLs `https://xmas.branam.us/g/<publicId>` and whether each is assigned.

#### Scenario: Generate a batch
- **WHEN** the admin posts to `/api/xmas/admin/tags` with no count
- **THEN** 80 new public IDs are stored and returned with their URLs

#### Scenario: Non-admin is refused
- **WHEN** a logged-in user other than user 1 calls any `/api/xmas/admin/*` endpoint
- **THEN** the server responds 403, and 401 when not logged in

### Requirement: Assign a blank tag to a new gift
The admin SHALL be able to check whether a scanned tag is blank, and bind a blank tag to a new gift. The gift gets a generated box ID, and an optional recipient name and note, either of which may be set later.

#### Scenario: New present
- **WHEN** the admin creates a gift for a blank tag
- **THEN** the response contains the new box ID in capitals

#### Scenario: Tag already used
- **WHEN** the admin creates a gift for a tag that has one
- **THEN** the server responds 409 and nothing changes

### Requirement: Admin list, reassignment and lookup
The admin SHALL be able to list all gifts with box ID, public ID, recipient, note and every scan (who and when), change a gift's recipient or note, and look a gift up by box ID. Reassignment SHALL NOT change either ID.

#### Scenario: Reassign
- **WHEN** the admin changes a gift's recipient
- **THEN** the recipient changes and the note, box ID and public ID do not

### Requirement: Admin screens
The `client-xmas` app SHALL give the admin, on a phone, screens to generate a batch of tag IDs and copy or download their URLs as plain text or CSV, to assign or reassign the gift of a scanned tag, and to list all gifts and look one up by box ID. Any other user SHALL see only the player screens.

#### Scenario: Scan a blank tag
- **WHEN** the admin opens `/g/<publicId>` for an unassigned tag and taps New present
- **THEN** the gift is created, its box ID is shown large, and there is a button for each of Tiffany, Judah, Sam, Zeal, Esther and Josiah and an optional note

#### Scenario: New present from a typed tag
- **WHEN** the admin taps New present on the Gifts page and types a tag ID, or a full `https://xmas.branam.us/g/<id>` URL, in any case and with spaces trimmed
- **THEN** a known tag opens `/g/<id>` (lower-case), where a blank tag offers New present and an assigned tag shows its gift; an unknown ID shows "No such tag" and creates nothing

#### Scenario: Scan an assigned tag
- **WHEN** the admin opens `/g/<publicId>` for an assigned tag
- **THEN** its box ID, recipient and note are shown, and tapping a family member reassigns it

#### Scenario: Admin scan
- **WHEN** the admin opens a gift's tag URL
- **THEN** no scan is recorded

#### Scenario: Non-admin
- **WHEN** any other user opens `/`, `/tags` or `/g/<publicId>`
- **THEN** no admin screen is shown

### Requirement: Player scans
A logged-in user SHALL be able to record a scan of an assigned tag and list the gifts they have scanned. Every scan SHALL be stored with user, gift and time. Player responses SHALL NOT contain a recipient, note or box ID.

#### Scenario: Scan a gift
- **WHEN** a logged-in user posts a gift's public ID to `/api/xmas/scans`
- **THEN** the scan is recorded and the gift appears in that user's list only

#### Scenario: Blank or unknown tag
- **WHEN** a user posts a public ID that no gift has
- **THEN** the server responds 404 and records nothing

### Requirement: Player screens
The `client-xmas` app SHALL give a logged-in user other than the admin a gift page at `/g/<publicId>` and a home page listing the gifts they have scanned. Neither SHALL show a public ID, box ID, recipient or note, or any admin option. Gifts SHALL be told apart by a number given in the order the user first scanned them, with times in US Eastern.

#### Scenario: Scan a gift's tag
- **WHEN** a player opens a gift's tag URL
- **THEN** the scan is recorded once for that visit and a placeholder gift page says the gift is on their list

#### Scenario: Scan a tag with no gift
- **WHEN** a player opens `/g/<publicId>` for an unassigned or unknown tag
- **THEN** a "Not a gift yet" page is shown and nothing is recorded

#### Scenario: Scan before signing in
- **WHEN** a logged-out user opens a tag URL and signs in
- **THEN** they arrive at that tag's page

#### Scenario: Scan again
- **WHEN** a player scans a gift they found earlier
- **THEN** it is listed once, with the same number, its first scan time and its last scan time
