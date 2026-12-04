import { useEffect, useRef, useState } from 'react'
import { routineExercises, routineTime } from '../../data/trainingRoutines.js'
import { useTrainingStore } from '../../store/trainingStore.js'
import TrainingGuide from './TrainingGuide.jsx'
import RoutineTimer from './RoutineTimer.jsx'

export default function RoutineSession({ routine, variant, date, onClose }) {
  const exercises = routineExercises(routine.id, variant)
  const [index, setIndex] = useState(0)
  const [statuses, setStatuses] = useState({})
  const [savedId, setSavedId] = useState(null)
  const save = useTrainingStore((s) => s.saveSession)
  const undo = useTrainingStore((s) => s.removeSession)
  const issue = useTrainingStore((s) => s.storageIssue)
  const heading = useRef(null)
  const exercise = exercises[index]
  useEffect(() => { heading.current?.focus() }, [index, savedId])
  const advance = (status) => {
    setStatuses((s) => ({ ...s, [exercise.id]: status }))
    setIndex(index + 1)
  }
  const items = exercises.map((ex) => ({ id: ex.id, status: statuses[ex.id] || 'skipped' }))
  const anyDone = items.some((i) => i.status === 'done')
  return <section className="routine-session" aria-label={`Prowadzenie: ${routine.name}`}>
    <div className="training-heading"><p>{routine.name} · {variant === 'short' ? 'Wersja krótka' : 'Wersja pełna'} · {routineTime(routine.id, variant)}</p><button className="btn" onClick={onClose}>Wróć do dnia</button></div>
    {exercise ? <>
      <h2 ref={heading} tabIndex={-1}>{exercise.name}</h2>
      <p className="routine-dose">{exercise.dose}</p>
      <TrainingGuide exercise={exercise} />
      <RoutineTimer key={exercise.id} seconds={exercise.seconds} />
      <div className="training-actions">
        <button className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>Wstecz</button>
        <button className="btn" onClick={() => advance('skipped')}>Pomiń ćwiczenie</button>
        <button className="btn btn-accent" onClick={() => advance('done')}>Wykonane — dalej</button>
      </div>
      <button className="training-text-button" onClick={() => setIndex(exercises.length)}>Zakończ wcześniej</button>
      <p className="training-muted">Powrót do dnia nie zapisuje sesji. Aby zapisać część, wybierz „Zakończ wcześniej”.</p>
    </> : <>
      <h2 ref={heading} tabIndex={-1}>{savedId ? 'Zapis sesji' : 'Przejrzyj wykonanie'}</h2>
      <ul className="training-log">{exercises.map((ex) => <li key={ex.id}><span>{ex.name}</span><span>{statuses[ex.id] === 'done' ? 'Wykonane' : 'Pominięte'}</span></li>)}</ul>
      {issue ? <p role="alert">{issue}</p> : null}
      {savedId ? <div className="training-actions"><span role="status">{issue ? 'Sesja tylko w otwartej karcie.' : 'Sesja zapisana.'}</span><button className="btn" onClick={() => { undo(savedId); setSavedId(null) }}>Cofnij zapis sesji</button></div> : <div className="training-actions">
        <button className="btn" onClick={() => setIndex(Math.max(0, exercises.length - 1))}>Wstecz</button>
        <button className="btn btn-accent" disabled={!anyDone} onClick={() => { const id = save({ routineId: routine.id, variant, date, items }); if (id) setSavedId(id) }}>Zapisz wykonanie</button>
        {!anyDone ? <p>Nie wykonano żadnego ćwiczenia. Możesz wrócić do dnia bez zapisu.</p> : null}
      </div>}
    </>}
  </section>
}
