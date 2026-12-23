// Putting what was found in order (/order/<id>).
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import HomeLink from '../HomeLink'
import { useWait, WaitLine } from '../wait'
import { getOrder, sendOrder, type TagOrder } from './api'
import DragOrder, { type OrderItem } from './DragOrder'

export default function OrderPage({ viewAs }: { viewAs?: number }) {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState<TagOrder | null>()
  const [items, setItems] = useState<OrderItem[]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const wait = useWait(order?.retryIn, order)

  useEffect(() => {
    getOrder(id, viewAs).then(
      (next) => {
        setOrder(next)
        setItems(next?.items ?? [])
      },
      (e: Error) => setMessage(e.message)
    )
  }, [])

  const submit = async () => {
    setBusy(true)
    setMessage('')
    try {
      const sent = await sendOrder(id, items.map((i) => i.id), viewAs)
      // A solved story puzzle goes straight to its page: congratulations and any present.
      if (sent?.correct && sent.order.puzzleId !== null) {
        navigate(`/solved/${sent.order.puzzleId}`)
        return
      }
      setOrder(sent?.order ?? null)
      // What they arranged stays on the screen, unless it is now solved.
      if (sent?.order.solved) setItems(sent.order.items)
      if (sent?.taunt) setMessage(`RUDY: ${sent.taunt}`)
    } catch (e) {
      setMessage((e as Error).message)
    }
    setBusy(false)
  }

  const all = !!order && order.found === order.total
  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <HomeLink />
      {order === undefined && <p className="text-gray-400">{message || 'Loading...'}</p>}
      {order === null && <p className="text-xl">There is nothing here.</p>}
      {order && (
        <>
          <h1 className="text-xl font-bold">{order.solved ? 'Solved!' : all ? 'Put them in order' : `You found ${order.found} of ${order.total}`}</h1>
          {order.solved ? (
            <>
              <section role="status" className="rounded-2xl border-2 border-green-500 bg-gray-800 p-4 text-center flex flex-col gap-2">
                <h2 className="font-mono font-bold tracking-widest text-gray-400">{order.speaker}</h2>
                <p className="text-2xl whitespace-pre-wrap break-words">{order.message}</p>
              </section>
              <ol className="list-decimal pl-10 text-lg">
                {items.map((i) => <li key={i.id}>{i.name}</li>)}
              </ol>
              <Link
                to={order.puzzleId === null ? '/hunt' : `/solved/${order.puzzleId}`}
                className="block rounded-xl bg-green-700 text-white text-center font-semibold py-3"
              >
                {order.puzzleId === null ? 'See my clues' : 'See what you solved'}
              </Link>
            </>
          ) : all ? (
            <>
              <p className="text-gray-400">Drag them, or use the arrows. Then send your answer.</p>
              <DragOrder items={items} onChange={setItems} disabled={busy} />
              <button
                type="button"
                className="rounded-xl bg-violet-600 py-4 text-xl font-bold disabled:opacity-50"
                disabled={busy || wait > 0 || viewAs !== undefined}
                onClick={submit}
              >
                Send my order
              </button>
              {message && <p role="status" className="text-center text-lg text-red-400">{message}</p>}
              {wait > 0 && <WaitLine wait={wait} className="text-center" />}
            </>
          ) : (
            <>
              <p className="text-gray-400">Find the rest. Then you can put them in order.</p>
              <ul className="flex flex-col gap-2">
                {order.items.map((i) => (
                  <li key={i.id} className="rounded-xl bg-gray-800 px-4 py-3 text-lg font-semibold break-words">{i.name}</li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  )
}
