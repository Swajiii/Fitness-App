import { useState, type FormEvent } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.tsx'
import WeightChart from '../components/WeightChart.tsx'
import { useAppState } from '../data/appState.ts'
import { shortDate } from '../data/dates.ts'
import { formatNumber } from '../data/nutrition.ts'
import { recordsFor, sessionsFor, weightLabel, type SetRecord } from '../data/records.ts'
import { useWorkout } from '../data/workoutState.ts'
import { MAX_WEIGHT } from '../data/workoutTypes.ts'

function RecordCard({ title, set }: { title: string; set: SetRecord }) {
  return (
    <div className="win sys">
      <div className="small muted">{title}</div>
      <div className="figure big">{weightLabel(set.weight)}</div>
      <div>{set.reps} reps</div>
      <div className="small muted">{shortDate(set.date)}</div>
    </div>
  )
}

function ExerciseRecords() {
  const { exerciseId = '' } = useParams()
  const [params] = useSearchParams()
  const { exercises, workouts, logs, oneRepMaxes, saveOneRepMax, active, addExercise } = useWorkout()
  const { showToast } = useAppState()
  const [showMax, setShowMax] = useState(false)
  const [entry, setEntry] = useState('')
  const exercise = exercises.find((e) => e.id === exerciseId)
  if (!exercise) return <Navigate to="/workout/exercises" replace />

  const sessions = sessionsFor(exerciseId, workouts, logs)
  const records = recordsFor(sessions)
  const tested = oneRepMaxes[exerciseId]
  const added = active?.exercises.some((e) => e.exercise_id === exerciseId)
  const from = params.get('from')
  const back = from === 'active' ? '/workout/active' : workouts.some((w) => w.id === from) ? `/workout/history/${from}` : '/workout'

  function add() {
    addExercise(exerciseId)
    showToast('Added to your workout')
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const weight = Number(entry)
    if (!(weight > 0 && weight <= MAX_WEIGHT)) return showToast('Enter a weight above 0')
    saveOneRepMax(exerciseId, Math.round(weight * 100) / 100)
    setEntry('')
    showToast('1 rep max saved')
  }

  return (
    <>
      <PageHeader title={exercise.name} back={back} />
      <div className="chips">
        <span className={exercise.is_custom ? 'tag custom' : 'tag'}>{exercise.is_custom ? 'Custom exercise' : exercise.primary_muscle}</span>
      </div>

      {records ? (
        <div className="pair">
          <RecordCard title="All-time max" set={records.max} />
          <RecordCard title="Last time" set={records.last} />
        </div>
      ) : (
        <p className="muted empty">No sets logged yet.</p>
      )}

      <button type="button" className="btn primary wide spaced-bottom" disabled={added} onClick={add}>
        {added ? 'In your current workout' : 'Add to current workout'}
      </button>

      <div className="win">
        <div className="between">
          <span>Show 1 rep max</span>
          <button type="button" className="chip" aria-pressed={showMax} onClick={() => setShowMax(!showMax)}>{showMax ? 'On' : 'Off'}</button>
        </div>
        {showMax && (
          <form onSubmit={submit} noValidate>
            <div className="pair">
              <div>
                <div className="small muted">Tested (you entered)</div>
                <div className="figure big">{tested ? `${tested} lb` : 'None'}</div>
              </div>
              <div>
                <div className="small muted">Estimated from sets</div>
                <div className="figure big">{records?.estimatedMax ? `${formatNumber(records.estimatedMax)} lb` : 'n/a'}</div>
              </div>
            </div>
            <label htmlFor="max">Enter a tested 1 rep max (lb)</label>
            <div className="row">
              <input id="max" inputMode="decimal" value={entry} placeholder="e.g. 200" onChange={(e) => setEntry(e.target.value)} />
              <button type="submit" className="btn">Save</button>
            </div>
          </form>
        )}
      </div>

      {records && (
        <>
          <div className="win">
            <h3>Heaviest weight per session (lb)</h3>
            <WeightChart sessions={sessions} />
          </div>
          <h2 className="section">History</h2>
          <div className="win">
            {[...sessions].reverse().map((s) => (
              <div key={s.id} className="item">
                <span className="muted">{shortDate(s.date)}</span>
                <span className="grow right">{s.sets.map((x) => `${x.weight || 'BW'} × ${x.reps}`).join(', ')}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

export default ExerciseRecords
