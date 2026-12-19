import { useEffect } from 'react'
import HomeLink from '../HomeLink'
import CodeForm from '../player/CodeForm'
import { forgetGiftPath } from '../returnPath'

// `/clue`: anywhere a clue's ID is written, send people here.
export default function EnterCluePage() {
  useEffect(() => forgetGiftPath(), [])
  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <h1 className="text-xl font-bold">Enter Clue ID</h1>
      <CodeForm clueOnly label="Clue ID" />
      <HomeLink />
    </div>
  )
}
