import { useRef, useState } from 'react'
import { STATUS } from '../terminal/logic'
import type { TvRestore, TvScreen } from './api'
import Ending from './Ending'
import { OverTv, type OverData } from './GameOver'
import { ReadyTv } from './GetReady'
import PictureTv from './PictureTv'
import HoldBar from './HoldBar'
import { KIND_VIEWS } from './kinds'
import { PuzzleTv, type PuzzleData } from './PuzzleStep'
import RepairScreen, { machineCards, rowCards } from '../terminal/RepairScreen'
import MemoryModules from './MemoryModules'
import { MemoryWords, type OrderData } from './ScanOrder'
import RestoreBar from './RestoreBar'
import RepairTv from './RepairTv'
import StoryBeat from './StoryBeat'
import { useShow } from './show'
import Systems from './Systems'
import TestPlay from './TestPlay'
import './finale.css'
import { signed } from './signed'

interface Props {
  screen: TvScreen
  offline: boolean
  preview?: boolean
}

/**
 * The finale on the TV: that it has begun, or the game on the screen. After a game
 * just for fun the finale's screens start afresh, so they play again nothing that
 * was solved before it.
 */
export default function TvFinale(props: Props) {
  const { finale } = props.screen
  return finale.screen === 'game' && !finale.restore ? <FunGame {...props} finale={finale} /> : <FinaleScreens {...props} />
}

type Game = Extract<TvScreen['finale'], { screen: 'game' }>

// A game just for fun has the screen to itself, its title at the top.
function FunGame({ screen, finale, offline }: Props & { finale: Game }) {
  const Game = KIND_VIEWS[finale.kind]?.Tv
  return (
    <main className={`tv tv-stage${screen.stage} tv-fun`}>
      <div className="tv-main tv-scene">
        <h2 className="tv-heading">{finale.title}</h2>
        {finale.over ? <OverTv data={finale.data as OverData} /> : finale.ready ? <ReadyTv ready={finale.ready} /> : Game && <Game data={finale.data} solved={finale.solved} />}
      </div>
      <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
      {screen.stage !== 4 && <div className="tv-scanlines" aria-hidden="true" />}
    </main>
  )
}

