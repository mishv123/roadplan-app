import { useState } from 'react'
import { routineExercises, routineTime } from '../../data/trainingRoutines.js'
import TrainingGuide from './TrainingGuide.jsx'

export default function RoutineCard({ routine, onStart }) {
  const [variant, setVariant] = useState('full')
  return <section className="routine-card" aria-label={routine.name}>
    <div className="training-heading"><div><h2>{routine.name}</h2><p>{routine.purpose}</p></div><span>{routineTime(routine.id, variant)}</span></div>
    <fieldset className="training-variants"><legend>Wariant: {routine.name}</legend>
      {[['full', 'Pełna'], ['short', 'Krótka']].map(([value, label]) => <label key={value}><input type="radio" name={`variant-${routine.id}`} value={value} checked={variant === value} onChange={() => setVariant(value)} />{label}</label>)}
    </fieldset>
    <ol className="routine-list">{routineExercises(routine.id, variant).map((ex) => <li key={ex.id}><details><summary><span>{ex.name}</span><span className="training-muted">{ex.dose}</span></summary><TrainingGuide exercise={ex} /></details></li>)}</ol>
    <button className="btn" onClick={() => onStart(routine, variant)}>Rozpocznij prowadzenie: {routine.name.toLowerCase()}</button>
  </section>
}
