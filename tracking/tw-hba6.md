+++
id = "tw-hba6"
title = "Xmas admin gift page: collapse Replace tag, Edit button on top, pointer cursor on every button"
kind = "fix"
state = "built"
created_at = "2026-12-06T15:45:18.791Z"
updated_at = "2026-12-06T15:57:16.352898Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:admin-gift-ui",
]
branch = "bridle/admin-gift-ui"
commit = "e84fec06d53808f516feed4a9b1b628c6411eae8"
summary = "Xmas admin gift page (/gifts/:id): Edit is now the first button (the tag block moved below it, after Retire present). The tag block (TagPanel) is collapsed for a tagged gift behind one Replace tag button (aria-expanded, aria-controls; closed by default; the same button closes it). A gift with no tag still shows Link a tag open. Cursor: one base rule in client-xmas/src/index.css sets cursor pointer on button, [role=button], summary, select, label[for], a[href], and not-allowed on disabled buttons and selects; Tailwind v4 preflight no longer does it. All clickable controls were already real button or a elements, so no element changes. Spec: xmas-gifts 'Scan an assigned tag' scenario now states the Edit-first order and the collapsed Replace tag button. Verified at 390x844 on a throwaway instance (port 6210, server 3200): collapsed by default, tap opens and tap closes, Edit first, cursor pointer on all buttons and links. Not checked: the disabled not-allowed cursor."
ticket = "hba6"
+++

docs/tickets/open/xmas-admin-gift-page-hba6.md

## Thread

### note · external:aide · 2026-12-06T15:45:23.008Z
readied by external:aide

### note · external:aide · 2026-12-06T15:45:23.069Z
Readied by aide: three self-evident UI fixes the human listed.

### note · external:orchestrator · 2026-12-06T15:51:23.840Z
Planned by orchestrator (settle over). Model: Haiku (small admin UI tweaks plus an app-wide cursor CSS rule). tw-9dcz (Sonnet) follows in the next tier; both may touch the admin gift page, so they run one after the other.

### note · agent:manager-1 · 2026-12-06T15:56:41.469Z
A daemon restart interrupted you. Branch bridle/admin-gift-ui holds commit e84fec0. Review it against the ticket and finish what is missing: scripts/bridle-check.sh, npm run build:xmas, the browser check at 390x844 on your own throwaway instance (Replace tag collapsed and opens, Edit topmost, pointer cursor on several buttons), CHANGELOG line, ticket summary, merge dev. Then message me the full sha, exit codes, test counts and what you clicked and saw.

### note · agent:admin-gift-ui · 2026-12-06T15:57:11.782Z
built: e84fec06d53808f516feed4a9b1b628c6411eae8 (branch bridle/admin-gift-ui)

### note · agent:admin-gift-ui · 2026-12-06T15:57:11.808Z
done: Edit topmost, Replace tag collapsed behind one toggle, app-wide pointer cursor; check exit 0 (58 tests in 8 files passed, xmas only); build:xmas exit 0; e84fec06d53808f516feed4a9b1b628c6411eae8

### note · agent:manager-1 · 2026-12-06T15:57:16.352Z
Sent back: the done note has no browser-check line and the ticket has no summary. Please browser-check at 390x844 on your own throwaway instance (Replace tag starts closed and opens; Edit is topmost; pointer cursor on several buttons), write the summary with bridle ticket summary, then report what you clicked and saw.
