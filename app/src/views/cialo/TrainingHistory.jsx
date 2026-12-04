import { useBodyStore } from '../../store/bodyStore.js'
import { useTrainingStore } from '../../store/trainingStore.js'
import { ROUTINES } from '../../data/trainingRoutines.js'
import { GYM_AB } from '../../data/bodyPlans.js'
import { strengthPlans } from '../../data/trainingStrength.js'
import { postureHistory } from '../../lib/bodyDerive.js'
import PostureHistory from './PostureHistory.jsx'
import WeightPanel from './WeightPanel.jsx'

const names = Object.fromEntries([...GYM_AB, ...strengthPlans()].flatMap((plan) => plan.ex).map((exercise) => [exercise.id, exercise.n]))

export default function TrainingHistory({ date }) {
  const routines = useTrainingStore((s) => s.sessions)
  const remove = useTrainingStore((s) => s.removeSession)
  const gym = useBodyStore((s) => s.gym)
  const cardio = useBodyStore((s) => s.cardio)
  const posture = useBodyStore((s) => s.posture)
  const undoGym = useBodyStore((s) => s.undoSession)
  const undoSet = useBodyStore((s) => s.undoHist)
  const removeCardio = useBodyStore((s) => s.removeCardio)
  return <div className="training-stack">
    <section><h2>Rutyny</h2>{routines.length ? <ul className="training-log">{[...routines].reverse().map((s) => <li key={s.id}>
      <details><summary>{s.date} · {ROUTINES.find((r) => r.id === s.routineId)?.name || s.routineId} · {s.variant === 'short' ? 'Krótka' : 'Pełna'}{s.items.some((i) => i.status === 'skipped') ? ' · Częściowo' : ''}</summary>
        <ul>{s.items.map((i) => <li key={i.id}>{i.name || i.id} · {i.dose} · {i.status === 'done' ? 'Wykonane' : 'Pominięte'}</li>)}</ul>
      </details><button className="btn" onClick={() => remove(s.id)}>Cofnij zapis rutyny</button>
    </li>)}</ul> : <p className="training-muted">Brak zapisanych rutyn.</p>}</section>
    <section><h2>Treningi siłowe</h2>{gym?.sessions?.length ? <ul className="training-log">{[...gym.sessions].reverse().map((s, i) => <li key={`${s.d}-${s.plan}-${i}`}><span>{s.d} · {strengthPlans().find((plan) => plan.id === s.plan)?.name || `Plan ${s.plan} (hist.)`}</span><button className="btn" onClick={() => undoGym(s.plan, s.d)}>Cofnij zapis treningu</button></li>)}</ul> : <p className="training-muted">Brak zapisanych treningów.</p>}
      <details className="training-note"><summary>Ciężary i powtórzenia</summary>
        {Object.entries(gym?.ex || {}).filter(([, e]) => e?.hist?.length).length ? Object.entries(gym?.ex || {}).filter(([, e]) => e?.hist?.length).map(([id, ex]) => <div key={id}><h3>{names[id] || id}</h3><ul className="training-log">{[...ex.hist].reverse().map((h, i) => <li key={`${h.d}-${i}`}><span>{h.d}</span><span>{h.w} kg · {h.r}</span></li>)}</ul><button className="btn" onClick={() => undoSet(id)}>Cofnij ostatnią serię: {names[id] || id}</button></div>) : <p>Brak zapisanych serii.</p>}
      </details>
    </section>
    <details className="training-note"><summary>Starsze wpisy cardio</summary>{cardio?.length ? <ul className="training-log">{cardio.map((c, i) => ({ ...c, index: i })).reverse().map((c) => <li key={c.index}><span>{c.d} · {c.type} · {c.min} min{c.note ? ` · ${c.note}` : ''}</span><button className="btn" onClick={() => removeCardio(c.index)}>Cofnij zapis cardio</button></li>)}</ul> : <p className="training-muted">Brak zapisanych sesji cardio.</p>}</details>
    <details className="training-note"><summary>Dawna historia postawy</summary><p>Odhaczenia poprzedniego protokołu. Nie oznaczają wykonania nowych rutyn.</p><PostureHistory history={postureHistory(posture?.days || {}, date)} /></details>
    <details className="training-note"><summary>Pomiary wagi</summary><WeightPanel /></details>
  </div>
}
