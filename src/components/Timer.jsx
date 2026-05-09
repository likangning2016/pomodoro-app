export default function Timer({ timeLeft, progress, mode }) {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const seconds = String(timeLeft % 60).padStart(2, '0')

  const r = 90
  const circumference = 2 * Math.PI * r
  const strokeDashoffset = circumference * (1 - progress)

  const modeColors = {
    work: '#e74c3c',
    shortBreak: '#2ecc71',
    longBreak: '#3498db',
  }
  const color = modeColors[mode] || '#e74c3c'

  return (
    <div className="flex items-center justify-center">
      <svg width="220" height="220" viewBox="0 0 220 220">
        <circle
          cx="110" cy="110" r={r}
          fill="none"
          stroke="#2a2a4a"
          strokeWidth="10"
        />
        <circle
          cx="110" cy="110" r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 110 110)"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text
          x="110" y="100"
          textAnchor="middle"
          fill="white"
          fontSize="42"
          fontWeight="bold"
          fontFamily="-apple-system, monospace"
          dominantBaseline="middle"
        >
          {minutes}:{seconds}
        </text>
      </svg>
    </div>
  )
}
