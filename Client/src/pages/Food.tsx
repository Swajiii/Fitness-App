import { Link, useSearchParams } from 'react-router-dom'
import EnergyRings from '../components/EnergyRings.tsx'
import MacroBars from '../components/MacroBars.tsx'
import { useAppState } from '../data/appState.ts'
import { dateLabel, readDateKey, shiftDate, todayKey } from '../data/dates.ts'
import { entryCalories, findFood, formatNumber, totalOf } from '../data/nutrition.ts'
import { GOALS, SAMPLE_BURNED_TODAY } from '../data/sampleData.ts'
import { MEALS } from '../data/types.ts'

function Food() {
  const { entries, removeEntry } = useAppState()
  const [params, setParams] = useSearchParams()
  const date = readDateKey(params.get('date'))
  const isToday = date === todayKey()
  const day = entries.filter((e) => e.date === date)
  const goTo = (days: number) => setParams({ date: shiftDate(date, days) }, { replace: true })

  return (
    <>
      <header className="header">
        <h1>Food diary</h1>
        <div className="row">
          <button type="button" className="step" aria-label="Previous day" onClick={() => goTo(-1)}>‹</button>
          <span className="small">{dateLabel(date)}</span>
          <button type="button" className="step" aria-label="Next day" disabled={isToday} onClick={() => goTo(1)}>›</button>
        </div>
      </header>

      <EnergyRings consumed={totalOf(day, 'calories')} burned={isToday ? SAMPLE_BURNED_TODAY : 0} target={GOALS.calorie_goal} />
      <MacroBars entries={day}>
        <Link to={`/food/nutrients?date=${date}`} className="link">Full nutrient report ›</Link>
      </MacroBars>

      {MEALS.map((meal) => {
        const list = day.filter((e) => e.meal === meal)
        return (
          <section key={meal} className="win">
            <div className="between">
              <h3>{meal}</h3>
              <span className="small muted">{formatNumber(list.reduce((sum, e) => sum + entryCalories(e), 0))} kcal</span>
            </div>
            {list.length === 0 && <p className="small muted empty">Nothing logged yet.</p>}
            {list.map((e) => {
              const food = findFood(e.food_id)!
              return (
                <div key={e.id} className="item">
                  <span className="grow">
                    {food.name}
                    <br />
                    <span className="small muted">
                      {e.serving_unit === 'serving' ? `${e.serving_amount} × ${food.serving_label}` : `${e.serving_amount} ${e.serving_unit}`}
                    </span>
                  </span>
                  <span>{formatNumber(entryCalories(e))}</span>
                  <button type="button" className="link" aria-label={`Remove ${food.name}`} onClick={() => removeEntry(e.id)}>✕</button>
                </div>
              )
            })}
            <Link to={`/food/add?meal=${meal}&date=${date}`} className="link">+ Add food</Link>
          </section>
        )
      })}

      <div className="win locked">
        <div className="between"><h3>Recommended meals</h3><span className="tag">Coming later</span></div>
        <p className="small">Meal ideas that fit what you have left for the day.</p>
      </div>
    </>
  )
}

export default Food
