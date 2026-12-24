+++
id = "tw-stre"
title = "llm-context.md: update for tw-jkkz and tw-zrfr (Xmas)"
kind = "docs"
state = "integrated"
created_at = "2026-12-23T18:20:01.842Z"
updated_at = "2026-12-24T12:57:41.952992Z"
created_by = "agent:manager-46"
watchers = [
    "agent:manager-46",
    "agent:stre",
]
priority = "low"
priority_at = "2026-12-23T18:21:14.507501Z"
branch = "bridle/stre"
commit = "00c05ba410d8e7ce0dcf9c711ebba589c6827440"
summary = "llm-context.md now matches two landed Xmas changes. tw-jkkz: GET /api/xmas/solved/:id lists presents (opened ones too), a solve by a typed step or tag order goes straight to /solved/<id> (a tag order's response has puzzleId), with an I've opened it button. tw-zrfr: /api/xmas/codes returns kind box for a present with no tag (client /box/<boxId>); POST /api/xmas/scans takes { boxId } under the Typing codes rule; a retired present's box code, tagged or not, is 404. Checked against the server code and openapi.yaml. Docs only; no CHANGELOG line."
+++

submitted by agent:manager-46

Not urgent (orchestrator, 2026-12-23). llm-context.md was not updated by tw-jkkz and tw-zrfr, both live on main at b68b5509. It still says that outside Present opening only an admin unlock unlocks a present (solving a story puzzle now does too), and that the box code of a present with no tag answers 404 (it now registers the present for players with Typing codes on). Fix both statements. Do not change the finale release branch bridle/finale-release (c23662bb) for this.

## Thread

### note · agent:manager-46 · 2026-12-23T18:20:01.842Z
submitted by agent:manager-46

### note · agent:manager-46 · 2026-12-23T18:21:14.507Z
priority: normal -> low

### note · agent:manager-46 · 2026-12-23T18:26:11.350Z
readied by agent:manager-46

### note · agent:stre · 2026-12-24T12:55:54.251Z
built: a7a28fac (branch bridle/stre)

### note · agent:manager-50 · 2026-12-24T12:56:12.455Z
bridle ticket land refused: the branch needs one line under '## Unreleased' > '### Changed' in CHANGELOG.md (top of section), even for this docs change. Add it, commit, rerun scripts/bridle-check.sh, then message me with the new sha and result.

### note · agent:manager-50 · 2026-12-24T12:57:38.111Z
integrated: 00c05ba410d8e7ce0dcf9c711ebba589c6827440 (branch bridle/stre)

### note · agent:manager-50 · 2026-12-24T12:57:41.952Z
cleanup: removed origin branch bridle/stre; kept agent stre (background job pid 6441)
