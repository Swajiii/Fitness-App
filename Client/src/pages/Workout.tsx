import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Chips from '../components/Chips.tsx'
import ExerciseBrowser from '../components/ExerciseBrowser.tsx'
import ExerciseRow from '../components/ExerciseRow.tsx'
import { useAppState } from '../data/appState.ts'
import { shortDate } from '../data/dates.ts'
import { dayLabel } from '../data/plan.ts'
import { countOf } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'

const TABS = [
  { value: 'exercises', label: 'Exercises' },
  { value: 'mine', label: 'My workouts' },
  { value: 'history', label: 'History' },
]

function Workout() {
  const { exercises, workouts, logs, routines, active, startWorkout, startRoutine, addExercise } = useWorkout()
  const { todayPlan, showToast } = useAppState()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((t) => t.value === params.get('tab'))?.value ?? 'exercises'
  const history = [...workouts].reverse().sort((a, b) => b.date.localeCompare(a.date))

  function start() {
    startWorkout()
    navigate('/workout/active')
  }

  function add(id: string) {
    addExercise(id)
    showToast('Added to your workout')
  }

  return (
    <>
      <h1>Workout</h1>
      <div className="win sys">
        <h3>{active ? active.name : dayLabel(todayPlan)}</h3>
        <p className="small muted">
          {active ? `In progress · ${countOf(active.exercises.length, 'exercise')}` : 'Starts empty, add exercises as you go'}
        </p>
        <button type="button" className="btn primary wide" onClick={start}>
          {active ? 'Resume workout' : 'Start workout'}
        </button>
      </div>

      <Chips label="Workout sections" options={TABS} value={tab} onChange={(value) => setParams({ tab: value }, { replace: true })} />

      {tab === 'exercises' && (
        <ExerciseBrowser>
          {(e) => {
            const added = active?.exercises.some((x) => x.exercise_id === e.id)
            return (
              <div key={e.id} className="item">
                <Link to={`/workout/exercises/${e.id}`} className="row grow">
                  <ExerciseRow exercise={e} />
                </Link>
                <button type="button" className="btn small" disabled={added} aria-label={added ? `${e.name} is in your workout` : `Add ${e.name} to your workout`} onClick={() => add(e.id)}>
                  {added ? 'Added' : 'Add'}
                </button>
              </div>
            )
          }}
        </ExerciseBrowser>
      )}

      {tab === 'mine' && (
        <>
          {routines.length === 0 && <p className="muted empty">You haven't created a workout yet.</p>}
          {routines.map((r) => (
            <div key={r.id} className="win">
              <div className="between">
                <h3>{r.name}</h3>
                <Link to={`/workout/routines/${r.id}`} className="link">Edit ›</Link>
              </div>
              <p className="small muted">{r.exercise_ids.map((id) => exercises.find((e) => e.id === id)!.name).join(', ')}</p>
              <button type="button" className="btn wide" onClick={() => startRoutine(r.id) && navigate('/workout/active')}>Start this workout</button>
            </div>
          ))}
          <Link to="/workout/routines/new" className="btn primary wide">Create a workout</Link>
        </>
      )}

      {tab === 'history' && (
        <div className="win">
          {history.map((w) => {
            const done = logs.filter((l) => l.workout_id === w.id)
            const sets = done.flatMap((l) => l.sets)
            return (
              <Link key={w.id} to={`/workout/history/${w.id}`} className="item">
                <span className="grow">
                  {w.name}
                  <br />
                  <span className="small muted">{shortDate(w.date)} · {countOf(done.length, 'exercise')} · {countOf(sets.length, 'set')}</span>
                </span>
                <span className="muted">›</span>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}

export default Workout
