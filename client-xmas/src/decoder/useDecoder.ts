import { useEffect, useState } from 'react'
import { getDecoder, type Decoder } from './api'

const CLOSED: Decoder = { open: false }

/** Whether the Decoder is open, asked again when `changed` changes. Says nothing until it is. */
export function useDecoder(viewAs?: number, changed?: unknown, ask = true): Decoder {
  const [decoder, setDecoder] = useState<Decoder>(CLOSED)
  useEffect(() => {
    if (ask) getDecoder(viewAs).then(setDecoder, () => {})
  }, [viewAs, changed, ask])
  return ask ? decoder : CLOSED
}
