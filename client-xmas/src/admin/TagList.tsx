import { Link } from 'react-router-dom'
import type { Tag } from './api'
import { IN_APP } from './logic'

// One section of the Tags page: each tag's ID (opening its page) and its actions.
export default function TagList({ title, tags, children }: {
  title: string
  tags: Tag[]
  children: (tag: Tag) => React.ReactNode
}) {
  if (tags.length === 0) return null
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="font-semibold mt-2">{title} ({tags.length})</h2>
      <ul className="flex flex-col gap-1">
        {tags.map((tag) => (
          <li key={tag.publicId} className="flex items-center gap-2 rounded-lg bg-gray-800 px-3 py-2">
            <Link to={`/g/${tag.publicId}`} state={IN_APP} className="mr-auto font-mono underline">{tag.publicId}</Link>
            {children(tag)}
          </li>
        ))}
      </ul>
    </section>
  )
}
