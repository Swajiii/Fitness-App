import { FOODS } from './sampleData.ts'
import type { Food, FoodEntry, MicroKey, ServingUnit } from './types.ts'

export const GRAMS_PER_OUNCE = 28.35
// Matches serving_amount Decimal(5, 2) in the schema
export const MAX_AMOUNT = 999.99

export const findFood = (id: string) => FOODS.find((f) => f.id === id)

export function servingsOf(food: Food, amount: number, unit: ServingUnit) {
  if (unit === 'serving') return amount
  const grams = unit === 'g' ? amount : amount * GRAMS_PER_OUNCE
  return grams / food.serving_grams
}

const entryServings = (e: FoodEntry) => servingsOf(findFood(e.food_id)!, e.serving_amount, e.serving_unit)

export const entryCalories = (e: FoodEntry) => findFood(e.food_id)!.calories * entryServings(e)

export const totalOf = (entries: FoodEntry[], key: 'calories' | 'protein' | 'carbs' | 'fat') =>
  entries.reduce((sum, e) => sum + findFood(e.food_id)![key] * entryServings(e), 0)

// total only counts foods that report the nutrient; reported says how many did
export function microTotal(entries: FoodEntry[], key: MicroKey) {
  let total = 0
  let reported = 0
  for (const e of entries) {
    const value = findFood(e.food_id)!.micronutrients[key]
    if (value === undefined) continue
    total += value * entryServings(e)
    reported += 1
  }
  return { total, reported }
}

export const MICRO_GROUPS: { title: string; items: { key: MicroKey; label: string; unit: string; target: number }[] }[] = [
  { title: 'Vitamins', items: [
    { key: 'vitc', label: 'Vitamin C', unit: 'mg', target: 90 },
    { key: 'vitd', label: 'Vitamin D', unit: 'mcg', target: 20 },
    { key: 'b12', label: 'Vitamin B12', unit: 'mcg', target: 2.4 },
    { key: 'vita', label: 'Vitamin A', unit: 'mcg', target: 900 },
  ] },
  { title: 'Minerals', items: [
    { key: 'calcium', label: 'Calcium', unit: 'mg', target: 1000 },
    { key: 'iron', label: 'Iron', unit: 'mg', target: 8 },
    { key: 'magnesium', label: 'Magnesium', unit: 'mg', target: 420 },
    { key: 'potassium', label: 'Potassium', unit: 'mg', target: 3400 },
    { key: 'zinc', label: 'Zinc', unit: 'mg', target: 11 },
    { key: 'sodium', label: 'Sodium', unit: 'mg', target: 2300 },
  ] },
  { title: 'Other', items: [{ key: 'fiber', label: 'Fiber', unit: 'g', target: 38 }] },
]

export const formatNumber = (n: number) => Math.round(n).toLocaleString('en-US')
