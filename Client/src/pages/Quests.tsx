import { Link } from 'react-router-dom'
import Chips from '../components/Chips.tsx'
import ProgressBar from '../components/ProgressBar.tsx'
import { useAppState } from '../data/appState.ts'
import { todayKey } from '../data/dates.ts'
import { formatNumber, totalOf } from '../data/nutrition.ts'
import { nextRank, rankFor, xpForLevel } from '../data/progression.ts'
import { GOALS } from '../data/sampleData.ts'

const DAY_TYPES = [
  { value: 'train', label: 'Training day' },
  { value: 'rest', label: 'Rest day' },
  { value: 'missed', label: 'After a miss' },
] as const

function Quests() {
  const { progress, activeQuests, entries, dayType, setDayType, toggleQuest, completeRecovery } = useAppState()
  const rest = dayType === 'rest'
  const missed = dayType === 'missed'
  const quests = activeQuests.filter((q) => !(rest && q.stat === 'STR'))
  const done = quests.filter((q) => q.done).length
  const rank = rankFor(progress.level)
  const upcoming = nextRank(progress.level)
  const eaten = totalOf(entries.filter((e) => e.date === todayKey()), 'calories')

  return (
    <>
      <div className="row hero">
        <div className="rank" role="img" aria-label={`Rank ${rank}`}>{rank}</div>
        <div className="grow">
          <div className="between">
            <h1>Level {progress.level}</h1>
            <span className={missed ? 'tag warn' : 'tag'}>{missed ? 'Streak broken' : `${progress.streak} day streak`}</span>
          </div>
          <div className="between small muted">
            <span>{formatNumber(progress.xp)} / {formatNumber(xpForLevel(progress.level))} XP</span>
            {upcoming && <span>{upcoming.rank} rank at level {upcoming.minLevel}</span>}
          </div>
          <ProgressBar value={progress.xp} max={xpForLevel(progress.level)} />
        </div>
      </div>

      <div className="small muted">Preview a type of day (sample control)</div>
      <Chips label="Preview a type of day" options={DAY_TYPES} value={dayType} onChange={setDayType} />

      {missed && (
        <div className="win caution">
          <div className="between">
            <h3>Recovery quest</h3>
            <span className="tag warn">Optional</span>
          </div>
          <p className="small muted">
            Yesterday's quests were missed. Finish this today to restore your {progress.streak} day streak. Your level and
            rank are safe either way.
          </p>
          <p>Walk 20 minutes and log every meal</p>
          <button type="button" className="btn primary wide" onClick={completeRecovery}>Complete recovery quest</button>
        </div>
      )}
      {rest && (
        <div className="win">
          <h3>Rest day</h3>
          <p className="small muted">No workout quest today. Your streak stays intact.</p>
        </div>
      )}

      <div className="win sys">
        <div className="between">
          <h3>Daily quests</h3>
          <span className="small muted">{done} of {quests.length} done</span>
        </div>
        {quests.length === 0 && <p className="muted empty">No quests yet. Add one in Manage goals.</p>}
        {quests.map((q) => (
          <button key={q.id} type="button" className={q.done ? 'item quest done' : 'item quest'} aria-pressed={q.done} onClick={() => toggleQuest(q.id)}>
            <span className="check"><b>{q.done ? '✓' : ''}</b></span>
            <span className="grow">
              <span className="quest-name">{q.name}</span>
              <br />
              <span className={q.source === 'custom' ? 'tag custom' : 'tag'}>{q.source === 'custom' ? 'Custom' : 'System'}</span>{' '}
              <span className="small muted">{q.stat}</span>
            </span>
            <span className="xp">+{q.xp} XP</span>
          </button>
        ))}
        <Link to="/goals" className="btn wide">Manage goals</Link>
      </div>

      <h2 className="section">Today</h2>
      <Link to="/food" className="win block">
        <div className="between">
          <span>Calories eaten</span>
          <span className="figure">{formatNumber(eaten)} / {formatNumber(GOALS.calorie_goal)}</span>
        </div>
        <ProgressBar value={eaten} max={GOALS.calorie_goal} />
      </Link>
      <Link to="/workout" className="win block between">
        <span>{rest ? 'Next: Pull Day tomorrow' : 'Push Day · 2 exercises planned'}</span>
        <span className="link">View ›</span>
      </Link>
    </>
  )
}

export default Quests