function FinaleScreens({ screen, offline, preview = false }: Props) {
  const { finale, stage, systemName } = screen
  const Game = finale.screen === 'game' ? KIND_VIEWS[finale.kind]?.Tv : undefined
  const restore = finale.screen === 'board' || finale.screen === 'picture' || finale.screen === 'test' ? undefined : finale.restore
  const restored = restore?.percent === 100
  // The ending plays only when this screen sees the system become restored; one
  // opened afterwards goes straight to how it finishes. So does this one once it
  // has played it, however often a picture takes the screen in between.
  const [before] = useState(restored || !!finale.restored)
  const ended = useRef(before)
  // Started over: it is there to be seen again.
  if (restore && !restored) ended.current = false
  const testing = finale.screen === 'test' && finale.phase !== 'result'
  const { repair, beat, done } = useShow(finale.repairs, restore?.systems, testing)
  const lastRestore = useRef(restore)
  if (restore) lastRestore.current = restore
  // A story screen already up is finished before a test is shown.
  const told = restore ?? (testing ? lastRestore.current : undefined)
  // While a game is on, a repaired system is only its name and OK: what each
  // gave would not fit, and the phones have it.
  const systems = finale.screen === 'game' ? restore?.systems?.map((r) => ({ ...r, gives: null })) : restore?.systems
  // A player's hold, over a system's page or the machine.
  const bar = finale.hold && <HoldBar key={finale.hold.at} {...finale.hold} />
  // Over everything else, for as long as it plays.
  if (repair) return <RepairTv key={repair.key} repair={repair.repair} preview={preview} done={() => done(repair.key)} />
  // Alone on the screen: nothing over it, not even the no-signal mark.
  if (finale.screen === 'picture') {
    return (
      <>
        <PictureTv picture={finale.picture} preview={preview} />
        {bar}
      </>
    )
  }
  if (finale.screen === 'test' && !(testing && beat && told)) {
    if (finale.phase === 'playing' || finale.phase === 'noresponse' || (finale.phase === 'running' && finale.lit)) {
      return (
        <main className="tv tv-test tv-play">
          <TestPlay key={finale.phase === 'playing' ? finale.run : finale.phase} test={finale} name={systemName} />
          <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
        </main>
      )
    }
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
  if (told && beat) {
    return (
      <main className={`tv tv-stage${stage} restore-band${told.band} tv-story`}>
        <StoryBeat row={beat} elfName={told.elfName} />
        <div className="tv-marks">{offline && <p role="status">No signal: showing the last picture</p>}</div>
      </main>
    )
  }
  // Restored: ELF keeps the screen, except for a game played afterwards.
  if (restore && restored && (finale.screen !== 'game' || finale.ending)) {
    return <Ending restore={restore} systemName={systemName} play={!ended.current} done={() => {
      ended.current = true
    }} />
  }
  const inGame = finale.screen === 'game'
  // The memory modules come out of the machine itself.
  if (finale.screen === 'game' && finale.kind === 'scan-order' && !finale.over && !finale.ready) {
    const data = finale.data as OrderData
    const machine = data.system === 'MEMORY' ? rowCards(restore?.systems ?? []) : null
    if (machine) {
      return (
        <main className="tv-machine">
          <h1 className="sr-only">{finale.title}</h1>
          <RepairScreen cards={machine} name={systemName} bay={<MemoryModules total={data.total} right={data.right} solved={finale.solved} />} />
          <div className="tv-machine-foot tv-machine-memory">
            <MemoryWords data={data} solved={finale.solved} />
            {restore && <RestoreBar percent={restore.percent} band={restore.band} />}
          </div>
          {offline && <p role="status" className="tv-machine-lost">No signal: showing the last picture</p>}
          {bar}
        </main>
      )
    }
  }
  // A puzzle step's cards take in every system, so the list under them is left out.
  const cards = finale.screen === 'game' && finale.kind === 'puzzle' && !finale.over && !finale.ready
  const elsewhere = restore?.systems?.filter((r) => !r.onCard)
  // A step whose puzzles are the machine's systems is shown as the machine.
  if (finale.screen === 'game' && cards) {
    const data = finale.data as PuzzleData
    const machine = data.puzzles.some((p) => p.system) ? machineCards(data, elsewhere) : null
    if (machine) {
      return (
        <main className="tv-machine">
          <h1 className="sr-only">{finale.title}</h1>
          {/* Only of the step's own: the memory modules are not solved on a phone. */}
          {machine.some((c) => c.state === 'fault' && data.puzzles.some((p) => p.symbol === c.symbol)) && <p className="tv-machine-guide">Use your phone to solve one of the open problems.</p>}
          <RepairScreen cards={machine} name={systemName} />
          <div className="tv-machine-foot">
            {/* Keyed by the wrong answer's number, so he laughs again each time. */}
            {data.jeer ? (
              <p key={data.jeer.n} className="tv-machine-say tv-laugh" role="status">{data.jeer.line}</p>
            ) : finale.solved ? (
              <p className="tv-machine-say" role="status">
                <span className="tv-tally">All solved!</span>
                {restore && restore.percent < 100 && (
                  <span className={`restore-say-${restore.reacts}`}>
                    {restore.reacts === 'elf' ? restore.elfName : 'RUDY'}: {restore[restore.reacts]}
                  </span>
                )}
              </p>
            ) : (
              data.text && <p className="tv-machine-say">{signed(data.text)}</p>
            )}
            {restore && <RestoreBar percent={restore.percent} band={restore.band} />}
          </div>
          {offline && <p role="status" className="tv-machine-lost">No signal: showing the last picture</p>}
          {bar}
        </main>
      )
    }
  }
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
              <PuzzleTv data={finale.data} solved={finale.solved} extra={elsewhere} />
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
      {bar}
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
