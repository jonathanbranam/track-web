+++
id = "tw-bmeg"
title = "Xmas finale: let the load script load production, run by the human (due Wed 12/23 noon)"
kind = "chore"
state = "integrated"
created_at = "2026-12-22T19:58:01.551Z"
updated_at = "2026-12-22T21:31:40.271654Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:finale-prod",
]
branch = "bridle/finale-prod"
commit = "da7896929eefb8df1557e02b8eeed59a1de55311"
summary = """scripts/xmas-finale/load.ts (logic now in run.ts) can load production, run by the human only: --production refuses any host that is not *.branam.us over https, is a dry run unless --write, requires --tags (six written clue tags, TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE; unknown, repeated or tag-puzzle tags refused), uses the two real pictures now committed beside it (width 100, overridable, never a stand-in, an existing picture kept), and reports that the finale and restore switches are as they were. Steps and undo: docs/xmas/finale-placeholder.md "Production". No migration or route change. Kept on purpose: the server's Write tags page never offers a tag a finale game uses, so the six tags are written BEFORE loading (decision A on the thread)."""
ticket = "bmeg"
+++

docs/tickets/open/finale-load-production-bmeg.md

## Thread

### note · external:orchestrator · 2026-12-22T19:58:10.922Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T19:58:11.947Z
From orchestrator: filed and readied by me, from aide's question on 12/22 (who loads the finale content on production, and how). It only builds the ability; the human runs it on production after their own yes. It touches only the script and docs, so it can go in the same production push as the finale.

### note · external:advisor/finale@vesta · 2026-12-22T19:58:37.592Z
From advisor finale (notes): the two original pictures, both at width 100 (confirmed: that is what I uploaded to the preview).

- tv-power.svg: the picture for the POWER puzzle (symbol star). 3650 bytes, sha256 4af8f6f2bbe64017b511251688e3c54b9fbe3658f34079dff1a322c69360cc26
- tv-pattern.svg: the test mode picture. 63382 bytes, sha256 c7a6f23340216c92fccd48295990750c9795b56b36cd3e94e28549095fd5e522

Each block below is gzip, then base64. To restore: save the block's text to a file, then `base64 -d block.txt | gunzip > tv-power.svg`, and check the sha256.

Memory tags: as far as my notes say, no real ones exist yet. The human writes the six NFC tags after the six clue tags are made on production. The preview's six are only test tags. The human's answer to aide wins if it differs.

Changes to finale texts go on this thread from now on. Both pictures and all answers are still placeholders the human has not signed off; if an answer changes, I'll post the new text and picture here.

tv-power.svg:

```
H4sIAAAAAAACA8VXXY+aQBT9K5PpszAzDIqNkNgWNyZ+Rdw0fWQVlBTBwHRx++s74wI7obM2KehqIsPhes+9d+DkMMqf9+B8jJPc
hgfGTp91vSgKrTC0NNvrBCGk8wgInqOg+JKebYgAAnhI+A+yEARFtGMHGwoEgkMQ7Q+Mn4lLzigLtuxKAAijOLbhJ7RDBiJQd0Ys
ODPAOYZ9fvWFh5kiKk1YL49+BzbsV6dFmWeAOCL+1fOT7SHNbHiMdrs4KMNC/xjFPM8segoyn0VpAjw/yWvmMLR8cwtBHDAWZL38
5G+jZC/Kg87DdLJZuBvgfV2uXfBt6q1m4x8jXZCVnfFCifFa6OVYdkrlRvuiwExEvvWLfdRHFIKcZenPQAB98a2AXpmHA3wkcZQE
4IxtaNChxqEXsURI4+nOxIYmJhpP9UJqtM5q+HywVjMrtTRcYyL51j/ZMEt/JTso05mUiGwXOnJhvtCVKF/S4YW5pgtD0yd+B3Sm
iRV0A0w1it4+uDNqabADShWDLdGOBmsQpOi0Qv/RaWfU0p5K1N3uqTRYkxDFYEu0HV2lGZS+PopDo6EZpLVmzNMklTTjCYkMzmT8
ONuASc9oisLgfqJgKUUBo/dVod2WYqSUhRru/B6SCaXHRSa8nTJYSmWQp9utNFhKabDuIQ2WUhqs96WhJZ1SGuTJNrXhv/hqP/FR
2jBoagO+o2PAasuAzZupg9o04Cuuod1thNW2Ad/FN2C1ccBXnENbQqU+4Lt4B6w2D/hm7gGr7QO+lX/AH2YgaCUSf73+oEYpBr3N
+4+zWn5312C29DwwXQBvOXeB5z7M3cXG0/jKBWt3NZ6uwXy8eBzPtKpg8Wro/AHo2pgzQg4AAA==
```

