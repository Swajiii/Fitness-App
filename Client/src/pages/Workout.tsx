import { Link, useNavigate } from 'react-router-dom'
import ExerciseRow from '../components/ExerciseRow.tsx'
import { shortDate } from '../data/dates.ts'
import { formatNumber } from '../data/nutrition.ts'
import { volumeOf } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'

function Workout() {
  const { exercises, workouts, logs, active, startWorkout } = useWorkout()
  const navigate = useNavigate()
  const recent = [...workouts].reverse().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  // The exercises trained most recently, newest first
  const lifts = [...new Set(recent.flatMap((w) => logs.filter((l) => l.workout_id === w.id).map((l) => l.exercise_id)))]
    .slice(0, 5)
    .map((id) => exercises.find((e) => e.id === id)!)

  function start() {
    startWorkout()
    navigate('/workout/active')
  }

  return (
    <>
      <h1>Workout</h1>
      <div className="win sys">
        <h3>{active ? active.name : 'Push Day'}</h3>
        <p className="small muted">{active ? 'Workout in progress' : 'Chest, shoulders, triceps'}</p>
        <button type="button" className="btn primary wide" onClick={start}>
          {active ? 'Resume workout' : 'Start workout'}
        </button>
      </div>
      <div className="pair">
        <Link to="/workout/note" className="win">
          <h3>Write a note</h3>
          <p className="small muted">Type it how you like</p>
        </Link>
        <Link to="/workout/exercises" className="win">
          <h3>Exercise list</h3>
          <p className="small muted">Search and pick</p>
        </Link>
      </div>

      <h2 className="section">Your lifts</h2>
      <div className="win">
        {lifts.map((e) => (
          <Link key={e.id} to={`/workout/exercises/${e.id}`} className="item">
            <ExerciseRow exercise={e} />
          </Link>
        ))}
      </div>

      <h2 className="section">History</h2>
      <div className="win">
        {recent.map((w) => {
          const sets = logs.filter((l) => l.workout_id === w.id).flatMap((l) => l.sets)
          return (
            <div key={w.id} className="item">
              <span className="grow">
                {w.name}
                <br />
                <span className="small muted">{shortDate(w.date)} · {sets.length} sets</span>
              </span>
              <span className="small">{formatNumber(volumeOf(sets))} lb volume</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

export default Workout
