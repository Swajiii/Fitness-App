import { useState, type FormEvent, type ReactNode } from 'react'
import { useWorkout } from '../data/workoutState.ts'
import { MUSCLES, type Exercise } from '../data/workoutTypes.ts'
import Chips from './Chips.tsx'

const FILTERS = ['All', ...MUSCLES, 'Custom'].map((f) => ({ value: f, label: f }))

type Props = {
  children: (exercise: Exercise) => ReactNode // how each result is shown
  onCreate?: (id: string) => void
}

// Search, muscle filters and adding your own exercise, shared by every place that lists exercises
function ExerciseBrowser({ children, onCreate }: Props) {
  const { exercises, createExercise } = useWorkout()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [muscle, setMuscle] = useState(MUSCLES[0])
  const results = exercises.filter(
    (e) =>
      (filter === 'All' || (filter === 'Custom' ? e.is_custom : e.primary_muscle === filter)) &&
      e.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  function submit(e: FormEvent) {
    e.preventDefault()
    const id = createExercise(name, muscle)
    if (!id) return
    setName('')
    setCreating(false)
    setSearch('')
    setFilter('All')
    onCreate?.(id)
  }

  return (
    <>
      <input aria-label="Search exercises" placeholder="Search exercises" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Chips label="Muscle group" options={FILTERS} value={filter} onChange={setFilter} />
      {creating ? (
        <form className="win" onSubmit={submit}>
          <h3>Your own exercise</h3>
          <label htmlFor="exercise-name">Name</label>
          <input id="exercise-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="exercise-muscle">Muscle group</label>
          <select id="exercise-muscle" value={muscle} onChange={(e) => setMuscle(e.target.value)}>
            {MUSCLES.map((m) => <option key={m}>{m}</option>)}
          </select>
          <button type="submit" className="btn primary wide">Create exercise</button>
          <button type="button" className="btn wide" onClick={() => setCreating(false)}>Cancel</button>
        </form>
      ) : (
        <button type="button" className="link" onClick={() => { setName(search.trim()); setCreating(true) }}>+ Create your own exercise</button>
      )}
      {results.length === 0 && <p className="muted empty">No match.</p>}
      {results.map(children)}
    </>
  )
}

export default ExerciseBrowser
