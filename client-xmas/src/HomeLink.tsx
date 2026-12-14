import { Link } from 'react-router-dom'

/** The way back to the Xmas home page (`/`). Every link to it is labelled "Home". */
export default function HomeLink({ className = 'text-sm underline' }: { className?: string }) {
  return (
    <Link to="/" className={className}>
      Home
    </Link>
  )
}
