/** One line of a set of Rudy's taunts. */
export const pickLine = (lines: string[], random = Math.random) => lines[Math.floor(random() * lines.length)]
