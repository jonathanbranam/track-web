import { unlock, useBlocked } from './sound'

/** Shown on the TV while the browser holds sound back, until the page is pressed. */
export default function SoundButton() {
  return useBlocked() ? (
    <button type="button" className="tv-sound" onClick={unlock}>
      Turn on sound
    </button>
  ) : null
}
