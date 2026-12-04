import { useState } from 'react'
import { STRENGTH_GUIDES, STRENGTH_RULES } from '../../data/trainingStrength.js'
import { GYM_AB } from '../../data/bodyPlans.js'
import { useTrainingStore } from '../../store/trainingStore.js'
import { SourceLinks } from './TrainingGuide.jsx'
import TrainingGuide from './TrainingGuide.jsx'
import { strengthPlanForDate } from '../../lib/trainingDay.js'

export default function GymSession({ date = new Date() }) {
  const preferences = useTrainingStore((s) => s.preferences)
  const block = strengthPlanForDate(preferences, date)
  const [open, setOpen] = useState(false)
  if (!block) return null
  const planName = block.name
  const guideFor = (exercise) => {
    const legacy = GYM_AB.flatMap((plan) => plan.ex).find((candidate) => candidate.ref === exercise.ref)
    const sourceByRef = { ua7: 'S-T25', ua6: 'S-T24', ub1: 'S-T33', ub2: 'S-T20', ub3: 'S-T28', ub5: 'S-T27', ub6: 'S-T24', ua4: 'S-T29', ua5: 'S-T30', la5: 'S-T26', la3: 'S-T31', lb2: 'S-T32' }
    return STRENGTH_GUIDES[legacy?.id] || STRENGTH_GUIDES[exercise.ref] || {
      setup: 'Ustaw stabilną pozycję i wybierz obciążenie pozwalające zachować kontrolę.',
      how: `Wykonuj ${exercise.n.toLowerCase()} spokojnie, bez skracania zakresu.`,
      easier: 'Zmniejsz obciążenie lub zakres ruchu.',
      stop: 'Przerwij przy bólu, drętwieniu, zawrotach głowy lub utracie kontroli.',
      sources: [sourceByRef[exercise.ref] || 'S-T20'],
    }
  }

  return (
    <section className="gym" aria-label="Sesja siłowa">
      <div className="gym-head">
        <span className="gym-title t-label">{planName}</span>
      </div>
      <button type="button" className="btn btn-accent gym-log" onClick={() => setOpen((value) => !value)}>{open ? 'Zamknij instrukcję' : `Rozpocznij ${planName}`}</button>
      {open ? <>
        <details className="training-note" open><summary>Rozgrzewka i zasady progresji</summary>
          <ul className="cardio-rules">{STRENGTH_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <p>Wykonaj ruchy we własnym tempie. Jeśli pojawi się ból, zawroty głowy lub pogorszenie objawów, przerwij i skonsultuj się ze specjalistą.</p>
          <SourceLinks ids={['S-T01']} />
        </details>
        <ul className="gym-list">
          {(block?.ex || []).map((ex) => <li key={ex.id} className="exrow">
            <div><span className="exrow-name">{ex.n}</span><span className="training-muted">{ex.dose}</span></div>
            <TrainingGuide exercise={guideFor(ex)} />
          </li>)}
        </ul>
      </> : null}
    </section>
  )
}
