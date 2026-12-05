import { useSearchParams } from 'react-router-dom'
import EnergyRings from '../components/EnergyRings.tsx'
import MacroBars from '../components/MacroBars.tsx'
import PageHeader from '../components/PageHeader.tsx'
import ProgressBar from '../components/ProgressBar.tsx'
import { useAppState } from '../data/appState.ts'
import { dateLabel, readDateKey, todayKey } from '../data/dates.ts'
import { MICRO_GROUPS, microTotal, totalOf } from '../data/nutrition.ts'
import { SAMPLE_BURNED_TODAY } from '../data/sampleData.ts'

function Nutrients() {
  const { entries, goals } = useAppState()
  const [params] = useSearchParams()
  const date = readDateKey(params.get('date'))
  const day = entries.filter((e) => e.date === date)

  return (
    <>
      <PageHeader title="Nutrients" back={`/food?date=${date}`}>
        <span className="small muted">{dateLabel(date)}</span>
      </PageHeader>
      <EnergyRings consumed={totalOf(day, 'calories')} burned={date === todayKey() ? SAMPLE_BURNED_TODAY : 0} target={goals.calorie_goal} />
      <MacroBars entries={day} />
      {MICRO_GROUPS.map((group) => (
        <div key={group.title} className="win">
          <h3>{group.title}</h3>
          {group.items.map((item) => {
            const { total, reported } = microTotal(day, item.key)
            if (!reported) {
              return (
                <div key={item.key} className="meter between">
                  <span>{item.label}</span>
                  <span className="small muted">No data</span>
                </div>
              )
            }
            return (
              <div key={item.key} className="meter">
                <div className="between">
                  <span>{item.label}</span>
                  <span>
                    {+total.toFixed(1)} / {item.target} {item.unit}{' '}
                    <span className="small muted">{Math.round((total / item.target) * 100)}%</span>
                  </span>
                </div>
                <ProgressBar value={total} max={item.target} />
                <div className="small muted">From {reported} of {day.length} foods</div>
              </div>
            )
          })}
        </div>
      ))}
    </>
  )
}

export default Nutrients
