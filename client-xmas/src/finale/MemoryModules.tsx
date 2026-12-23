// MEMORY on the TV: the pinball machine's six memory modules (or as many as the
// game has), each going dark as it is scanned. They carry no names or numbers,
// which would give the order away. All green once every one is out.
export default function MemoryModules({ total, right, solved }: { total: number; right: number; solved: boolean }) {
  const width = total * 150 + 70
  return (
    <svg className="memory-modules" viewBox={`0 0 ${width} 370`} role="img" aria-label={`${right} of ${total} right`}>
      <rect x="4" y="4" width={width - 8} height="362" rx="24" fill="#15131f" stroke="#8d8aa5" strokeWidth="6" />
      {Array.from({ length: total }, (_, i) => {
        const dark = !solved && i < right
        const color = solved ? '#39ff6e' : dark ? '#3b394d' : '#ff4d3d'
        const fill = solved ? '#134226' : dark ? '#0b0a12' : '#5a1218'
        return (
          <g key={i} className={dark ? 'module-dark' : 'module-lit'} transform={`translate(${50 + i * 150} 45)`}>
            <rect width="120" height="250" rx="12" fill={fill} stroke={color} strokeWidth="8" />
            {[35, 85, 135, 185].map((y) => (
              <rect key={y} x="28" y={y} width="64" height="22" rx="4" fill={color} />
            ))}
            {[12, 40, 68, 96].map((x) => (
              <rect key={x} x={x} y="256" width="12" height="28" fill="#6b6880" />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
