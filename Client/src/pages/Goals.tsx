import { useState, type FormEvent } from 'react'
import Chips from '../components/Chips.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { useAppState } from '../data/appState.ts'
import { formatNumber } from '../data/nutrition.ts'
import { GOALS } from '../data/sampleData.ts'
import { STATS, type Quest, type Stat } from '../data/types.ts'

const MODES = [
  { value: 'self', label: 'I choose' },
  { value: 'system', label: 'System chooses' },
  { value: 'hybrid', label: 'Hybrid' },
] as const

function Goals() {
  const { quests, goalMode, setGoalMode, addQuest, removeQuest, restorePlan, showToast } = useAppState()
  const [name, setName] = useState('')
  const [stat, setStat] = useState<Stat>('STR')
  const system = quests.filter((q) => q.source === 'system')
  const custom = quests.filter((q) => q.source === 'custom')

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

      {goalMode !== 'self' && (
        <div className="win sys">
          <h3>System plan</h3>
          <p className="small muted">This is a fixed sample plan. These choices don't change it yet.</p>
          <label htmlFor="objective">Objective</label>
          <select id="objective"><option>Build muscle</option><option>Lose fat</option><option>Get stronger</option><option>Stay consistent</option></select>
          <label htmlFor="experience">Experience</label>
          <select id="experience" defaultValue="Intermediate"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
          <label htmlFor="days">Training days per week</label>
          <select id="days" defaultValue="4"><option>3</option><option>4</option><option>5</option><option>6</option></select>
          {system.map((q) => row(q, goalMode === 'hybrid'))}
          <button type="button" className="btn wide" onClick={restorePlan}>Restore sample plan</button>
        </div>
      )}

      {goalMode !== 'system' && (
        <form className="win" onSubmit={submit}>
          <h3>Your quests</h3>
          {custom.length === 0 && <p className="muted empty">Nothing yet. Add your first quest below.</p>}
          {custom.map((q) => row(q, true))}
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
        <div className="between"><span className="muted">Calories</span><span>{formatNumber(GOALS.calorie_goal)} kcal</span></div>
        <div className="between"><span className="muted">Protein / carbs / fat</span><span>{GOALS.protein_goal} / {GOALS.carb_goal} / {GOALS.fat_goal} g</span></div>
      </div>
    </>
  )
}

export default Goals
