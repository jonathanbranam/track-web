import { Link } from 'react-router-dom'
import './broken.css'

// Shown to a logged-out visitor on a gift scan URL. It knows nothing about the
// gift (no API call), and the system name is the literal GIFTNET because the
// configured one is only served after login.
export default function LoggedOutScan() {
  return (
    <div className="flex-1 min-h-0 overflow-auto p-4 flex justify-center">
      <section className="xb xb-moving self-start">
        <h1 className="xb-title">GIFTNET</h1>
        <p className="xb-sub">Gift Assignment Service v2.4</p>
        <p className="xb-alert">
          You&apos;ve successfully registered a gift for GIFTNET but need to log in to track it.
        </p>
        <Link
          to="/login"
          className="block w-full rounded-lg bg-green-700 text-white text-center font-semibold py-3 mt-4"
          style={{ position: 'relative', zIndex: 2 }}
        >
          Log in
        </Link>
        <div className="xb-scanlines" aria-hidden="true" />
      </section>
    </div>
  )
}
