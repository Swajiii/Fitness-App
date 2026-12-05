import type { ReactNode } from 'react'
import { useAppState } from '../data/appState.ts'
import { formatNumber, totalOf } from '../data/nutrition.ts'
import type { FoodEntry } from '../data/types.ts'
import ProgressBar from './ProgressBar.tsx'

const MACROS = [
  { label: 'Protein', key: 'protein', goal: 'protein_goal', color: 'var(--protein)' },
  { label: 'Carbs', key: 'carbs', goal: 'carb_goal', color: 'var(--carbs)' },
  { label: 'Fat', key: 'fat', goal: 'fat_goal', color: 'var(--fat)' },
] as const

function MacroBars({ entries, children }: { entries: FoodEntry[]; children?: ReactNode }) {
  const { goals } = useAppState()

  return (
    <div className="win">
      <h3>Macronutrients</h3>
      {MACROS.map((macro) => {
        const total = totalOf(entries, macro.key)
        const target = goals[macro.goal]
        return (
          <div key={macro.key} className="meter">
            <div className="between">
              <span>
                <span className="dot" style={{ background: macro.color }} />
                {macro.label}
              </span>
              <span>
                {formatNumber(total)} / {target} g{' '}
                <span className="small muted">{formatNumber((total / target) * 100)}%</span>
              </span>
            </div>
            <ProgressBar value={total} max={target} color={macro.color} />
          </div>
        )
      })}
      {children}
    </div>
  )
}

export default MacroBars
