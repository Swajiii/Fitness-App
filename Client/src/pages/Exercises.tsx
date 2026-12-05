import { useNavigate } from 'react-router-dom'
import ExerciseBrowser from '../components/ExerciseBrowser.tsx'
import ExerciseRow from '../components/ExerciseRow.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { useWorkout } from '../data/workoutState.ts'

// Picks an exercise for the current workout
function Exercises() {
  const { addExercise } = useWorkout()
  const navigate = useNavigate()

  function pick(id: string) {
    addExercise(id)
    navigate('/workout/active', { replace: true })
  }

  return (
    <>
      <PageHeader title="Add exercise" back="/workout/active" />
      <ExerciseBrowser onCreate={pick}>
        {(e) => (
          <button key={e.id} type="button" className="item" onClick={() => pick(e.id)}>
            <ExerciseRow exercise={e} />
          </button>
        )}
      </ExerciseBrowser>
    </>
  )
}

export default Exercises
