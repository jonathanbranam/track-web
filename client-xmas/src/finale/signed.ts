/** A signature ending a line (-RUDY, -ELF) gets a line of its own, so it never breaks after its dash. */
export const signed = (text: string) => text.replace(/[ \t]+(-[A-Z]+)(?=\n|$)/g, '\n$1')
