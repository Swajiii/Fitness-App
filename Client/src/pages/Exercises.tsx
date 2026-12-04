import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Chips from '../components/Chips.tsx'
import ExerciseRow from '../components/ExerciseRow.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { useWorkout } from '../data/workoutState.ts'

const FILTERS = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Custom'].map((f) => ({ value: f, label: f }))

// Browses exercises, or picks one for the current workout when opened with ?add=1
function Exercises() {
  const { exercises, addExercise } = useWorkout()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const adding = params.has('add')
  const results = exercises.filter(
    (e) =>
      (filter === 'All' || (filter === 'Custom' ? e.is_custom : e.primary_muscle === filter)) &&
      e.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  function pick(id: string) {
    addExercise(id)
    navigate('/workout/active', { replace: true })
  }

  return (
    <>
      <PageHeader title={adding ? 'Add exercise' : 'Exercises'} back={adding ? '/workout/active' : '/workout'} />
      <input aria-label="Search exercises" placeholder="Search exercises" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Chips label="Muscle group" options={FILTERS} value={filter} onChange={setFilter} />
      {results.length === 0 && <p className="muted">No match. Log it in a workout note to create it.</p>}
      {results.map((e) =>
        adding ? (
          <button key={e.id} type="button" className="item" onClick={() => pick(e.id)}>
            <ExerciseRow exercise={e} />
          </button>
        ) : (
          <Link key={e.id} to={`/workout/exercises/${e.id}`} className="item">
            <ExerciseRow exercise={e} />
          </Link>
        ),
      )}
    </>
  )
}

export default Exercises
