import { createContext, useContext } from 'react'
import type { ActiveWorkout, DraftSet, Exercise, ExerciseLog, Routine, Workout } from './workoutTypes.ts'

export type WorkoutState = {
  exercises: Exercise[]
  workouts: Workout[]
  logs: ExerciseLog[]
  oneRepMaxes: Record<string, number>
  saveOneRepMax: (exerciseId: string, weight: number) => void

  createExercise: (name: string, muscle: string) => string | null // the new id

  routines: Routine[]
  saveRoutine: (routine: Omit<Routine, 'id'> & { id?: string }) => void
  deleteRoutine: (id: string) => void
  startRoutine: (id: string) => boolean

  active: ActiveWorkout | null
  startWorkout: () => void
  discardWorkout: () => void
  finishWorkout: () => boolean
  addExercise: (exerciseId: string) => void
  addSet: (exercise: number) => void
  removeSet: (exercise: number) => void
  editSet: (exercise: number, set: number, change: Partial<Pick<DraftSet, 'weight' | 'reps'>>) => void
  toggleSet: (exercise: number, set: number) => void
}

export const WorkoutContext = createContext<WorkoutState | null>(null)

export function useWorkout() {
  const state = useContext(WorkoutContext)
  if (!state) throw new Error('useWorkout must be used inside WorkoutProvider')
  return state
}
