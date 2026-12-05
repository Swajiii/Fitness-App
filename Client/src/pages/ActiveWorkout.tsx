import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.tsx'
import { recordsFor, sessionsFor, weightLabel } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'

function Timer({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.floor((now - since) / 1000))
  return <span className="figure timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
}

function ActiveWorkout() {
  const workout = useWorkout()
  const { active, exercises, workouts, logs } = workout
  const navigate = useNavigate()

  if (!active) {
    return (
      <>
        <PageHeader title="Workout" back="/workout" />
        <p className="muted">No workout in progress.</p>
        <button type="button" className="btn primary wide" onClick={workout.startWorkout}>Start empty workout</button>
      </>
    )
  }

  return (
    <>
      <PageHeader title={active.name} back="/workout">
        <Timer since={active.startedAt} />
      </PageHeader>
      {active.exercises.length === 0 && <p className="muted empty">No exercises yet. Add your first one below.</p>}
      {active.exercises.map((draft, i) => {
        const exercise = exercises.find((e) => e.id === draft.exercise_id)!
        const records = recordsFor(sessionsFor(exercise.id, workouts, logs))
        return (
          <section key={exercise.id} className="win">
            <div className="between">
              <h3>{exercise.name}</h3>
              <Link to={`/workout/exercises/${exercise.id}?from=active`} className="link">Records ›</Link>
            </div>
            <p className="small muted">
              {records
                ? `Last ${weightLabel(records.last.weight)} × ${records.last.reps} · Max ${weightLabel(records.max.weight)} × ${records.max.reps}`
                : 'First time logging this'}
            </p>
            <div className="sets small muted"><span>Set</span><span>Weight (lb)</span><span>Reps</span><span>Done</span></div>
            {draft.sets.map((set, j) => (
              <div key={j} className="sets">
                <span className="figure">{j + 1}</span>
                <input inputMode="decimal" aria-label={`${exercise.name} weight, set ${j + 1}`} value={set.weight} placeholder="0" onChange={(e) => workout.editSet(i, j, { weight: e.target.value })} />
                <input inputMode="numeric" aria-label={`${exercise.name} reps, set ${j + 1}`} value={set.reps} onChange={(e) => workout.editSet(i, j, { reps: e.target.value })} />
                <button type="button" className="tick" aria-pressed={set.done} aria-label={`${exercise.name} set ${j + 1} done`} onClick={() => workout.toggleSet(i, j)}>✓</button>
              </div>
            ))}
            <div className="between">
              <button type="button" className="link" onClick={() => workout.addSet(i)}>+ Add set</button>
              <button type="button" className="link" onClick={() => workout.removeSet(i)}>
                {draft.sets.length > 1 ? 'Remove last set' : 'Remove exercise'}
              </button>
            </div>
          </section>
        )
      })}
      <p className="small muted">Only sets marked done are saved.</p>
      <Link to="/workout/exercises?add=1" className="btn wide">Add exercise</Link>
      <button type="button" className="btn primary wide" onClick={() => workout.finishWorkout() && navigate('/')}>Finish workout</button>
      <button type="button" className="btn wide" onClick={() => { workout.discardWorkout(); navigate('/workout') }}>Discard workout</button>
    </>
  )
}

export default ActiveWorkout
