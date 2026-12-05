import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Chips from '../components/Chips.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { useAppState } from '../data/appState.ts'
import { formatNumber } from '../data/nutrition.ts'
import { dayLabel, splitPreset, WEIGHT_GOALS } from '../data/plan.ts'
import { STATS, type Quest, type Stat } from '../data/types.ts'

const MODES = [
  { value: 'custom', label: 'Custom' },
  { value: 'system', label: 'System' },
  { value: 'hybrid', label: 'Hybrid' },
] as const

function Goals() {
  const {
    systemQuests, customQuests, hiddenCount, goalMode, goals, split, weightGoal, todayPlan,
    setGoalMode, addQuest, removeQuest, restorePlan, showToast,
  } = useAppState()
  const [name, setName] = useState('')
  const [stat, setStat] = useState<Stat>('STR')
  const goalLabel = WEIGHT_GOALS.find((g) => g.value === weightGoal)!.label

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return showToast('Type a quest name first')
    addQuest(name.trim(), stat)
    setName('')
    showToast('Quest added')
  }

  const row = (q: Quest, removable: boolean) => (
    <div key={q.id} className="item">
      <span className="grow">
        {q.name}
        <br />
        <span className="small muted">{q.stat} · +{q.xp} XP</span>
      </span>
      {removable && (
        <button type="button" className="link" aria-label={`Remove ${q.name}`} onClick={() => removeQuest(q.id)}>Remove</button>
      )}
    </div>
  )

  return (
    <>
      <PageHeader title="Daily goals" back="/" />
      <p className="small muted">Who sets your quests?</p>
      <Chips label="Who sets your quests" options={MODES} value={goalMode} onChange={setGoalMode} />

      {goalMode !== 'custom' && (
        <div className="win sys">
          <h3>System quests today</h3>
          <p className="small muted">
            Built from your split ({splitPreset(split)?.label ?? 'Custom split'}, {dayLabel(todayPlan).toLowerCase()} today) and your goal ({goalLabel.toLowerCase()}).
          </p>
          <Link to="/profile/plan?from=goals" className="link">Change split or goal ›</Link>
          {systemQuests.map((q) => row(q, goalMode === 'hybrid'))}
          {goalMode === 'hybrid' && hiddenCount > 0 && (
            <button type="button" className="btn wide" onClick={restorePlan}>Restore removed quests</button>
          )}
        </div>
      )}

      {goalMode !== 'system' && (
        <form className="win" onSubmit={submit}>
          <h3>Your quests</h3>
          {customQuests.length === 0 && <p className="muted empty">Nothing yet. Add your first quest below.</p>}
          {customQuests.map((q) => row(q, true))}
          <label htmlFor="quest-name">New quest</label>
          <input id="quest-name" value={name} maxLength={60} placeholder="e.g. 50 push ups" onChange={(e) => setName(e.target.value)} />
          <label htmlFor="quest-stat">Stat it builds</label>
          <select id="quest-stat" value={stat} onChange={(e) => setStat(e.target.value as Stat)}>
            {STATS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="submit" className="btn primary wide">Add quest</button>
        </form>
      )}

      <div className="win">
        <h3>Nutrition targets</h3>
        <div className="between"><span className="muted">Calories</span><span>{formatNumber(goals.calorie_goal)} kcal</span></div>
        <div className="between"><span className="muted">Protein / carbs / fat</span><span>{goals.protein_goal} / {goals.carb_goal} / {goals.fat_goal} g</span></div>
      </div>
    </>
  )
}

export default Goals
