import { Link } from 'react-router-dom'
import { formatScanTime } from '../admin/logic'
import type { ReceivedClue } from './api'

export const card = (isNew: boolean) => `rounded-xl bg-gray-800 p-3 flex flex-col gap-2 ${isNew ? 'border-2 border-yellow-300' : ''}`
export const newMark = <strong className="text-yellow-300">NEW - </strong>

// Used clues show everything too; only their section and label set them apart.
export function Clue({ clue, highlight }: { clue: ReceivedClue; highlight?: boolean }) {
  return (
    <section className={card(highlight || clue.isNew)}>
      <h3 className="text-sm text-gray-400">
        {clue.isNew && newMark}
        {clue.label}
        {clue.used && <span className="ml-2 rounded border border-gray-500 px-1">Used</span>}
      </h3>
      <p className="text-xs text-gray-400">Received {formatScanTime(clue.receivedAt)}</p>
      {clue.prompt && <p className="whitespace-pre-wrap break-words">{clue.prompt}</p>}
      {clue.answer && <p className="whitespace-pre-wrap break-words font-semibold">Answer:{clue.answer.includes('\n') ? '\n' : ' '}{clue.answer}</p>}
      {!!clue.tried?.length && <p className="text-sm text-gray-400 break-words">You tried: {clue.tried.join(', ')}</p>}
      {clue.text && <p className="whitespace-pre-wrap break-words text-lg text-green-300">{clue.text}</p>}
      {clue.openBox && <p className="font-bold text-amber-300">You may now open the box in the {clue.openBox} paper.</p>}
      {clue.link && <Link to={clue.link} className="text-sm underline self-start">
          {clue.link.startsWith('/day/') ? 'Go to that day' : clue.link.startsWith('/order/') ? 'See your order' : `Go to ${clue.label.replace(/^From /, '')}`}
        </Link>}
    </section>
  )
}
