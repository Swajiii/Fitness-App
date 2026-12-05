import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import ExerciseBrowser from '../components/ExerciseBrowser.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { useAppState } from '../data/appState.ts'
import { useWorkout } from '../data/workoutState.ts'

const BACK = '/workout?tab=mine'

// Builds a new workout, or edits one the user already made
function RoutineEditor() {
  const { routineId } = useParams()
  const { exercises, routines, saveRoutine, deleteRoutine } = useWorkout()
  const { showToast } = useAppState()
  const navigate = useNavigate()
  const existing = routines.find((r) => r.id === routineId)
  const [name, setName] = useState(existing?.name ?? '')
  const [ids, setIds] = useState(existing?.exercise_ids ?? [])
  if (routineId !== 'new' && !existing) return <Navigate to={BACK} replace />

  const toggle = (id: string) => setIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  function save() {
    if (!name.trim()) return showToast('Name your workout first')
    if (ids.length === 0) return showToast('Pick at least one exercise')
    saveRoutine({ id: existing?.id, name: name.trim(), exercise_ids: ids })
    showToast('Workout saved to My workouts')
    navigate(BACK)
  }

  return (
    <>
      <PageHeader title={existing ? 'Edit workout' : 'Create a workout'} back={BACK} />
      <label htmlFor="routine-name">Name</label>
      <input id="routine-name" value={name} maxLength={40} placeholder="e.g. Chest and arms" onChange={(e) => setName(e.target.value)} />

      <div className="win sys spaced-top">
        <h3>In this workout</h3>
        {ids.length === 0 && <p className="small muted empty">Pick exercises from the list below.</p>}
        {ids.map((id, i) => {
          const exercise = exercises.find((e) => e.id === id)
          return (
            <div key={id} className="item">
              <span className="muted">{i + 1}</span>
              <span className="grow">{exercise?.name}</span>
              <button type="button" className="link" aria-label={`Remove ${exercise?.name}`} onClick={() => toggle(id)}>Remove</button>
            </div>
          )
        })}
        <button type="button" className="btn primary wide" onClick={save}>Save workout</button>
        {existing && (
          <button type="button" className="btn wide" onClick={() => { deleteRoutine(existing.id); navigate(BACK) }}>Delete workout</button>
        )}
      </div>

      <ExerciseBrowser onCreate={toggle}>
        {(e) => (
          <button key={e.id} type="button" className="item" aria-pressed={ids.includes(e.id)} onClick={() => toggle(e.id)}>
            <span className="grow">
              {e.name} {e.is_custom && <span className="tag custom">Custom</span>}
              <br />
              <span className="small muted">{e.primary_muscle}</span>
            </span>
            <span className="link">{ids.includes(e.id) ? '✓ Picked' : '+ Pick'}</span>
          </button>
        )}
      </ExerciseBrowser>
    </>
  )
}

export default RoutineEditor
