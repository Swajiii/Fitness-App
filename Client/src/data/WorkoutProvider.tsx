import { useState, type ReactNode } from 'react'
import { useAppState } from './appState.ts'
import { todayKey } from './dates.ts'
import { REST, WORKOUT_QUEST } from './plan.ts'
import { recordsFor, sessionsFor } from './records.ts'
import { SAMPLE_EXERCISES, SAMPLE_LOGS, SAMPLE_ONE_REP_MAXES, SAMPLE_WORKOUTS } from './sampleWorkouts.ts'
import { WorkoutContext, type WorkoutState } from './workoutState.ts'
import {
  MAX_REPS, MAX_SETS, MAX_WEIGHT,
  type ActiveWorkout, type DraftExercise, type DraftSet, type ExerciseLog, type LoggedSet, type Routine,
} from './workoutTypes.ts'

// Returns null when the typed values can't be saved. A blank weight means bodyweight.
function readSet({ weight, reps }: DraftSet): LoggedSet | null {
  const w = Number(weight || 0)
  const r = Number(reps)
  if (!(w >= 0 && w <= MAX_WEIGHT) || !Number.isInteger(r) || r < 1 || r > MAX_REPS) return null
  return { weight: Math.round(w * 100) / 100, reps: r }
}

// Holds workouts in memory, so they reset on refresh
function WorkoutProvider({ children }: { children: ReactNode }) {
  const { activeQuests, todayPlan, toggleQuest, showMoment, showToast } = useAppState()
  const [exercises, setExercises] = useState(SAMPLE_EXERCISES)
  const [workouts, setWorkouts] = useState(SAMPLE_WORKOUTS)
  const [logs, setLogs] = useState(SAMPLE_LOGS)
  const [oneRepMaxes, setOneRepMaxes] = useState(SAMPLE_ONE_REP_MAXES)
  const [routines, setRoutines] = useState<Routine[]>([])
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

  const defaultName = todayPlan === REST ? 'Workout' : `${todayPlan} workout`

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
    // Any finished workout counts on a training day
    if (activeQuests.some((q) => q.id === WORKOUT_QUEST && !q.done)) toggleQuest(WORKOUT_QUEST)
    return true
  }

  function createExercise(name: string, muscle: string) {
    const clean = name.trim()
    if (!clean) {
      showToast('Type an exercise name first')
      return null
    }
    if (exercises.some((e) => e.name.toLowerCase() === clean.toLowerCase())) {
      showToast('That exercise is already in the list')
      return null
    }
    const id = crypto.randomUUID()
    setExercises((list) => [...list, { id, name: clean, primary_muscle: muscle, is_custom: true }])
    return id
  }

  // Never replaces a workout already in progress
  function startRoutine(id: string) {
    const routine = routines.find((r) => r.id === id)
    if (!routine) return false
    if (active) {
      showToast('Finish or discard your current workout first')
      return false
    }
    setActive(newWorkout(routine.name, routine.exercise_ids))
    return true
  }

  const value: WorkoutState = {
    exercises,
    workouts,
    logs,
    oneRepMaxes,
    saveOneRepMax: (id, weight) => setOneRepMaxes((all) => ({ ...all, [id]: weight })),
    createExercise,
    routines,
    saveRoutine: ({ id, ...routine }) =>
      setRoutines((list) =>
        id ? list.map((r) => (r.id === id ? { ...routine, id } : r)) : [...list, { ...routine, id: crypto.randomUUID() }],
      ),
    deleteRoutine: (id) => setRoutines((list) => list.filter((r) => r.id !== id)),
    startRoutine,
    active,
    startWorkout: () => setActive((a) => a ?? newWorkout(defaultName, [])),
    discardWorkout: () => setActive(null),
    finishWorkout,
    addExercise: (id) => {
      if (active?.exercises.some((e) => e.exercise_id === id)) return showToast('Already in this workout')
      setActive((a) => (a ? { ...a, exercises: [...a.exercises, draftFor(id)] } : newWorkout(defaultName, [id])))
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
