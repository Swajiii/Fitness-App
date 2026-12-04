// Sample training history, dated relative to today
import { shiftDate, todayKey } from './dates.ts'
import type { Exercise, ExerciseLog, Workout } from './workoutTypes.ts'

const exercise = (id: string, name: string, primary_muscle: string, is_custom = false): Exercise => ({
  id, name, primary_muscle, is_custom,
})

export const SAMPLE_EXERCISES: Exercise[] = [
  exercise('bench', 'Bench Press', 'Chest'),
  exercise('incline', 'Incline Dumbbell Press', 'Chest'),
  exercise('fly', 'Cable Fly', 'Chest'),
  exercise('deadlift', 'Deadlift', 'Back'),
  exercise('pullup', 'Pull Up', 'Back'),
  exercise('row', 'Barbell Row', 'Back'),
  exercise('squat', 'Back Squat', 'Legs'),
  exercise('legpress', 'Leg Press', 'Legs'),
  exercise('ohp', 'Overhead Press', 'Shoulders'),
  exercise('lateral', 'Lateral Raise', 'Shoulders'),
  exercise('curl', 'Barbell Curl', 'Arms'),
  exercise('pushdown', 'Triceps Pushdown', 'Arms'),
  exercise('zercher', 'Zercher Carry', 'Custom', true),
]

// [days ago, workout name, [exercise id, [weight, reps][]][]]
const HISTORY: [number, string, [string, [number, number][]][]][] = [
  [37, 'Push Day', [['bench', [[135, 10], [155, 6]]]]],
  [31, 'Leg Day', [['squat', [[205, 5]]]]],
  [28, 'Push Day', [['bench', [[145, 8], [165, 4]]]]],
  [24, 'Pull Day', [['deadlift', [[275, 5]]]]],
  [21, 'Push Day', [['bench', [[155, 7], [175, 3]]], ['ohp', [[95, 6]]]]],
  [17, 'Leg Day', [['squat', [[225, 5]]]]],
  [14, 'Push Day', [['bench', [[155, 8], [185, 2]]]]],
  [10, 'Pull Day', [['deadlift', [[295, 3], [255, 8]]], ['zercher', [[85, 20]]]]],
  [7, 'Push Day', [['bench', [[145, 10], [165, 6]]], ['ohp', [[105, 4], [95, 8]]], ['incline', [[55, 10], [60, 7]]], ['fly', [[30, 12]]]]],
  [3, 'Leg and Back Day', [['squat', [[235, 3], [215, 6]]], ['pullup', [[0, 10], [0, 8]]]]],
]

export const SAMPLE_WORKOUTS: Workout[] = HISTORY.map(([ago, name]) => ({
  id: `sample-${ago}`, name, date: shiftDate(todayKey(), -ago),
}))

export const SAMPLE_LOGS: ExerciseLog[] = HISTORY.flatMap(([ago, , exercises]) =>
  exercises.map(([exercise_id, sets]) => ({
    id: `sample-${ago}-${exercise_id}`,
    workout_id: `sample-${ago}`,
    exercise_id,
    sets: sets.map(([weight, reps]) => ({ weight, reps })),
  })),
)

export const SAMPLE_ONE_REP_MAXES: Record<string, number> = { bench: 195 } // NEW
export const PUSH_DAY_PLAN = ['bench', 'ohp']
