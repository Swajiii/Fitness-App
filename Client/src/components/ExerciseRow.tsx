import { recordsFor, sessionsFor, weightLabel } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'
import type { Exercise } from '../data/workoutTypes.ts'

// Name with last and max sets, used inside the exercise lists
function ExerciseRow({ exercise }: { exercise: Exercise }) {
  const { workouts, logs } = useWorkout()
  const records = recordsFor(sessionsFor(exercise.id, workouts, logs))
  return (
    <>
      <span className="grow">
        {exercise.name} {exercise.is_custom && <span className="tag custom">Custom</span>}
        <br />
        <span className="small muted">
          {records ? `Last ${weightLabel(records.last.weight)} × ${records.last.reps}` : 'No sets yet'}
        </span>
      </span>
      {records && (
        <span className="small right">
          Max
          <br />
          <b className="figure">{weightLabel(records.max.weight)} × {records.max.reps}</b>
        </span>
      )}
    </>
  )
}

export default ExerciseRow
