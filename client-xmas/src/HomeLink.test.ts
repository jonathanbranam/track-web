import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import HomeLink from './HomeLink'

const render = (className?: string) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomeLink, className ? { className } : {})))

describe('HomeLink', () => {
  it('links to the home page and is labelled Home', () => {
    const html = render()
    expect(html).toContain('href="/"')
    expect(html).toContain('>Home</a>')
  })

  it('takes the caller\'s class', () => {
    expect(render('text-violet-400 underline')).toContain('class="text-violet-400 underline"')
  })
})
