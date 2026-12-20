import { Link, useLocation } from 'react-router-dom'
import { findNav, NAV } from './nav'

const tab = (on: boolean) => `whitespace-nowrap px-2 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm ${on ? 'text-white font-semibold border-b-2 border-green-400' : 'text-gray-400'}`

/** Six group tabs, and the chosen group's pages under them. On a phone the text is smaller and a row wraps rather than scrolling. */
export default function AdminRibbon() {
  const { pathname } = useLocation()
  const here = findNav(pathname)
  const group = here?.group

  return (
    <div className="border-b border-gray-700">
      <nav aria-label="Groups" className="flex flex-wrap px-2">
        {NAV.map((g) => (
          <Link key={g.label} to={g.pages[0].to} aria-current={g === group ? 'true' : undefined} className={tab(g === group)}>
            {g.label}
          </Link>
        ))}
      </nav>
      {group && (
        <nav aria-label={`${group.label} pages`} className="flex flex-wrap px-2 bg-gray-800">
          {group.pages.map((p) => (
            <Link key={p.to} to={p.to} aria-current={p === here?.page ? 'page' : undefined} className={tab(p === here?.page)}>
              {p.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  )
}
