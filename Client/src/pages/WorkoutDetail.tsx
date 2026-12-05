import { Link, Navigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.tsx'
import { shortDate } from '../data/dates.ts'
import { countOf, weightLabel } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'

// What was done in one past workout
function WorkoutDetail() {
  const { workoutId } = useParams()
  const { exercises, workouts, logs } = useWorkout()
  const workout = workouts.find((w) => w.id === workoutId)
  if (!workout) return <Navigate to="/workout?tab=history" replace />
  const done = logs.filter((l) => l.workout_id === workout.id)
  const sets = done.flatMap((l) => l.sets)

  return (
    <>
      <PageHeader title={workout.name} back="/workout?tab=history" />
      <p className="small muted">
        {shortDate(workout.date)} · {countOf(done.length, 'exercise')} · {countOf(sets.length, 'set')}
      </p>
      {done.map((log) => {
        const exercise = exercises.find((e) => e.id === log.exercise_id)!
        return (
          <section key={log.id} className="win">
            <div className="between">
              <h3>{exercise.name}</h3>
              <Link to={`/workout/exercises/${exercise.id}?from=${workout.id}`} className="link">Records ›</Link>
            </div>
            {log.sets.map((set, i) => (
              <div key={i} className="item">
                <span className="muted">Set {i + 1}</span>
                <span className="grow right">{weightLabel(set.weight)} × {set.reps} reps</span>
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}

export default WorkoutDetail
