// Training split, body weight goal and the quests built from them. Placeholder numbers, tune them here.
import { weekdayOf } from './dates.ts'
import type { Goals, Quest, Split, WeightGoal } from './types.ts'

// Not imported from nutrition.ts, which would loop back here through sampleData.ts
const thousands = (n: number) => n.toLocaleString('en-US')

export const REST = 'Rest'
export const DAY_OPTIONS = [REST, 'Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Chest', 'Back', 'Shoulders', 'Arms', 'Cardio']
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const SPLIT_PRESETS: { value: string; label: string; days: Split }[] = [
  { value: 'ppl', label: 'Push / Pull / Legs', days: [REST, 'Push', 'Pull', 'Legs', REST, 'Push', 'Pull'] },
  { value: 'upper', label: 'Upper / Lower', days: [REST, 'Upper', 'Lower', REST, 'Upper', 'Lower', REST] },
  { value: 'full', label: 'Full body', days: [REST, 'Full body', REST, 'Full body', REST, 'Full body', REST] },
  { value: 'body', label: 'Body part', days: [REST, 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', REST] },
]

export const splitPreset = (split: Split) => SPLIT_PRESETS.find((p) => p.days.join() === split.join())

export const planFor = (split: Split, date: string) => split[weekdayOf(date)]

export const dayLabel = (day: string) => `${day} day`

export const WEIGHT_GOALS: { value: WeightGoal; label: string }[] = [
  { value: 'cut', label: 'Cut' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'bulk', label: 'Bulk' },
]

export const NUTRITION: Record<WeightGoal, Goals> = {
  cut: { calorie_goal: 2100, protein_goal: 175, carb_goal: 200, fat_goal: 67 },
  maintain: { calorie_goal: 2600, protein_goal: 160, carb_goal: 300, fat_goal: 80 },
  bulk: { calorie_goal: 2900, protein_goal: 170, carb_goal: 370, fat_goal: 82 },
}

export const WORKOUT_QUEST = 'system-workout'
export const PENALTY_QUEST = 'penalty'

// Ids stay the same across plans, and so does the XP for each id
export function systemQuests(day: string, goal: WeightGoal): Omit<Quest, 'done'>[] {
  const { calorie_goal, protein_goal } = NUTRITION[goal]
  const calories = {
    cut: `Stay at or under ${thousands(calorie_goal)} calories`,
    maintain: `Eat within 100 of ${thousands(calorie_goal)} calories`,
    bulk: `Eat at least ${thousands(calorie_goal)} calories`,
  }[goal]
  const quest = (id: string, name: string, stat: Quest['stat'], xp: number) =>
    ({ id, name, stat, xp, source: 'system' as const })
  return [
    ...(day === REST ? [] : [quest(WORKOUT_QUEST, `Finish your ${day} workout`, 'STR', 60)]),
    quest('system-calories', calories, 'VIT', 40),
    quest('system-protein', `Eat ${protein_goal} g of protein`, 'VIT', 40),
    quest('system-water', 'Drink 3 L of water', 'VIT', 20),
    ...(goal === 'cut' ? [quest('system-cardio', 'Do 20 minutes of cardio', 'END', 30)] : []),
  ]
}

// Added the day after any quest is missed. It grows with the number missed.
export function penaltyQuest(missed: number): Omit<Quest, 'done'> {
  return {
    id: PENALTY_QUEST,
    name: `${20 * missed} push ups and a ${10 * missed} minute walk`,
    source: 'penalty',
    stat: 'DIS',
    xp: 0,
  }
}
