import type { ExerciseLog, LoggedSet, Workout } from './workoutTypes.ts'

export type Session = { id: string; date: string; sets: LoggedSet[] }
export type SetRecord = LoggedSet & { date: string }

// Every time an exercise was done, oldest first
export function sessionsFor(exerciseId: string, workouts: Workout[], logs: ExerciseLog[]): Session[] {
  return logs
    .filter((log) => log.exercise_id === exerciseId)
    .map((log) => ({ id: log.id, date: workouts.find((w) => w.id === log.workout_id)!.date, sets: log.sets }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

// Epley formula. Sets above 12 reps are skipped because the estimate gets unreliable.
const estimate = ({ weight, reps }: LoggedSet) => (reps > 12 ? 0 : reps === 1 ? weight : weight * (1 + reps / 30))

// max: heaviest weight at any rep count (more reps wins a tie). last: final set of the latest session.
export function recordsFor(sessions: Session[]) {
  const all: SetRecord[] = sessions.flatMap((s) => s.sets.map((set) => ({ ...set, date: s.date })))
  if (all.length === 0) return null
  const max = all.reduce((best, s) => (s.weight > best.weight || (s.weight === best.weight && s.reps > best.reps) ? s : best))
  return { max, last: all[all.length - 1], estimatedMax: Math.max(...all.map(estimate)) }
}

export const volumeOf = (sets: LoggedSet[]) => sets.reduce((sum, s) => sum + s.weight * s.reps, 0)

export const weightLabel = (weight: number) => (weight ? `${weight} lb` : 'Bodyweight')
