import { useState, type ReactNode } from 'react'
import { useAppState } from './appState.ts'
import { todayKey } from './dates.ts'
import { parseNote } from './noteParser.ts'
import { PUSH_DAY_QUEST } from './progression.ts'
import { recordsFor, sessionsFor } from './records.ts'
import { PUSH_DAY_PLAN, SAMPLE_EXERCISES, SAMPLE_LOGS, SAMPLE_ONE_REP_MAXES, SAMPLE_WORKOUTS } from './sampleWorkouts.ts'
import { WorkoutContext, type WorkoutState } from './workoutState.ts'
import {
  MAX_REPS, MAX_SETS, MAX_WEIGHT,
  type ActiveWorkout, type DraftExercise, type DraftSet, type Exercise, type ExerciseLog, type LoggedSet,
} from './workoutTypes.ts'

const SAMPLE_NOTE = 'bench 135x8, 155x5\nincline db press 55x10, 55x9\ncable fly 30 x 12 x 3'

// Returns null when the typed values can't be saved. A blank weight means bodyweight.
function readSet({ weight, reps }: DraftSet): LoggedSet | null {
  const w = Number(weight || 0)
  const r = Number(reps)
  if (!(w >= 0 && w <= MAX_WEIGHT) || !Number.isInteger(r) || r < 1 || r > MAX_REPS) return null
  return { weight: Math.round(w * 100) / 100, reps: r }
}

// Holds workouts in memory, so they reset on refresh
function WorkoutProvider({ children }: { children: ReactNode }) {
  const { activeQuests, toggleQuest, showMoment, showToast } = useAppState()
  const [exercises, setExercises] = useState(SAMPLE_EXERCISES)
  const [workouts, setWorkouts] = useState(SAMPLE_WORKOUTS)
  const [logs, setLogs] = useState(SAMPLE_LOGS)
  const [oneRepMaxes, setOneRepMaxes] = useState(SAMPLE_ONE_REP_MAXES)
  const [note, setNote] = useState(SAMPLE_NOTE)
  const [active, setActive] = useState<ActiveWorkout | null>(null)

  // New exercises start with the weight and reps from last time
  function draftFor(exerciseId: string): DraftExercise {
    const previous = sessionsFor(exerciseId, workouts, logs).at(-1)?.sets
    const sets = (previous ?? [null]).map((s) => ({
      weight: s ? String(s.weight) : '',
      reps: s ? String(s.reps) : '',
      done: false,
    }))
    return { exercise_id: exerciseId, sets, celebrated: 0 }
  }

  const newWorkout = (name: string, ids: string[]): ActiveWorkout => ({
    name,
    startedAt: Date.now(),
    exercises: ids.map(draftFor),
  })

  function updateExercise(index: number, change: (e: DraftExercise) => DraftExercise) {
    setActive((a) => a && { ...a, exercises: a.exercises.map((e, i) => (i === index ? change(e) : e)) })
  }

  function save(name: string, entries: Omit<ExerciseLog, 'id' | 'workout_id'>[]) {
    const id = crypto.randomUUID()
    setWorkouts((list) => [...list, { id, name, date: todayKey() }])
    setLogs((list) => [...list, ...entries.map((e) => ({ ...e, id: crypto.randomUUID(), workout_id: id }))])
  }

  function toggleSet(exerciseIndex: number, setIndex: number) {
    const draft = active?.exercises[exerciseIndex]
    if (!draft) return
    const target = draft.sets[setIndex]
    const done = !target.done
    const value = readSet(target)
    if (done && !value) return showToast('Enter reps (and weight, if any) before marking the set done')

    // A record means beating the saved max, and only celebrates once per weight
    const records = recordsFor(sessionsFor(draft.exercise_id, workouts, logs))
    const isRecord = done && value && records && value.weight > Math.max(records.max.weight, draft.celebrated)
    updateExercise(exerciseIndex, (e) => ({
      ...e,
      celebrated: isRecord ? value.weight : e.celebrated,
      sets: e.sets.map((s, i) => (i === setIndex ? { ...s, done } : s)),
    }))
    if (isRecord) {
      const name = exercises.find((e) => e.id === draft.exercise_id)!.name
      showMoment({
        kicker: 'New record',
        title: `${value.weight} lb × ${value.reps}`,
        text: `${name} · previous max ${records.max.weight} lb`,
      })
    }
  }

  function finishWorkout() {
    if (!active) return false
    const entries = active.exercises
      .map((e) => ({
        exercise_id: e.exercise_id,
        sets: e.sets.filter((s) => s.done).map(readSet).filter((s) => s !== null),
      }))
      .filter((e) => e.sets.length > 0)
    if (entries.length === 0) {
      showToast('Mark at least one set done before finishing')
      return false
    }
    save(active.name, entries)
    setActive(null)
    showToast('Workout saved')
    const quest = activeQuests.find((q) => q.name === PUSH_DAY_QUEST && !q.done)
    if (quest && active.name === 'Push Day') toggleQuest(quest.id)
    return true
  }

  function saveNote() {
    const lines = parseNote(note, exercises).filter((l) => l.ok)
    if (lines.length === 0) {
      showToast('Add at least one line that can be read')
      return false
    }
    const created: Exercise[] = []
    const entries = new Map<string, LoggedSet[]>()
    for (const line of lines) {
      let id = line.exerciseId ?? created.find((e) => e.name === line.name)?.id
      if (!id) {
        id = crypto.randomUUID()
        created.push({ id, name: line.name, primary_muscle: 'Custom', is_custom: true })
      }
      entries.set(id, [...(entries.get(id) ?? []), ...line.sets])
    }
    setExercises((list) => [...list, ...created])
    save('Workout note', [...entries].map(([exercise_id, sets]) => ({ exercise_id, sets })))
    setNote('')
    showToast(`Saved ${entries.size} ${entries.size === 1 ? 'exercise' : 'exercises'}`)
    return true
  }

  const value: WorkoutState = {
    exercises,
    workouts,
    logs,
    oneRepMaxes,
    saveOneRepMax: (id, weight) => setOneRepMaxes((all) => ({ ...all, [id]: weight })),
    note,
    setNote,
    saveNote,
    active,
    startWorkout: () => setActive((a) => a ?? newWorkout('Push Day', PUSH_DAY_PLAN)),
    discardWorkout: () => setActive(null),
    finishWorkout,
    addExercise: (id) => {
      if (active?.exercises.some((e) => e.exercise_id === id)) return showToast('Already in this workout')
      setActive(active ? { ...active, exercises: [...active.exercises, draftFor(id)] } : newWorkout('Workout', [id]))
    },
    addSet: (index) =>
      updateExercise(index, (e) =>
        e.sets.length >= MAX_SETS ? e : { ...e, sets: [...e.sets, { ...e.sets[e.sets.length - 1], done: false }] },
      ),
    // Removing the only set removes the exercise
    removeSet: (index) =>
      setActive((a) => {
        if (!a) return a
        const list = a.exercises.map((e, i) => (i === index ? { ...e, sets: e.sets.slice(0, -1) } : e))
        return { ...a, exercises: list.filter((e) => e.sets.length > 0) }
      }),
    editSet: (exercise, set, change) =>
      updateExercise(exercise, (e) => ({
        ...e,
        sets: e.sets.map((s, i) => (i === set ? { ...s, ...change, done: false } : s)),
      })),
    toggleSet,
  }

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
}

export default WorkoutProvider
