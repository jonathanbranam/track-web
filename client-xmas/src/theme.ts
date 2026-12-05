import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Color themes of the player screens; the values are in themes.css. */
export const THEMES = [
  { theme: 'crt-red', name: 'CRT green and muted red' },
  { theme: 'crt', name: 'Pure CRT green' },
  { theme: 'christmas', name: 'Christmas' },
] as const

export type Theme = (typeof THEMES)[number]['theme']

const KEY = 'xmas-theme'

/** The admin's chosen theme. The last one seen is used until the server answers. */
export function useTheme(): Theme {
  const { pathname } = useLocation()
  const [theme, setTheme] = useState(() => (localStorage.getItem(KEY) as Theme | null) ?? 'crt-red')
  useEffect(() => {
    fetch('/api/xmas/theme')
      .then((res) => (res.ok ? (res.json() as Promise<{ theme: Theme }>) : Promise.reject()))
      .then((r) => {
        localStorage.setItem(KEY, r.theme)
        setTheme(r.theme)
      })
      .catch(() => {})
  }, [pathname])
  return theme
}
