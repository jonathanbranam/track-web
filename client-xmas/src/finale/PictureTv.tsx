// A finale picture, the whole screen. Its size is exact and repeatable, so paper
// can be cut to match: `width` percent of the screen's width, or less only where
// that would not fit the screen's height. Never cropped or stretched.
import { useEffect, useState } from 'react'
import type { TvPicture } from './api'
import './finale.css'

/** `preview`: an admin's tab, which has no TV pass. */
export const pictureUrl = ({ gameId, symbol, v }: Omit<TvPicture, 'width'>, preview: boolean) =>
  `/api/xmas/${preview ? `admin/finale/games/${gameId}/puzzles/${symbol}/picture` : `terminal/picture/${gameId}/${symbol}`}?v=${v}${preview ? '&page' : ''}`

export default function PictureTv({ picture, preview }: { picture: TvPicture; preview: boolean }) {
  const url = pictureUrl(picture, preview)
  // A load that fails is tried again.
  const [tries, setTries] = useState(0)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!failed) return
    const timer = setTimeout(() => {
      setFailed(false)
      setTries((n) => n + 1)
    }, 2_000)
    return () => clearTimeout(timer)
  }, [failed])
  return (
    <main className="tv-picture">
      <img key={`${url}:${tries}`} src={url} alt="Picture" style={{ width: `${picture.width}%` }} onError={() => setFailed(true)} />
    </main>
  )
}
