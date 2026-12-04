import { MOBILITY_EXERCISES, POSTURE_TIP } from '../../data/trainingRoutines.js'
import { strengthPlans, STRENGTH_GUIDES } from '../../data/trainingStrength.js'
import { TRAINING_SOURCES } from '../../data/trainingSources.js'
import TrainingGuide, { SourceLinks } from './TrainingGuide.jsx'

export default function TrainingLibrary() {
  return <div className="training-stack">
    <section><h2>Mobilność i rozciąganie</h2><p>Otwórz ćwiczenie, aby sprawdzić ustawienie i wykonanie. Nie pogłębiaj ruchu przez ból.</p>
      <div className="training-library">{Object.entries(MOBILITY_EXERCISES).map(([id, ex]) => <details key={id}><summary><span>{ex.name}</span><span className="training-muted">{ex.area}</span></summary><p>{ex.dose}</p><TrainingGuide exercise={ex} /></details>)}</div>
    </section>
    <section className="training-note" aria-label="Wskazówka o postawie"><h2>{POSTURE_TIP.title}</h2><p>{POSTURE_TIP.text}</p><p>{POSTURE_TIP.proposal}</p><p>{POSTURE_TIP.stop}</p><SourceLinks ids={POSTURE_TIP.sources} /></section>
    <section><h2>Ćwiczenia siłowe A/B</h2><div className="training-library">{strengthPlans().flatMap((p) => p.ex).map((ex) => <details key={ex.id}><summary>{ex.n}</summary><TrainingGuide exercise={STRENGTH_GUIDES[ex.id]} /></details>)}</div></section>
    <section><h2>Skąd pochodzą zalecenia</h2><p>Technika opiera się na poniższych materiałach. Kolejność, warianty i dawkowanie startowe są przykładowym układem.</p>
      <details><summary>Rejestr źródeł</summary><dl className="training-source-register">{Object.entries(TRAINING_SOURCES).map(([id, s]) => <div key={id}><dt><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></dt><dd>{s.scope}</dd></div>)}</dl></details>
    </section>
  </div>
}
