import { MEALS, type Meal } from './types.ts'

function mealForHour(hour: number): Meal {
  if (hour < 11) return 'Breakfast'
  if (hour < 16) return 'Lunch'
  if (hour < 22) return 'Dinner'
  return 'Snacks'
}

// Reads a ?meal= value, falling back to a guess from the time of day
export const readMeal = (value: string | null): Meal =>
  MEALS.find((m) => m === value) ?? mealForHour(new Date().getHours())
