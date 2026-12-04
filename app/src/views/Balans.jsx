import DayBar from '../components/DayBar.jsx'
import { BALANCE_AREAS, BALANCE_DEFAULT_PRIORITIES, BALANCE_PRIORITY_LABELS, BALANCE_PRIORITIES } from '../data/balanceAreas.js'
import { useDayStore } from '../store/dayStore.js'
import { useWeekStore } from '../store/weekStore.js'
import './dzien.css'
import './balans/balans.css'

function readableEntries(entry) {
  if (!entry) return []
  return [
    ['teraz', entry.teraz],
    ['dalej', entry.dalej],
    ['zrobione', entry.zrobione],
  ].filter(([, value]) => value && String(value).trim())
}

function groupedAreas(priorities) {
  return BALANCE_PRIORITIES.filter((priority) => priority !== 'parked').map((priority) => ({
    priority,
    areas: BALANCE_AREAS.filter((area) => (priorities || {})[area.id] === priority),
  })).filter((group) => group.areas.length)
}

export default function Balans() {
  const balanceNow = useDayStore((state) => state.balanceNow || {})
  const setBalanceNow = useDayStore((state) => state.setBalanceNow)
  const balancePriorities = useDayStore((state) => state.balancePriorities || BALANCE_DEFAULT_PRIORITIES)
  const setBalancePriority = useDayStore((state) => state.setBalancePriority)
  const plan = useDayStore((state) => state.plan || { teraz: '', dalej: '', zrobione: '' })
  const weeks = useWeekStore((state) => state.weeks || {})
  const groups = groupedAreas(balancePriorities)
  const archivedWeeks = Object.entries(weeks || {}).sort(([left], [right]) => right.localeCompare(left))

  return (
    <div className="dzien balans-page">
      <header className="dzien-top">
        <h1 className="dzien-title">Balans</h1>
        <DayBar />
      </header>

      <main className="balans-rotation" aria-label="Bieżąca rotacja">
        {groups.map(({ priority, areas }) => (
          <section key={priority} className={`balans-area-group balans-area-group-${priority}`} aria-labelledby={`balans-${priority}`}>
            <h2 id={`balans-${priority}`}>{BALANCE_PRIORITY_LABELS[priority]}</h2>
            <div className="balans-area-list">
              {areas.map((area) => (
                <article key={area.id} className="balans-area">
                  <h3>{area.name}</h3>
                  <p>{area.description}</p>
                  <label className="balans-current">Teraz
                    <input
                      aria-label={`Teraz: ${area.name}`}
                      value={balanceNow[area.id] || ''}
                      onChange={(event) => setBalanceNow(area.id, event.target.value)}
                      placeholder="Jedna rzecz"
                    />
                  </label>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>

      <details className="balans-settings">
        <summary>Ustaw rotację</summary>
        <div className="balans-settings-list">
          {BALANCE_AREAS.map((area) => (
            <label key={area.id}>
              {area.name}
              <select
                aria-label={`Priorytet: ${area.name}`}
                value={balancePriorities[area.id] || 'parked'}
                onChange={(event) => setBalancePriority(area.id, event.target.value)}
              >
                {BALANCE_PRIORITIES.map((priority) => <option key={priority} value={priority}>{BALANCE_PRIORITY_LABELS[priority]}</option>)}
              </select>
            </label>
          ))}
        </div>
      </details>

      {(plan && (plan.teraz || plan.dalej || plan.zrobione)) || archivedWeeks.length ? (
        <details className="balans-archive">
          <summary>Poprzedni planer</summary>
          {plan && (plan.teraz || plan.dalej || plan.zrobione) ? (
            <section aria-label="Stary plan dnia">
              <h2>Plan zapisany w dniu</h2>
              {readableEntries(plan).map(([slot, value]) => <p key={slot}>{slot}: {value}</p>)}
            </section>
          ) : null}
          {archivedWeeks.map(([weekKey, entry]) => (
            <section key={weekKey} aria-label={`Zapisany tydzień ${weekKey}`}>
              <h2>{weekKey}</h2>
              {readableEntries(entry).map(([slot, value]) => <p key={slot}>{slot}: {value}</p>)}
            </section>
          ))}
        </details>
      ) : null}
    </div>
  )
}
