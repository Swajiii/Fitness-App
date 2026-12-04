import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.tsx'
import { parseNote } from '../data/noteParser.ts'
import { weightLabel } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'

function WorkoutNote() {
  const { note, setNote, saveNote, exercises } = useWorkout()
  const navigate = useNavigate()
  const lines = parseNote(note, exercises)

  return (
    <>
      <PageHeader title="Workout note" back="/workout" />
      <label htmlFor="note">One exercise per line. Weight x reps (x sets).</label>
      <textarea id="note" value={note} spellCheck={false} placeholder="bench 135x8, 155x5" onChange={(e) => setNote(e.target.value)} />
      <h2 className="section">What will be saved</h2>
      {lines.length === 0 && <p className="muted">Start typing to see your sets here.</p>}
      {lines.map((line, i) =>
        line.ok ? (
          <div key={i} className="win">
            <div className="between">
              <h3>{line.name}</h3>
              <span className={line.exerciseId ? 'tag good' : 'tag custom'}>{line.exerciseId ? 'Matched' : 'New custom exercise'}</span>
            </div>
            <p>{line.sets.map((s) => `${weightLabel(s.weight)} × ${s.reps}`).join(' · ')}</p>
            {line.skipped.length > 0 && <p className="small caution-text">Won't be saved: {line.skipped.join(', ')}</p>}
          </div>
        ) : (
          <div key={i} className="win caution">
            <span className="tag warn">Can't read this line</span>
            <p>{line.raw}</p>
            <p className="small muted">Write the name first, then weight x reps, like: bench 135x8</p>
          </div>
        ),
      )}
      <button type="button" className="btn primary wide" onClick={() => saveNote() && navigate('/workout')}>Save workout</button>
    </>
  )
}

export default WorkoutNote
