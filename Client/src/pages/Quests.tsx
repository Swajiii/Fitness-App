import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar.tsx'
import { useAppState } from '../data/appState.ts'
import { shiftDate, todayKey } from '../data/dates.ts'
import { formatNumber, totalOf } from '../data/nutrition.ts'
import { dayLabel, planFor, REST, WEIGHT_GOALS } from '../data/plan.ts'
import { nextRank, rankFor, xpForLevel } from '../data/progression.ts'
import type { Quest } from '../data/types.ts'

const SOURCES: Record<Quest['source'], { label: string; className: string }> = {
  system: { label: 'System', className: 'tag' },
  custom: { label: 'Custom', className: 'tag custom' },
  penalty: { label: 'Penalty', className: 'tag warn' },
}

function Quests() {
  const { progress, activeQuests, missed, entries, goals, split, weightGoal, todayPlan, toggleQuest } = useAppState()
  const rest = todayPlan === REST
  const done = activeQuests.filter((q) => q.done).length
  const owesPenalty = activeQuests.some((q) => q.source === 'penalty' && !q.done)
  const rank = rankFor(progress.level)
  const upcoming = nextRank(progress.level)
  const eaten = totalOf(entries.filter((e) => e.date === todayKey()), 'calories')
  const tomorrow = planFor(split, shiftDate(todayKey(), 1))
  const goalLabel = WEIGHT_GOALS.find((g) => g.value === weightGoal)!.label

  return (
    <>
      <div className="row hero">
        <div className="rank" role="img" aria-label={`Rank ${rank}`}>{rank}</div>
        <div className="grow">
          <div className="between">
            <h1>Level {progress.level}</h1>
            <span className={owesPenalty ? 'tag warn' : 'tag'}>{owesPenalty ? 'Streak at risk' : `${progress.streak} day streak`}</span>
          </div>
          <div className="between small muted">
            <span>{formatNumber(progress.xp)} / {formatNumber(xpForLevel(progress.level))} XP</span>
            {upcoming && <span>{upcoming.rank} rank at level {upcoming.minLevel}</span>}
          </div>
          <ProgressBar value={progress.xp} max={xpForLevel(progress.level)} />
        </div>
      </div>

      <Link to="/profile/plan" className="win block between">
        <span>
          Today: <b>{dayLabel(todayPlan)}</b>
          <br />
          <span className="small muted">{goalLabel} · Tomorrow: {dayLabel(tomorrow)}</span>
        </span>
        <span className="link">Plan ›</span>
      </Link>

      {owesPenalty && (
        <div className="win caution">
          <h3>Penalty quest</h3>
          <p className="small muted">
            Missed yesterday: {missed.join(', ')}. Finish the penalty quest today to keep your {progress.streak} day streak.
          </p>
        </div>
      )}
      {rest && (
        <div className="win">
          <h3>Rest day</h3>
          <p className="small muted">Your split has no workout today.</p>
        </div>
      )}

      <div className="win sys">
        <div className="between">
          <h3>Daily quests</h3>
          <span className="small muted">{done} of {activeQuests.length} done</span>
        </div>
        {activeQuests.length === 0 && <p className="muted empty">No quests yet. Add one in Manage goals.</p>}
        {activeQuests.map((q) => (
          <button key={q.id} type="button" className={q.done ? 'item quest done' : 'item quest'} aria-pressed={q.done} onClick={() => toggleQuest(q.id)}>
            <span className="check"><b>{q.done ? '✓' : ''}</b></span>
            <span className="grow">
              <span className="quest-name">{q.name}</span>
              <br />
              <span className={SOURCES[q.source].className}>{SOURCES[q.source].label}</span>{' '}
              <span className="small muted">{q.stat}</span>
            </span>
            {q.xp > 0 && <span className="xp">+{q.xp} XP</span>}
          </button>
        ))}
        <Link to="/goals" className="btn wide">Manage goals</Link>
      </div>

      <h2 className="section">Today</h2>
      <Link to="/food" className="win block">
        <div className="between">
          <span>Calories eaten</span>
          <span className="figure">{formatNumber(eaten)} / {formatNumber(goals.calorie_goal)}</span>
        </div>
        <ProgressBar value={eaten} max={goals.calorie_goal} />
      </Link>
      <Link to="/workout" className="win block between">
        <span>{rest ? 'Browse exercises' : `${dayLabel(todayPlan)} workout`}</span>
        <span className="link">View ›</span>
      </Link>
    </>
  )
}

export default Quests