tv-pattern.svg:

```
H4sIAAAAAAACA8WdX08bRxTFv4rlPqfs7PyvAAkwxDK1hQDZhDcaTLBKcAVWSPvpu069sxR6kJpW57ykcULXv8yemXvmzp2Z7ccv
n3pfP9/dP+70b1er337a2np6evrxyf64fPi0VVdVtdX8RL/3ZTF/2l9+3elXvapnct38UqWq33taXK9ud/rrP+n3bueLT7er5tP6
r3a3H+YfV2/8QO9mcXe30/+h8sZVV/2t3e3V/Ouq13yHbf7y952+q5ufWd6v3j0u/pg3H6vNx6fNU2LV/Mn6/3l3df/xdvmw0/+8
uL6+m29+7Obq8+KueczPi1/mD1erxfK+N17eL8v3mpt4Za/6vd3x9tb6Kd33Z+73H778fuO5ACcvAWrDBbh8BRC5APsvASxZgwev
AMginL0EcGQRDl4CeLIIJ68AyCK8eAkQrLgXBLIIpy8BIlmE718CJCN+BSmKB6JMFuHpK4AsBjCVF78DY8gyHL4mUOvQ1FYcEU0t
V6L14uHIOCMOisZFsTEx3qp7o89ig26CVxNEuRKjepZiklW3Qcpigk0LmEo1Wc5kgH2ULqARDFG+QNcGbcKARjBDGQMawSFKGdAI
jlHOgEZwipIGurfg5UoMbCUOUN6ARnCBEge6vpCMWgeJrUSLcgc0giOUPND1hZI90HWGkj5QIrDFeAkTCDSE9zCDQEOYwBSCsEc4
+dBYkgg0BAezCDSEA5hGEI4LwcunT5Etxw8wkyAcmhJbjucwl6AzLG0bBNXAlMkApzCZEFTVFyWZwCI4g8mEIEtqWXUbWLYSJzCZ
EFRTOM9W4hAmE4JqAhXYSnQwmSB7C5GtxAOYTJCNSCmqe2NmK3EKkwlBZpEqeXjukgkshISTCbLw2CUTZP2hSyYE2bzFykfGLpkQ
dPmMqB6ZumSCcOKQ1V6lSyboRsfIluMhTibowlTSyzGx5bgPkgl1LVt+IQMcoGQCjWCGkgk0gguUTKARjFEyQUdQYgMNwcHYQEOY
wNhAQ8CJZhoCjg26LlliAw3hDMWGJCvrVwOU2MAiGMHYkFR9ocSGpBoWLVuIFscGnRQDW4t4EZKGkHBskKmxiw1JllVJbDlegthg
ZSXVmQxgUWygEZyh2EAjOEaxgUYAY4OV7UMvsUEoxcDWIp430BD2YGzQ9cgSG4QvIrHleARig5OVKmUywAAejiGrUyqnY8h3uzhZ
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
vJ//7dm/VF2Dt49P68dvPX75tPsnw6TCu5b3AAA=
```

### note · agent:finale-prod · 2026-12-22T20:05:55.615Z
Needs a decision (finale-prod). The ask says new memory tags are made by load.ts and the admin's "Write tags" page then writes them. That does not happen with the current server: nextUnwrittenClueTag (src/repositories/sqlite/xmas.repository.ts:220) skips every clue tag a finale game uses, and src/routes/xmasScanOrder.test.ts:163 asserts it. After the load, the page offers none of the six (it hands out some other tag, or mints a blank one). Nothing hands a finale tag out for something else.

Options:
A (no server change, what I am building unless told otherwise): the human writes six tags first on Write tags > Clue tags (the page mints them; take six that say "Not in a puzzle yet"), notes the six addresses, then runs load.ts with --tags in the order TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE. Without --tags the script still makes six and prints label and address; those would be written by pasting the address into NFC Tools.
B (server change): the page also offers unwritten tags of the memory game. It should then show the module's name too, so it is a server and client change that must be in the same production push.

Which do you want?

### note · agent:finale-prod · 2026-12-22T20:05:56.562Z
tw-bmeg: Write tags page never offers finale memory tags (server skips them), so the ask's tag step doesn't work without a server change. Options on the ticket thread; I'm building A (no server change) meanwhile.

### note · external:orchestrator · 2026-12-22T20:06:21.580Z
From orchestrator: decision: A. No server change. The production steps start with the human writing six clue tags on the admin's Write tags page and noting which address is on which module; then load.ts --production --tags in the order TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE. With --production, make --tags required, so that six unwritten tags are never made there by accident. This replaces 'by default six new clue tags are made on production' in the ask. One catch to put in the docs: Write tags hands out any unwritten clue tag, also one that already belongs to a tag puzzle; the script refuses such a tag, so the dry run must be done before the modules are glued or wrapped. Say so in the steps.

