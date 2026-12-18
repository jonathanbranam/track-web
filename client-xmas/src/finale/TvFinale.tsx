import { STATUS } from '../terminal/logic'
import type { TvScreen } from './api'
import { KIND_VIEWS } from './kinds'
import './finale.css'

/** The finale on the TV: that it has begun, or the game on the screen. */
export default function TvFinale({ screen, offline }: { screen: TvScreen; offline: boolean }) {
  const { finale, stage, systemName } = screen
  const Game = finale.screen === 'game' ? KIND_VIEWS[finale.kind]?.Tv : undefined
  return (
    <main className={`tv tv-stage${stage}`}>
      <header className="tv-header">
        <div>
          <h1 className="tv-title">{systemName}</h1>
          <p className="tv-status">{STATUS[stage]}</p>
        </div>
      </header>
      <div className="tv-main tv-scene">
        {finale.screen === 'game' ? (
          <>
            <h2 className="tv-heading">{finale.title}</h2>
            {Game ? <Game data={finale.data} solved={finale.solved} /> : <p className="tv-say">Get ready...</p>}
          </>
        ) : (
          <>
            <h2 className="tv-heading">The finale has begun</h2>
            <p className="tv-say">Everyone, get your phones.</p>
          </>
        )}
      </div>
      <footer />
      <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
      {stage !== 4 && <div className="tv-scanlines" aria-hidden="true" />}
    </main>
  )
}
