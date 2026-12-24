// The TV's sounds, made with Web Audio. Sound is an extra: everything here is
// guarded, so that where it is missing, blocked or throws, nothing else changes.
import { useEffect, useState } from 'react'
import { cue, type Look, type Sound } from './cue'

type Note = [hz: number, start: number, seconds: number, wave: OscillatorType]

const NOTES: Record<Sound, Note[]> = {
  chime: [[880, 0, 0.5, 'triangle'], [1319, 0.18, 0.7, 'triangle']],
  happy: [[523, 0, 0.2, 'triangle'], [659, 0.13, 0.2, 'triangle'], [784, 0.26, 0.2, 'triangle'], [1047, 0.39, 0.8, 'triangle']],
  buzz: [[110, 0, 0.8, 'sawtooth'], [117, 0, 0.8, 'sawtooth']],
  press: [[660, 0, 0.15, 'square']],
}

let audio: AudioContext | null | undefined

function context(): AudioContext | null {
  if (audio !== undefined) return audio
  try {
    const Context = window.AudioContext ?? (window as any).webkitAudioContext
    audio = Context ? (new Context() as AudioContext) : null
  } catch {
    audio = null
  }
  return audio
}

/** Silent unless sound is allowed: nothing is queued for later. */
export function play(sound: Sound) {
  try {
    const ctx = context()
    if (ctx?.state !== 'running') return
    for (const [hz, start, seconds, wave] of NOTES[sound]) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const at = ctx.currentTime + start
      osc.type = wave
      osc.frequency.value = hz
      gain.gain.setValueAtTime(wave === 'triangle' ? 0.6 : 0.3, at)
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds)
      osc.connect(gain).connect(ctx.destination)
      osc.start(at)
      osc.stop(at + seconds)
    }
  } catch {
    // Silently.
  }
}

/** From a press of the page: allows sound and plays a test one. */
export function unlock() {
  try {
    context()?.resume().then(() => play('happy'), () => {})
  } catch {
    // Silently.
  }
}

export function useBlocked() {
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    try {
      const ctx = context()
      if (!ctx) return
      const check = () => setBlocked(ctx.state !== 'running')
      check()
      ctx.addEventListener('statechange', check)
      return () => ctx.removeEventListener('statechange', check)
    } catch {
      // No button.
    }
  }, [])
  return blocked
}

let seen: Look | null = null

/** Sounds what changed since the last screen told of. */
export function see(now: () => Look) {
  try {
    const next = cue(seen, now())
    seen = next.seen
    if (next.sound) play(next.sound)
  } catch {
    // Silently.
  }
}

/** The page is left: the next screen is a first one again. */
export function forget() {
  seen = null
}
