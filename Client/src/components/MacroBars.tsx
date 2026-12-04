import type { ReactNode } from 'react'
import { formatNumber, totalOf } from '../data/nutrition.ts'
import { GOALS } from '../data/sampleData.ts'
import type { FoodEntry } from '../data/types.ts'
import ProgressBar from './ProgressBar.tsx'

const MACROS = [
  { label: 'Protein', key: 'protein', target: GOALS.protein_goal, color: 'var(--protein)' },
  { label: 'Carbs', key: 'carbs', target: GOALS.carb_goal, color: 'var(--carbs)' },
  { label: 'Fat', key: 'fat', target: GOALS.fat_goal, color: 'var(--fat)' },
] as const

function MacroBars({ entries, children }: { entries: FoodEntry[]; children?: ReactNode }) {
  return (
    <div className="win">
      <h3>Macronutrients</h3>
      {MACROS.map((macro) => {
        const total = totalOf(entries, macro.key)
        return (
          <div key={macro.key} className="meter">
            <div className="between">
              <span>
                <span className="dot" style={{ background: macro.color }} />
                {macro.label}
              </span>
              <span>
                {formatNumber(total)} / {macro.target} g{' '}
                <span className="small muted">{formatNumber((total / macro.target) * 100)}%</span>
              </span>
            </div>
            <ProgressBar value={total} max={macro.target} color={macro.color} />
          </div>
        )
      })}
      {children}
    </div>
  )
}

export default MacroBars
