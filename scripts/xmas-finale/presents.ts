// Sets up the presents at the end of the finale (docs/xmas/finale-placeholder.md,
// "Presents at the end"): a story puzzle only the admin marks, a clue of kind gift
// for each present, and the puzzle set on "Memory modules". Run load.ts first. A
// dry run unless --write; production needs --production.
//
//   EMAIL=... PASSWORD=... npx tsx scripts/xmas-finale/presents.ts --presents <file.json> \
//     [--api http://localhost:3100] [--production] [--write]
//
// TOKEN=<admin API token> may be used instead of EMAIL and PASSWORD. The file:
//
//   { "puzzle": "Finale", "presents": [{ "player": "Sam", "gift": 1, "box": "ABCD", "paper": "red" }] }
//
// "gift" is the gift's id (the admin's /gifts/<id>). A present may also have
// "recipient", the recipient text its gift must have; without it, that is the
// player's name. The real list is not committed.
import { presents } from './presentsRun'

presents(process.argv.slice(2), process.env).catch((err: Error) => {
  console.error(err.message)
  process.exit(1)
})
