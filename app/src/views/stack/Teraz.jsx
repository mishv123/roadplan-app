import { LEARNING_TOPICS } from '../../data/learningTracks.js'
import { pillarNow, statusOf } from '../../lib/stackDerive.js'
import { usePathStore } from '../../store/pathStore.js'

const STATUS_LABELS = {
  do_nauki: 'Do nauki',
  w_toku: 'W toku',
  sprawdzone_zadaniem: 'Sprawdzone zadaniem',
}

const PILLAR_PRIORITIES = { statistics: 'GŁÓWNE', programming: 'GŁÓWNE', databases: 'DRUGIE' }

function StatusControl({ topic, statusById, onChange }) {
  if (!topic) return null
  return (
    <label className="stack-status-control">
      Status
      <select
        aria-label={`Status: ${topic.label}`}
        value={statusOf(statusById, topic.id)}
        onChange={(event) => onChange(topic.id, event.target.value)}
      >
        {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  )
}

export default function Teraz({ onOpenTopic } = {}) {
  const statusById = usePathStore((state) => state.statusById)
  const legacyDone = usePathStore((state) => state.legacyDone)
  const setStatus = usePathStore((state) => state.setStatus)
  const pillars = pillarNow(statusById)
  const hasLegacy = Object.values(legacyDone || {}).some(Boolean)

  return (
    <div className="stack-teraz stack-teraz-wide">
      {hasLegacy ? (
        <p className="stack-legacy">Wcześniejsze odhaczenia zachowano. Nie odblokowują zależności, dopóki temat nie ma dowodu.</p>
      ) : null}
      <div className="stack-pillar-grid">
        {pillars.map((pillar) => (
          <article key={pillar.id} className="stack-pillar-card">
            <p className="stack-kicker">{PILLAR_PRIORITIES[pillar.id] || 'DRUGIE'} · {pillar.name}</p>
            {pillar.complete ? (
              <p className="stack-node-line">Bieżący zakres tego filaru ma dowody.</p>
            ) : (
              <>
                <h2 className="stack-pillar-title">{pillar.topic?.label}</h2>
                {onOpenTopic && pillar.topic?.id ? <button className="stack-open" type="button" onClick={() => onOpenTopic(pillar.topic.id)}>Otwórz temat i materiały</button> : null}
                <p className="stack-task"><span>Zadanie</span>{pillar.topic?.task}</p>
                {(() => {
                  const nextId = (pillar.topic?.unlocks || []).find((id) => (LEARNING_TOPICS || []).some((item) => item?.id === id))
                  const next = (LEARNING_TOPICS || []).find((item) => item?.id === nextId)
                  return next ? <p className="stack-node-line"><strong>Następnie:</strong> {next.label}</p> : null
                })()}
                <StatusControl topic={pillar.topic} statusById={statusById} onChange={setStatus} />
              </>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
