import { Link } from 'react-router-dom'

/** The way back to the Xmas home page (`/`). Every link to it is labelled "Home". */
export default function HomeLink({ className = 'text-sm underline', search = '' }: { className?: string; search?: string }) {
  return (
    <Link to={`/${search}`} className={className}>
      Home
    </Link>
  )
}
