---
id: tw-cje9
title: "Xmas papers: always offer the canonical paper list, all names lowercase"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T20:49:21Z
---

## The ask

The human, 2026-12-06 ~3:40 PM ET (verbatim):

> i want to add to the papers - support this canoncial list of papers in addition to what is currently on the site. I prefer lowercase for all

The canonical list (from the notes aide, the human's notes `area/family/gifts/Wrapping Paper.md`, 2026-12-06):

1. mario santa
2. pastel trees
3. colored snowflakes
4. snowman
5. red snowflakes
6. gold snowflakes
7. green grid
8. brown pines
9. green trees

What to do:

- The paper dropdown (`PaperField`, `GET` papers, `listPapers` in `src/repositories/sqlite/xmas.repository.ts`) always offers these nine, plus any other paper already on a gift. One list, sorted A-Z, no duplicates.
- Lowercase everywhere: save every paper lowercased (trimmed, inner spaces collapsed), and add a migration that lowercases the papers already stored. Matching an existing name ignores case, as now. "Red Snowflakes" typed or imported becomes "red snowflakes".
- Keep the list in one constant on the server, easy to extend; more papers may be added later. Typing a new name still works as today.
- The JSON import goes through the same lowercasing.
- Tests: the canonical list shows with no gifts; it merges with used papers without duplicates; a mixed-case save is stored lowercase; the migration lowercases existing rows.
- If the paper list endpoint's shape in `openapi.yaml` changes, update it.
