import { t2m, catColor, catName } from '../../lib/week.js'

// Tacka bloków bez godziny (day -1) — przeciągnij na siatkę, by zaplanować.
export default function Tray({ events, state }) {
  return (
    <div className="tray">
      <div className="tray-head t-label">
        Tacka <span className="tray-count t-data">{events.length}</span>
      </div>
      {events.length === 0 ? (
        <div className="tray-empty t-label">
          pusto — wszystko ma swoją godzinę (Generuj, jeśli to nowy tydzień)
        </div>
      ) : (
        <div className="tray-list">
          {events.map((ev) => {
            const color = catColor(state, ev.sourceId)
            const dur = (t2m(ev.to) - t2m(ev.from)) / 60
            return (
              <div
                key={ev.id}
                className="tray-ev"
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', ev.id)}
                style={{ '--c': color }}
                title="Przeciągnij na siatkę"
              >
                {ev.label || catName(state, ev.sourceId)} <span className="t-data">({dur}h)</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
