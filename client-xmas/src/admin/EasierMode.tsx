import { adminApi, type EasierPlayers } from './api'
import PlayerTicks from './PlayerTicks'

const ticks = (r: EasierPlayers) => r.players.map((p) => ({ ...p, ticked: p.easier }))

/** Who the games are made easier for. */
export default function EasierMode() {
  return (
    <PlayerTicks
      title="Easier mode"
      detail="For a ticked player, Rudy never shuffles the board on his own and never lies about a letter."
      load={() => adminApi.easier().then(ticks)}
      save={(userId, on) => adminApi.setEasier(userId, on).then(ticks)}
    />
  )
}
