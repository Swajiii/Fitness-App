// Field names follow Server/prisma/schema.prisma where a model exists.
// Anything marked NEW has no column yet and will need a migration.

export type Exercise = {
  id: string
  name: string
  primary_muscle: string
  is_custom: boolean // NEW
}

export type Workout = {
  id: string
  date: string // YYYY-MM-DD
  name: string // NEW
}

export type LoggedSet = { weight: number; reps: number } // set_number is the position in the list

// One row of workout_exercises together with its sets
export type ExerciseLog = { id: string; workout_id: string; exercise_id: string; sets: LoggedSet[] }

// A workout the user built to start again later (NEW)
export type Routine = { id: string; name: string; exercise_ids: string[] }

// The workout in progress. Inputs stay as text until the workout is saved.
export type DraftSet = { weight: string; reps: string; done: boolean }
export type DraftExercise = { exercise_id: string; sets: DraftSet[]; celebrated: number }
export type ActiveWorkout = { name: string; startedAt: number; exercises: DraftExercise[] }

export const MAX_WEIGHT = 9999.99 // matches weight Decimal(6, 2)
export const MAX_REPS = 1000
export const MAX_SETS = 20
export const MUSCLES = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Other']
