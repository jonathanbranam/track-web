import { useLayoutEffect, useRef } from 'react'
import { fitClues, largestFit } from './logic'

// Runs after every render and when the window changes size.
export function useMeasured<T extends HTMLElement>(measure: (element: T) => void) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const run = () => {
      if (ref.current) measure(ref.current)
    }
    run()
    window.addEventListener('resize', run)
    return () => window.removeEventListener('resize', run)
  })
  return ref
}

/**
 * Sizes the rows of a screen's boxes to fill them: --grow for the text, then
 * --gap for the space between rows, the same in every box. Nothing marked
 * .tv-fit may be cut short that was whole at the smallest size. Rows marked
 * data-trim are left off from the last while they don't fit even then, and a
 * .tv-more line, if there is one, says how many.
 */
export function useFilledRows(min: number, max: number) {
  return useMeasured<HTMLDivElement>((screen) => {
    const boxes = [...screen.querySelectorAll<HTMLElement>('.tv-box')]
    if (screen.classList.contains('tv-box')) boxes.push(screen)
    const marked = [...screen.querySelectorAll<HTMLElement>('.tv-fit')]
    const cutShort = () => marked.filter((e) => e.scrollWidth > e.clientWidth).length
    const set = (name: string, value: number) => screen.style.setProperty(name, String(value))
    set('--gap', 0)
    set('--grow', min)
    const rows = [...screen.querySelectorAll<HTMLElement>('[data-trim]')]
    rows.forEach((row) => (row.style.display = ''))
    const more = screen.querySelector<HTMLElement>('.tv-more')
    if (more) more.style.display = 'none'
    for (let i = rows.length - 1; i > 0 && boxes.some((b) => b.scrollHeight > b.clientHeight); i--) {
      rows[i].style.display = 'none'
      if (more) {
        more.textContent = `and ${rows.length - i} more`
        more.style.display = ''
      }
    }
    const before = cutShort()
    // A table of unbroken words can also grow too wide for its box, inside the padding.
    const wide = () =>
      [...screen.querySelectorAll('.tv-records')].some((t) => {
        const { paddingLeft, paddingRight } = getComputedStyle(t.parentElement!)
        return t.scrollWidth > Math.ceil(t.parentElement!.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight))
      })
    const fits = () => cutShort() <= before && !wide() && boxes.every((b) => b.scrollHeight <= b.clientHeight)
    const tryOut = (name: string) => (value: number) => {
      set(name, value)
      return fits()
    }
    set('--grow', largestFit(min, max, tryOut('--grow')))
    set('--gap', largestFit(0, 1, tryOut('--gap')))
  })
}

/** Shows whole clue texts in the room there is, newest first. */
export function useFittedClues() {
  return useMeasured<HTMLDivElement>((list) => {
    const texts = [...list.querySelectorAll<HTMLElement>('.tv-clue')]
    const show = (shown: number, scale: number) => {
      list.style.fontSize = `${scale}em`
      texts.forEach((text, i) => {
        text.style.display = i < shown ? '' : 'none'
        text.style.removeProperty('-webkit-line-clamp')
        text.classList.remove('tv-clue-cut')
      })
    }
    const { shown, scale, cut } = fitClues(texts.length, (n, s) => {
      show(n, s)
      return list.scrollHeight <= list.clientHeight
    })
    show(shown, scale)
    if (cut) {
      const lines = Math.floor(list.clientHeight / parseFloat(getComputedStyle(texts[0]).lineHeight))
      texts[0].classList.add('tv-clue-cut')
      texts[0].style.setProperty('-webkit-line-clamp', String(Math.max(1, lines - 1)))
    }
  })
}
