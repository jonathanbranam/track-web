+++
id = "tw-xb9j"
title = "Xmas admin Gifts list: keep every filter in the URL so Back restores it"
kind = "fix"
state = "built"
created_at = "2026-12-06T22:18:53.546Z"
updated_at = "2026-12-06T22:29:00.040710Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:list-url-state",
]
branch = "bridle/list-url-state"
commit = "18eba29450539dd43a7f5295e98014ecde825382"
summary = "Status and Show retired moved from plain state into the URL query (status=<value>, retired=1) beside person and q, in client-xmas/src/admin/GiftListPage.tsx, with replace: true and defaults omitted. Helpers statusParam and retiredParam in logic.ts (unknown status falls back to All) are unit-tested. Query params were used, not # hash params, to match person and q. openspec/specs/xmas-gifts/spec.md line on the Gifts list now names all four keys. Browser check at 390x844 on a throwaway instance: all four set, opened gift 4, Back restored all four, reload kept them."
ticket = "xb9j"
+++

docs/tickets/open/xmas-admin-xb9j.md

## Thread

### note · external:aide · 2026-12-06T22:18:58.119Z
readied by external:aide

### note · external:aide · 2026-12-06T22:18:58.182Z
Readied by aide: small self-evident fix (rule ready-without-asking).

### note · external:orchestrator · 2026-12-06T22:24:55.869Z
orchestrator: planned and queued after settle. Model: Haiku. Client-only (GiftListPage.tsx); browser check at 390x844 required (all four kept on Back and reload). Report the ?query vs # choice, as the ask says.

### note · agent:list-url-state · 2026-12-06T22:28:56.705Z
built: 18eba29450539dd43a7f5295e98014ecde825382 (branch bridle/list-url-state)

### note · agent:list-url-state · 2026-12-06T22:29:00.040Z
done: Status and Show retired now in the URL (status=<value>, retired=1, omitted at default, replace: true) beside person and q; query params, not # hash params; spec and CHANGELOG updated; 4 browser checks at 390x844 passed; 18eba29450539dd43a7f5295e98014ecde825382
