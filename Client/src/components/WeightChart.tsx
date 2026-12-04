import { useState } from 'react'
import { shortDate } from '../data/dates.ts'
import type { Session } from '../data/records.ts'

const LEFT = 38
const WIDTH = 272

// Heaviest weight per session. The history list under it is the table view.
function WeightChart({ sessions }: { sessions: Session[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const points = sessions.slice(-12).map((s) => ({ date: s.date, weight: Math.max(...s.sets.map((x) => x.weight)) }))
  const weights = points.map((p) => p.weight)
  if (points.length < 2 || Math.max(...weights) === 0) {
    return <p className="small muted">Log two weighted sessions to see a trend.</p>
  }

  const low = Math.max(0, Math.floor((Math.min(...weights) - 10) / 10) * 10)
  const high = Math.ceil((Math.max(...weights) + 5) / 10) * 10
  const x = (i: number) => LEFT + i * (WIDTH / (points.length - 1))
  const y = (w: number) => 110 - ((w - low) / (high - low)) * 95
  const shown = hover === null ? null : points[hover]

  return (
    <div className="chart">
      <svg viewBox="0 0 330 135" role="group" aria-label="Heaviest weight per session, in pounds">
        {[low, (low + high) / 2, high].map((tick) => (
          <g key={tick}>
            <line className="grid" x1="34" x2="320" y1={y(tick)} y2={y(tick)} />
            <text x="0" y={y(tick) + 4}>{tick}</text>
          </g>
        ))}
        <polyline className="series" points={points.map((p, i) => `${x(i)},${y(p.weight)}`).join(' ')} />
        {points.map((p, i) => (
          <g key={i}>
            <circle className="mark" cx={x(i)} cy={y(p.weight)} r="4" />
            <circle
              className="hit"
              cx={x(i)}
              cy={y(p.weight)}
              r="12"
              tabIndex={0}
              role="img"
              aria-label={`${shortDate(p.date)}: ${p.weight} lb`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            />
          </g>
        ))}
        <text x={LEFT} y="130">{shortDate(points[0].date)}</text>
        <text x={LEFT + WIDTH} y="130" textAnchor="end">{shortDate(points[points.length - 1].date)}</text>
      </svg>
      {shown && (
        <div
          className="tip"
          style={{ left: `${Math.max(18, Math.min(82, (x(hover!) / 330) * 100))}%`, top: `${(y(shown.weight) / 135) * 100}%` }}
        >
          {shortDate(shown.date)}: {shown.weight} lb
        </div>
      )}
    </div>
  )
}

export default WeightChart
