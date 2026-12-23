import { useState } from 'react'
import { STATUS } from '../terminal/logic'
import type { TvRestore, TvScreen } from './api'
import Ending from './Ending'
import { OverTv, type OverData } from './GameOver'
import { ReadyTv } from './GetReady'
import PictureTv from './PictureTv'
import { KIND_VIEWS } from './kinds'
import { PuzzleTv } from './PuzzleStep'
import RestoreBar from './RestoreBar'
import RepairTv from './RepairTv'
import StoryBeat from './StoryBeat'
import { useShow } from './show'
import Systems from './Systems'
import './finale.css'

/** The finale on the TV: that it has begun, or the game on the screen. */
export default function TvFinale({ screen, offline, preview = false }: { screen: TvScreen; offline: boolean; preview?: boolean }) {
  const { finale, stage, systemName } = screen
  const Game = finale.screen === 'game' ? KIND_VIEWS[finale.kind]?.Tv : undefined
  const restore = finale.screen === 'board' || finale.screen === 'picture' || finale.screen === 'test' ? undefined : finale.restore
  const restored = restore?.percent === 100
  // The ending plays only when this screen sees the system become restored; one
  // opened afterwards goes straight to how it finishes.
  const [before] = useState(restored)
  const { repair, beat, done } = useShow(finale.repairs, restore?.systems)
  // While a game is on, a repaired system is only its name and OK: what each
  // gave would not fit, and the phones have it.
  const systems = finale.screen === 'game' ? restore?.systems?.map((r) => ({ ...r, gives: null })) : restore?.systems
  // Over everything else, for as long as it plays.
  if (repair) return <RepairTv key={repair.key} repair={repair.repair} preview={preview} done={() => done(repair.key)} />
  // Alone on the screen: nothing over it, not even the no-signal mark.
  if (finale.screen === 'picture') return <PictureTv picture={finale.picture} preview={preview} />
  if (finale.screen === 'test') {
    return (
      <main className="tv tv-test">
        {finale.phase === 'running' ? (
          <p className="tv-test-running" role="status">SELF-TEST running...</p>
        ) : (
          <p className="tv-test-result">{finale.text}</p>
        )}
        <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
      </main>
    )
  }
  if (restore && beat) {
    return (
      <main className={`tv tv-stage${stage} restore-band${restore.band} tv-story`}>
        <StoryBeat row={beat} elfName={restore.elfName} />
        <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
      </main>
    )
  }
  // Restored: ELF keeps the screen, except for a game played afterwards.
  if (restore && restored && (finale.screen !== 'game' || finale.ending)) {
    return <Ending restore={restore} systemName={systemName} play={!before} />
  }
  const inGame = finale.screen === 'game'
  // A puzzle step's cards take in every system, so the list under them is left out.
  const cards = finale.screen === 'game' && finale.kind === 'puzzle' && !finale.over && !finale.ready
  return (
    <main className={`tv tv-stage${stage} ${restore ? `restore-band${restore.band}` : ''} ${inGame ? 'tv-ingame' : ''}`}>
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
            {finale.over ? (
              <OverTv data={finale.data as OverData} />
            ) : finale.ready ? (
              <ReadyTv ready={finale.ready} />
            ) : cards ? (
              <PuzzleTv data={finale.data} solved={finale.solved} extra={restore?.systems?.filter((r) => !r.onCard)} />
            ) : Game ? (
              <Game data={finale.data} solved={finale.solved} />
            ) : (
              <p className="tv-say">Get ready...</p>
            )}
          </>
        ) : (
          <>
            <h2 className="tv-heading">{finale.screen === 'begun' ? 'The finale has begun' : 'Restoring the system'}</h2>
            {finale.screen === 'begun' && <p className="tv-say tv-say-small">Everyone, get your phones.</p>}
            {restore && <Between restore={restore} />}
          </>
        )}
        {systems && !cards && <Systems rows={systems} tv />}
      </div>
      <footer />
      {inGame && restore && (
        <div className="tv-restore-edge">
          {/* Once restored, ELF and Rudy have had their last words. */}
          {finale.solved && restore.percent < 100 && (
            <p className={`restore-say restore-say-${restore.reacts}`} role="status">
              {restore.reacts === 'elf' ? restore.elfName : 'RUDY'}: {restore[restore.reacts]}
            </p>
          )}
          <RestoreBar percent={restore.percent} band={restore.band} />
        </div>
      )}
      <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
      {stage !== 4 && <div className="tv-scanlines" aria-hidden="true" />}
    </main>
  )
}

// The finale screen between games: the bar, the last thing solved, ELF and Rudy.
function Between({ restore }: { restore: TvRestore }) {
  return (
    <>
      <RestoreBar percent={restore.percent} band={restore.band} />
      {restore.last && <p className="restore-last">Last solved: {restore.last}</p>}
      <p className="restore-say restore-say-elf">{restore.elfName}: {restore.elf}</p>
      <p className="restore-say restore-say-rudy">RUDY: {restore.rudy}</p>
    </>
  )
}
