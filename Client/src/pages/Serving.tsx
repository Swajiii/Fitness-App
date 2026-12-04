import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.tsx'
import { useAppState } from '../data/appState.ts'
import { readDateKey } from '../data/dates.ts'
import { readMeal } from '../data/meals.ts'
import { findFood, formatNumber, GRAMS_PER_OUNCE, MAX_AMOUNT, servingsOf } from '../data/nutrition.ts'
import { SERVING_UNITS, type ServingUnit } from '../data/types.ts'

function Serving() {
  const { foodId = '' } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { addEntry, showToast } = useAppState()
  const [amount, setAmount] = useState('1')
  const [unit, setUnit] = useState<ServingUnit>('serving')
  const meal = readMeal(params.get('meal'))
  const date = readDateKey(params.get('date'))
  const food = findFood(foodId)
  if (!food) return <Navigate to="/food/add" replace />

  const grams = food.serving_grams
  const value = Math.round(Number(amount) * 100) / 100
  const valid = value > 0 && value <= MAX_AMOUNT
  const servings = valid ? servingsOf(food, value, unit) : 0
  const unitLabel = { serving: `${food.serving_label} (${grams} g)`, g: 'grams', oz: 'ounces' }
  const startAmount = { serving: '1', g: String(grams), oz: (grams / GRAMS_PER_OUNCE).toFixed(1) }
  const rows = [
    ['Calories', food.calories, 'kcal'],
    ['Protein', food.protein, 'g'],
    ['Carbs', food.carbs, 'g'],
    ['Fat', food.fat, 'g'],
  ] as const

  // Switching units resets to one serving expressed in the new unit
  function changeUnit(next: ServingUnit) {
    setUnit(next)
    setAmount(startAmount[next])
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!valid) return showToast(`Enter an amount above 0 and up to ${MAX_AMOUNT}`)
    addEntry({ food_id: foodId, serving_amount: value, serving_unit: unit, meal, date })
    showToast(`Added to ${meal}`)
    navigate(`/food?date=${date}`)
  }

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title="Serving" back={`/food/add?meal=${meal}&date=${date}`} />
      <div className="win sys">
        <h3>{food.name}</h3>
        <label htmlFor="amount">Amount</label>
        <input id="amount" type="number" inputMode="decimal" min="0.01" max={MAX_AMOUNT} step="any" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <label htmlFor="unit">Unit</label>
        <select id="unit" value={unit} onChange={(e) => changeUnit(e.target.value as ServingUnit)}>
          {SERVING_UNITS.map((u) => <option key={u} value={u}>{unitLabel[u]}</option>)}
        </select>
      </div>
      <div className="win">
        {rows.map(([label, per, suffix]) => (
          <div key={label} className="between">
            <span className="muted">{label}</span>
            <span className="figure">{formatNumber(per * servings)} {suffix}</span>
          </div>
        ))}
      </div>
      <button type="submit" className="btn primary wide">Add to {meal}</button>
    </form>
  )
}

export default Serving
