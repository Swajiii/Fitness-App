// Reads free-text workout notes. One exercise per line: "name weight x reps (x sets), ..."
import { MAX_REPS, MAX_SETS, MAX_WEIGHT, type Exercise, type LoggedSet } from './workoutTypes.ts'

export type ParsedLine =
  | { ok: false; raw: string }
  | { ok: true; raw: string; name: string; exerciseId: string | null; sets: LoggedSet[]; skipped: string[] }

const ALIASES: Record<string, string> = {
  bench: 'bench press',
  squat: 'back squat',
  dl: 'deadlift',
  ohp: 'overhead press',
  'incline db press': 'incline dumbbell press',
  'pull ups': 'pull up',
  pullups: 'pull up',
}

// "135x8", "135 lb x 8 x 3", or a bare "10" meaning bodyweight reps
const SET = /^(\d+(?:\.\d+)?)\s*(?:lbs?)?(?:\s*[x×*]\s*(\d+))?(?:\s*[x×*]\s*(\d+))?$/i

function readSets(token: string): LoggedSet[] | null {
  const match = token.match(SET)
  if (!match) return null
  const [, first, second, third] = match
  const weight = second ? Number(first) : 0
  const reps = Number(second ?? first)
  const count = Number(third ?? 1)
  if (!Number.isInteger(reps) || reps < 1 || reps > MAX_REPS) return null
  if (weight > MAX_WEIGHT || count < 1 || count > MAX_SETS) return null
  return Array.from({ length: count }, () => ({ weight: Math.round(weight * 100) / 100, reps }))
}

function parseLine(raw: string, exercises: Exercise[]): ParsedLine {
  const match = raw.match(/^(\D+?)\s*(\d.*)$/)
  if (!match) return { ok: false, raw }
  const typed = match[1].replace(/[\s:-]+$/, '').trim().slice(0, 60)
  const sets: LoggedSet[] = []
  const skipped: string[] = []
  for (const token of match[2].split(',').map((t) => t.trim()).filter(Boolean)) {
    const read = readSets(token)
    if (read) sets.push(...read)
    else skipped.push(token)
  }
  if (!typed || sets.length === 0) return { ok: false, raw }

  const lower = typed.toLowerCase()
  const wanted = Object.hasOwn(ALIASES, lower) ? ALIASES[lower] : lower
  const known = exercises.find((e) => e.name.toLowerCase() === wanted)
  const name = known?.name ?? typed.replace(/(^|\s)\w/g, (c) => c.toUpperCase())
  return { ok: true, raw, name, exerciseId: known?.id ?? null, sets, skipped }
}

export const parseNote = (text: string, exercises: Exercise[]) =>
  text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => parseLine(line, exercises))
