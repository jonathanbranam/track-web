// Loads the finale story in draft.json into a running server through the admin
// API (docs/xmas/finale-placeholder.md). Run again after editing the text: it
// updates the same games, found by title, and never makes a second set, never
// overwrites a picture, and never touches another game or a switch.
//
//   EMAIL=... PASSWORD=... npx tsx scripts/xmas-finale/load.ts [--api http://localhost:3100]
//
// TOKEN=<admin API token> may be used instead of EMAIL and PASSWORD.
//
// --power-repair FILE and --lamps-repair FILE give other repair animations than
// the committed tv-power-fixed.svg and tv-lamps-fixed.svg; like a picture, one
// already there is never replaced.
//
// --dry-run only says what it would do.
// Production is run by the human only: --production, a dry run unless --write.
import { load } from './run'

load(process.argv.slice(2), process.env).catch((err: Error) => {
  console.error(err.message)
  process.exit(1)
})
