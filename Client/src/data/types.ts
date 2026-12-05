// Field names follow Server/prisma/schema.prisma where a model exists.
// Anything marked NEW has no column yet and will need a migration.

export type MicroKey =
  | 'vitc' | 'vitd' | 'b12' | 'vita'
  | 'calcium' | 'iron' | 'magnesium' | 'potassium' | 'zinc' | 'sodium'
  | 'fiber'

export type Food = {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  // A missing key means the food has no data for it, which is different from zero
  micronutrients: Partial<Record<MicroKey, number>>
  serving_label: string // NEW
  serving_grams: number // NEW
}

export const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const
export type Meal = (typeof MEALS)[number]

export const SERVING_UNITS = ['serving', 'g', 'oz'] as const
export type ServingUnit = (typeof SERVING_UNITS)[number]

export type FoodEntry = {
  id: string
  food_id: string
  serving_amount: number
  serving_unit: ServingUnit
  date: string // YYYY-MM-DD, lives on the diary model
  meal: Meal // NEW
}

export type Goals = {
  calorie_goal: number
  protein_goal: number
  carb_goal: number
  fat_goal: number
}

// Quests and progression are all NEW
export const STATS = ['STR', 'END', 'VIT', 'DIS'] as const
export type Stat = (typeof STATS)[number]

export type Quest = {
  id: string
  name: string
  source: 'system' | 'custom' | 'penalty'
  stat: Stat
  xp: number
  done: boolean
}

export type GoalMode = 'custom' | 'system' | 'hybrid'
export type WeightGoal = 'cut' | 'maintain' | 'bulk'
export type Split = string[] // what each weekday trains, Sunday first
export type Progress = { level: number; xp: number; streak: number }
