// A story screen on the TV: a system has just been repaired, ELF says what that
// gave and Rudy replies. Only a repair seen by this screen gets one, so a reload
// does no harm, and it only covers the screen: the game goes on behind it. When
// it comes up is show.ts's to say.
import type { SystemRow } from './api'

export default function StoryBeat({ row, elfName }: { row: SystemRow; elfName: string }) {
  return (
    <div className="tv-beat" role="status">
      <p className="tv-beat-system">{row.name}: OK</p>
      {row.gives && (
        <p className="tv-beat-elf">
          {elfName}: {row.gives}
        </p>
      )}
      <p className={row.gives ? 'tv-beat-rudy tv-beat-reply' : 'tv-beat-rudy'}>RUDY: {row.rudy}</p>
    </div>
  )
}
