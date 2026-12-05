import { useSearchParams } from 'react-router-dom'
import Chips from '../components/Chips.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { useAppState } from '../data/appState.ts'
import { formatNumber } from '../data/nutrition.ts'
import { DAY_OPTIONS, SPLIT_PRESETS, splitPreset, WEEKDAYS, WEIGHT_GOALS } from '../data/plan.ts'

const WEEK = [1, 2, 3, 4, 5, 6, 0] // shown Monday first

function TrainingPlan() {
  const { split, setSplit, weightGoal, setWeightGoal, goals } = useAppState()
  const [params] = useSearchParams()
  const preset = splitPreset(split)

  return (
    <>
      <PageHeader title="Training plan" back={params.get('from') === 'goals' ? '/goals' : '/profile'} />

      <div className="win sys">
        <h3>Body weight goal</h3>
        <Chips label="Body weight goal" options={WEIGHT_GOALS} value={weightGoal} onChange={setWeightGoal} />
        <p className="small muted">
          {formatNumber(goals.calorie_goal)} kcal · {goals.protein_goal} g protein · {goals.carb_goal} g carbs · {goals.fat_goal} g fat
        </p>
      </div>

      <div className="win">
        <h3>Split</h3>
        <Chips
          label="Split"
          options={SPLIT_PRESETS}
          value={preset?.value ?? ''}
          onChange={(value) => setSplit(SPLIT_PRESETS.find((p) => p.value === value)!.days)}
        />
        <p className="small muted">{preset ? 'Change any day below to make it your own.' : 'Using your own split.'}</p>
        {WEEK.map((day) => (
          <div key={day} className="day-row">
            <label htmlFor={`day-${day}`}>{WEEKDAYS[day]}</label>
            <select id={`day-${day}`} value={split[day]} onChange={(e) => setSplit(split.map((d, i) => (i === day ? e.target.value : d)))}>
              {DAY_OPTIONS.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
        ))}
      </div>
    </>
  )
}

export default TrainingPlan
