import { adminApi, type TypeCodePlayers } from './api'
import PlayerTicks from './PlayerTicks'

const ticks = (r: TypeCodePlayers) => r.players.map((p) => ({ ...p, ticked: p.typeCode }))

/** Who may type a code instead of holding a phone to it. */
export default function TypeCodes() {
  return (
    <PlayerTicks
      title="Typing codes"
      detail="A ticked player gets a box on their home page to type the box code written on a present (or a clue's ID), for someone without a phone."
      load={() => adminApi.typeCode().then(ticks)}
      save={(userId, on) => adminApi.setTypeCode(userId, on).then(ticks)}
    />
  )
}
