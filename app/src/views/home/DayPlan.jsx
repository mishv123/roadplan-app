import Panel from '../../components/Panel.jsx'

export default function DayPlan({ events, onToggle, queue }) {
  return (
    <Panel label="PLAN DNIA">
      {events.length === 0 ? (
        <p className="dp-empty t-label">BRAK BLOKÓW DZIŚ — sygnał z kalendarza</p>
      ) : (
        <ul className="dp-list">
          {events.map((e) => (
            <li key={e.id} className={`dp-item${e.completed ? ' dp-done' : ''}`}>
              <button
                type="button"
                className="dp-check"
                aria-pressed={!!e.completed}
                aria-label={`${e.completed ? 'Odznacz' : 'Odhacz'} blok ${e.label}`}
                onClick={() => onToggle(e.id)}
              >
                <span className="dp-box" aria-hidden="true" />
              </button>
              <span className="dp-time t-data">
                {e.from}{e.to ? `–${e.to}` : ''}
              </span>
              <span className="dp-label">{e.label || e.sourceId}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="dp-queue">
        <div className="dp-queue-head t-label">KOLEJKA</div>
        {queue ? (
          <div className="dp-queue-item">
            <span className="dp-queue-name">{queue.skillName}</span>
            <span className="dp-queue-task t-label">{queue.task}</span>
          </div>
        ) : (
          <p className="dp-queue-empty t-label">Kolejka pusta</p>
        )}
      </div>
    </Panel>
  )
}
