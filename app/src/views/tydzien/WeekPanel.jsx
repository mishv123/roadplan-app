import { DAYS } from '../../data/constants.js'
import { phaseOf, weekNumber, workMap } from '../../lib/week.js'

const fmtH = (n) => (n % 1 === 0 ? n : n.toFixed(1))

// Sprint banner + przełączniki dni pracy + statystyki godzin (port renderSprintBanner/
// renderWorkToggles/renderStats/renderEarnings — jako jeden panel telemetryczny tygodnia).
export default function WeekPanel({ state, offset, wid, stats, earnings, onOpenWork }) {
  const w = weekNumber(offset)
  const wm = workMap(state, wid)
  const active = (state.skills || []).filter((s) => stats.find((st) => st.sk.id === s.id && st.active)).map((s) => s.name)

  return (
    <div className="wpanel">
      <div className="wpanel-banner">
        <div className="wpanel-sprint t-label">
          <b>Tydzień #{w}</b> · <span className="wpanel-phase">{phaseOf(w)}</span>
        </div>
        {active.length > 0 && <div className="wpanel-active t-label">aktywne tory: {active.join(', ')}</div>}
        <div className="wpanel-earn t-data">
          zarobki w tym tyg.: <b>{earnings.toFixed(0)} zł</b>
        </div>
      </div>

      <div className="wpanel-work" role="group" aria-label="Dni pracy">
        {DAYS.map((d, i) => {
          const wh = wm[i]
          return (
            <button
              key={i}
              type="button"
              className={`wpanel-day${wh ? ' work' : 'free'}`}
              onClick={() => onOpenWork(i)}
            >
              <span className="t-label">{d}</span>
              <small className="t-data">{wh ? `${wh.from}–${wh.to}` : '+ praca'}</small>
            </button>
          )
        })}
      </div>

      <div className="wpanel-stats">
        {stats.map(({ sk, planned, target, active: act, startWeek, phase }) => {
          if (!act) {
            return (
              <div key={sk.id} className="wstat wstat-later">
                <div className="wstat-name t-label">{sk.name}</div>
                <div className="wstat-when t-data">od tyg. {startWeek}</div>
              </div>
            )
          }
          const pct = target ? Math.min(100, Math.round((planned / target) * 100)) : 0
          return (
            <div key={sk.id} className="wstat" style={{ '--c': sk.accent }}>
              <div className="wstat-name t-label">{sk.name}</div>
              {phase && <div className="wstat-phase t-label">{phase}</div>}
              <div className="wstat-val t-data">
                {fmtH(planned)}
                <small>/{fmtH(target)}h</small>
              </div>
              <div className="wstat-bar">
                <span style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