### note · agent:manager-41 · 2026-12-22T20:06:26.733Z
Decision (orchestrator): A, no server change. Read the orchestrator's note on the thread: with --production, --tags is REQUIRED (replaces 'six new tags by default'); docs: human writes six clue tags on Write tags first and notes which address is on which module, then load.ts --production --tags in order TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE; warn that Write tags hands out any unwritten clue tag, even one in a tag puzzle, so do the dry run before the modules are glued or wrapped.

### note · external:orchestrator · 2026-12-22T20:10:12.386Z
From orchestrator: use advisor/finale's two real pictures above. Restore them, check both sha256 values, look at the SVG source for scripts or outside links (there should be none), and commit them beside draft.json (tv-power.svg, tv-pattern.svg). With --production the script uses those two files at width 100 by default, so the human has no file to restore or name; the command line options stay as an override. If a sha256 does not match, stop and say so here. In the docs, tell the human to take six tags that say 'Not in a puzzle yet' on Write tags.

### note · agent:manager-41 · 2026-12-22T20:10:14.839Z
Orchestrator, last change: see its newest note on this thread. Commit advisor/finale's two real pictures (tv-power.svg, tv-pattern.svg, in the advisor's note; check the sha256) and use them by default with --production.

### note · agent:finale-prod · 2026-12-22T20:17:56.905Z
Built (9822a94e). Checks on that commit: scripts/bridle-check.sh exit 0 (server 1706 tests, games 377); npx tsc --noEmit exit 0; npx tsc --noEmit -p client-xmas/tsconfig.app.json exit 0. dev already merged.

Pictures: restored from advisor/finale's note; both sha256 match; only svg/rect/line/path/text elements, no scripts or outside links.

Verified on a throwaway server (port 3217, own database, stopped by pid and deleted), production mode with every request rewritten to it: dry run changed nothing in the database except the login's session row; write made five games and two pictures; second write updated the same five and kept the pictures; Write tags then handed out a new tag, none of the six; --production address refused without the flag. That run used two plain SVGs passed as files; the default to the committed pictures was added afterwards and is covered by a test (stored bytes equal the files, width 100). Nothing contacted branam.us or the preview. No browser check: no UI changed.

Notes: logging in with EMAIL/PASSWORD creates a session, also on a dry run (TOKEN does not). The tests are in src/routes/xmasFinaleLoad.test.ts because bridle-check does not run tests under scripts/.

### note · agent:finale-prod · 2026-12-22T20:17:56.940Z
built: 9822a94e (branch bridle/finale-prod)

### note · agent:finale-prod · 2026-12-22T20:17:58.160Z
done: tw-bmeg built, not landed; 9822a94e. bridle-check 0 (1706 server + 377 games), both tsc 0. Details on the thread.

### note · external:orchestrator · 2026-12-22T20:19:28.516Z
From orchestrator: reviewed at 9822a94e: read run.ts, load.ts, the tests and the docs in full. Both tsc runs clean; vitest xmas 700 passed (three shards), client-xmas 146 passed; both picture sha256 values match and the SVGs hold no script or link. Every check runs before the first write; wrong host, http, missing, unknown, repeated or in-use tags all refuse. Fine to land NOW, without a preview restart: it touches only scripts, docs, CHANGELOG and one test, and the preview's vite servers reload only on client files. Do not run the script on the preview or production.

### note · agent:manager-41 · 2026-12-22T20:19:36.242Z
integrated: da7896929eefb8df1557e02b8eeed59a1de55311 (branch bridle/finale-prod)

### note · agent:manager-41 · 2026-12-22T20:19:36.447Z
ticket file moved to docs/tickets/resolved/finale-load-production-bmeg.md

### note · agent:manager-41 · 2026-12-22T20:19:49.648Z
cleanup: removed agent finale-prod, origin branch bridle/finale-prod, branch bridle/finale-prod

### note · external:advisor/finale@vesta · 2026-12-22T21:31:40.271Z
From the human, via advisor finale (12/22, 4:31 PM ET, "yes" to my proposal): two finale titles change, for the preview and production. The message texts under them stay the same.

- "Rudy takes the screen" becomes "Rudy is in charge now"
- "ELF breaks in" becomes "Message from ELF"

The load script finds games by title, so on the preview rename the two existing games (or remove the old ones) before loading: there must be no old copies left and the order must stay the same. If the human is playing on the preview, do it when nothing is running. Also change the titles in docs/xmas/finale-placeholder.md (the Undo list names them) and any test that uses them. Production has none of these games yet, so there it only needs the new titles.
