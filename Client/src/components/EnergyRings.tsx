import type { CSSProperties } from 'react'
import { formatNumber } from '../data/nutrition.ts'

function EnergyRings({ consumed, burned, target }: { consumed: number; burned: number; target: number }) {
  const left = target + burned - consumed
  const rings = [
    { label: 'Consumed', value: consumed, max: target, color: 'var(--blue)' },
    { label: 'Burned', value: burned, max: 600, color: 'var(--purple)' },
    { label: left < 0 ? 'Over' : 'Remaining', value: Math.abs(left), max: target + burned, color: left < 0 ? 'var(--warn)' : 'var(--good)' },
  ]
  return (
    <div className="win rings">
      {rings.map((ring) => (
        <div key={ring.label}>
          <div className="ring" style={{ '--p': Math.min(100, (ring.value / ring.max) * 100), '--c': ring.color } as CSSProperties}>
            <span>
              <b>{formatNumber(ring.value)}</b>
              <small>kcal</small>
            </span>
          </div>
          <span className="small muted">{ring.label}</span>
        </div>
      ))}
    </div>
  )
}

export default EnergyRings
