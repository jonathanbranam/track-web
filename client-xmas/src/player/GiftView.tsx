import { Link } from 'react-router-dom'
import HomeLink from '../HomeLink'
import BrokenSystem from './BrokenSystem'
import type { SystemPage } from './system'

// What a saved gift looks like, whether just scanned or opened from My gifts.
export function SavedGift({ system }: { system: SystemPage }) {
  return (
    <>
      <p className="font-semibold">It is on your list.</p>
      <BrokenSystem page={system} />
    </>
  )
}

export function GiftLinks({ unlocked }: { unlocked?: boolean }) {
  return (
    <>
      {unlocked && (
        <Link to="/hunt" className="rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 font-bold">
          A clue is waiting for you. Read it.
        </Link>
      )}
      <HomeLink className="text-violet-400 underline" />
    </>
  )
}
