import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Chips from '../components/Chips.tsx'
import PageHeader from '../components/PageHeader.tsx'
import { readDateKey } from '../data/dates.ts'
import { readMeal } from '../data/meals.ts'
import { FOODS } from '../data/sampleData.ts'
import { MEALS } from '../data/types.ts'

const MEAL_OPTIONS = MEALS.map((m) => ({ value: m, label: m }))

function AddFood() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const meal = readMeal(params.get('meal'))
  const date = readDateKey(params.get('date'))
  const results = FOODS.filter((f) => f.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <>
      <PageHeader title={`Add to ${meal}`} back={`/food?date=${date}`} />
      <Chips label="Meal" options={MEAL_OPTIONS} value={meal} onChange={(m) => setParams({ meal: m, date }, { replace: true })} />
      <input aria-label="Search foods" placeholder="Search foods" value={search} onChange={(e) => setSearch(e.target.value)} />
      <h2 className="section">Sample foods</h2>
      {results.length === 0 && <p className="muted">No match. Try a shorter name.</p>}
      {results.map((f) => (
        <Link key={f.id} to={`/food/add/${f.id}?meal=${meal}&date=${date}`} className="item">
          <span className="grow">
            {f.name}
            <br />
            <span className="small muted">{f.serving_label} ({f.serving_grams} g) · P {f.protein} · C {f.carbs} · F {f.fat}</span>
          </span>
          <span>{f.calories} kcal</span>
        </Link>
      ))}
    </>
  )
}

export default AddFood
