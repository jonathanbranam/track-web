// The one definition of when two email addresses are the same, written as SQL so
// that the unique index (migration 0051) and every lookup agree. Case is ignored
// for all domains. For gmail.com and googlemail.com only, dots and anything from
// `+` in the local part are ignored too; the two domains are not treated as one.
//
// Changing this expression needs a new migration that rebuilds the index.
export function normalizedEmailSql(value: string): string {
  const email = `lower(trim(${value}))`
  const local = `substr(${email}, 1, instr(${email}, '@') - 1)`
  const domain = `substr(${email}, instr(${email}, '@'))`
  const gmailLocal = `replace(substr(${local}, 1, instr(${local} || '+', '+') - 1), '.', '')`
  return `CASE WHEN ${domain} IN ('@gmail.com', '@googlemail.com') THEN ${gmailLocal} || ${domain} ELSE ${email} END`
}
