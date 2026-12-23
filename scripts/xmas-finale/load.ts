// Loads the finale story in draft.json into a running server through the admin
// API (docs/xmas/finale-placeholder.md). Run again after editing the text: it
// updates the same games, found by title, and never makes a second set, never
// overwrites a picture (unless --replace), and never touches another game or a
// switch.
//
//   EMAIL=... PASSWORD=... npx tsx scripts/xmas-finale/load.ts [--api http://localhost:3100]
//
// TOKEN=<admin API token> may be used instead of EMAIL and PASSWORD.
//
// Each puzzle's picture and repair animation are the files beside this script
// named by its system: tv-<system>.svg and tv-<system>-fixed.svg (power, lamps,
// sound, wiring, selftest, display, mechanical); the test pattern is
// tv-pattern.svg. A missing file is only reported. --power-picture,
// --lamps-picture and --test-picture (each with its -width) and --power-repair,
// --lamps-repair give other files. One already there is not replaced, unless
// --replace is given: then a picture or repair animation that differs from its
// file (or width) is replaced, a game that is already the same is not written,
// and it says which is which. --replace refuses, before writing anything, if any
// finale game has been started, skipped or finished.
//
// --dry-run only says what it would do.
// Production is run by the human only: --production, a dry run unless --write.
import { load } from './run'

load(process.argv.slice(2), process.env).catch((err: Error) => {
  console.error(err.message)
  process.exit(1)
})
