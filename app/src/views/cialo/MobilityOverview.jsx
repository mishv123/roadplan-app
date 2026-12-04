import { MOBILITY_EXERCISES, POSTURE_TIP, ROUTINES } from '../../data/trainingRoutines.js'
import { SourceLinks } from './TrainingGuide.jsx'

export default function MobilityOverview({ openRoutineId = null, onOpenRoutine = () => {} }) {
  return (
    <section className="mobility-overview" aria-label="Mobilność">
      <h2>Mobilność</h2>
      <p className="training-muted">Wybierz Rano, Wieczorem albo Anty-stiffness. To instrukcja ruchu, nie obowiązkowy timer ani odhaczanie.</p>
      <div className="mobility-routines">
        {ROUTINES.map((routine) => {
          const isOpen = openRoutineId === routine.id
          const label = routine.id === 'break' ? 'Anty-stiffness' : routine.name
          return (
            <section key={routine.id} className="mobility-routine">
              <button
                type="button"
                className="mobility-routine-toggle"
                aria-expanded={isOpen}
                aria-controls={`mobility-${routine.id}`}
                onClick={() => onOpenRoutine(isOpen ? null : routine.id)}
              >
                <span>{label}</span><span className="training-muted"> · {routine.purpose}</span>
              </button>
              {isOpen ? (
                <div id={`mobility-${routine.id}`}>
                  <ul className="mobility-list">
                    {(routine.full || []).map((id) => {
                      const exercise = MOBILITY_EXERCISES[id]
                      if (!exercise) return null
                      return <li key={id}><h3>{exercise.name}</h3><p className="training-muted">{exercise.dose}</p><p>{exercise.how}</p><p className="training-muted">Przerwij: {exercise.stop}</p></li>
                    })}
                  </ul>
                </div>
              ) : null}
            </section>
          )
        })}
      </div>
      <aside className="training-note" aria-label="Wskazówka o postawie">
        <h3>{POSTURE_TIP.title}</h3><p>{POSTURE_TIP.text}</p><p>{POSTURE_TIP.proposal}</p><p>{POSTURE_TIP.stop}</p><SourceLinks ids={POSTURE_TIP.sources} />
      </aside>
    </section>
  )
}
