/** How many presents the family has left, for everyone to see. */
export default function Remaining({ count }: { count: number }) {
  return (
    <p role="status" aria-label="Presents remaining" className="text-center text-lg font-semibold">
      {count} {count === 1 ? 'present' : 'presents'} remaining to open
    </p>
  )
}
