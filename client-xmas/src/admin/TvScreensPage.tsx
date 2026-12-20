import TerminalSetting from './TerminalSetting'

/** The TV: the GIFTNET Terminal's connections and a preview of its board. */
export default function TvScreensPage() {
  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <TerminalSetting />
    </div>
  )
}
