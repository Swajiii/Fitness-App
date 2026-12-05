// Sample data used until the app is connected to the backend
import { todayKey } from './dates.ts'
import { SPLIT_PRESETS } from './plan.ts'
import type { Food, FoodEntry, Meal, Progress, Quest, Split, WeightGoal } from './types.ts'

const food = (
  id: string, name: string, serving_label: string, serving_grams: number,
  calories: number, protein: number, carbs: number, fat: number,
  micronutrients: Food['micronutrients'],
): Food => ({ id, name, serving_label, serving_grams, calories, protein, carbs, fat, micronutrients })

export const FOODS: Food[] = [
  food('yogurt', 'Greek yogurt, plain', '1 cup', 227, 150, 23, 9, 4, { calcium: 250, b12: 1.3, potassium: 320, sodium: 80 }),
  food('oats', 'Oats, dry', '1 cup', 80, 300, 11, 54, 5, { fiber: 8, iron: 3.4, magnesium: 110, zinc: 2.9 }),
  food('banana', 'Banana', '1 medium', 118, 105, 1, 27, 0, { fiber: 3, potassium: 422, vitc: 10, magnesium: 32 }),
  food('chicken', 'Chicken breast, cooked', '6 oz', 170, 280, 53, 0, 6, { b12: 0.6, zinc: 1.7, sodium: 125, iron: 1.8 }),
  food('rice', 'White rice, cooked', '1.5 cups', 237, 310, 6, 68, 1, { iron: 2.8, sodium: 3 }),
  food('broccoli', 'Broccoli, steamed', '1 cup', 156, 55, 4, 11, 1, { vitc: 101, fiber: 5, potassium: 457, calcium: 62 }),
  food('salmon', 'Salmon, baked', '5 oz', 140, 290, 31, 0, 18, { vitd: 14, b12: 4, potassium: 534, sodium: 86 }),
  food('almonds', 'Almonds', '1 handful', 28, 165, 6, 6, 14, { magnesium: 76, calcium: 76, fiber: 4, iron: 1 }),
  food('eggs', 'Eggs, large', '2 eggs', 100, 145, 13, 1, 10, { vitd: 2, b12: 0.9, iron: 1.8, sodium: 140 }),
]

const entry = (food_id: string, meal: Meal): FoodEntry => ({
  id: `sample-${food_id}`, food_id, meal, serving_amount: 1, serving_unit: 'serving', date: todayKey(),
})

export const SAMPLE_ENTRIES: FoodEntry[] = [
  entry('oats', 'Breakfast'), entry('yogurt', 'Breakfast'), entry('banana', 'Breakfast'),
  entry('chicken', 'Lunch'), entry('rice', 'Lunch'), entry('broccoli', 'Lunch'),
  entry('almonds', 'Snacks'),
]

export const SAMPLE_BURNED_TODAY = 420
export const SAMPLE_PROGRESS: Progress = { level: 14, xp: 1710, streak: 12 }
export const SAMPLE_SPLIT: Split = SPLIT_PRESETS[0].days
export const SAMPLE_WEIGHT_GOAL: WeightGoal = 'maintain'

export const SAMPLE_CUSTOM_QUESTS: Omit<Quest, 'done'>[] = [
  { id: 'custom-steps', name: 'Walk 8,000 steps', source: 'custom', stat: 'END', xp: 30 },
]
export const SAMPLE_DONE_IDS = ['system-water']

// How yesterday's quests ended. One miss, so today has a penalty quest.
export const SAMPLE_YESTERDAY = [
  { name: 'Drink 3 L of water', done: true },
  { name: 'Walk 8,000 steps', done: false },
]
