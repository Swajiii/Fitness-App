import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar.tsx'
import { useAppState } from '../data/appState.ts'
import { useAuth } from '../data/authState.ts'
import { shiftDate, shortDate, todayKey } from '../data/dates.ts'
import { planFor, REST, splitPreset, WEEKDAYS, WEIGHT_GOALS } from '../data/plan.ts'
import { rankFor, xpForLevel } from '../data/progression.ts'
import { SAMPLE_PROFILE } from '../data/sampleProfile.ts'

const LOCKED = [
  { title: 'Leaderboard', text: 'Ranked by your own scoring formula.' },
  { title: 'Friends', text: 'Compare lifts by strength to body weight.' },
]

function dayStatus(ago: number, plan: string) {
  if (ago === 0) return { className: 'today', text: 'today' }
  if (SAMPLE_PROFILE.missedDaysAgo.includes(ago)) return { className: 'miss', text: 'missed' }
  if (plan === REST) return { className: 'rest', text: 'rest day' }
  return { className: 'hit', text: 'done' }
}

function Profile() {
  const { progress, split, weightGoal } = useAppState()
  const { user, signOut } = useAuth()
  const rank = rankFor(progress.level)
  const days = Array.from({ length: 28 }, (_, i) => 27 - i)

  return (
    <>
      <header className="header">
        <h1>Profile</h1>
        <Link to="/goals" className="link">Goals</Link>
      </header>

      <div className="win sys">
        <div className="row">
          <div className="rank" role="img" aria-label={`Rank ${rank}`}>{rank}</div>
          <div className="grow">
            <h3>{user?.name}</h3>
            <p className="small muted">@{user?.username} · Level {progress.level} · Iron Initiate</p>
            <ProgressBar value={progress.xp} max={xpForLevel(progress.level)} />
          </div>
        </div>
        {SAMPLE_PROFILE.stats.map((s) => (
          <div key={s.stat} className="stat">
            <b className="figure">{s.stat}</b>
            <div>
              <ProgressBar value={s.value} max={100} />
              <span className="small muted">{s.about}</span>
            </div>
            <span className="figure right">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="win">
        <div className="between">
          <h3>Training plan</h3>
          <Link to="/profile/plan" className="link">Edit ›</Link>
        </div>
        <div className="between"><span className="muted">Split</span><span>{splitPreset(split)?.label ?? 'Custom split'}</span></div>
        <div className="between"><span className="muted">Goal</span><span>{WEIGHT_GOALS.find((g) => g.value === weightGoal)!.label}</span></div>
        <div className="between">
          <span className="muted">Rest days</span>
          <span>{WEEKDAYS.filter((_, i) => split[i] === REST).map((d) => d.slice(0, 3)).join(', ') || 'None'}</span>
        </div>
      </div>

      <div className="win">
        <h3>Last 4 weeks</h3>
        <p className="small muted">Filled: done · Dashed: rest · Gold: missed</p>
        <div className="calendar">
          {days.map((ago) => {
            const date = shiftDate(todayKey(), -ago)
            const status = dayStatus(ago, planFor(split, date))
            return (
              <span key={ago} className={status.className} role="img" aria-label={`${shortDate(date)}: ${status.text}`}>
                {Number(date.slice(-2))}
              </span>
            )
          })}
        </div>
      </div>

      <div className="win">
        <h3>Titles</h3>
        <div className="item">
          <span className="grow">Iron Initiate<br /><span className="small muted">Log 25 workouts</span></span>
          <span className="tag good">Equipped</span>
        </div>
        <div className="item">
          <span className="grow">Unbroken<br /><span className="small muted">30 day streak</span></span>
          <span className="small muted">{progress.streak} / 30</span>
        </div>
      </div>

      <div className="win">
        <div className="between"><span>Body weight</span><span className="figure">{SAMPLE_PROFILE.bodyWeight} lb</span></div>
        <div className="between"><span>Units</span><span className="muted">Pounds</span></div>
      </div>

      {LOCKED.map((item) => (
        <div key={item.title} className="win locked">
          <div className="between"><h3>{item.title}</h3><span className="tag">Coming later</span></div>
          <p className="small">{item.text}</p>
        </div>
      ))}
      <button type="button" className="btn wide" onClick={signOut}>Sign out</button>
    </>
  )
}

export default Profile
