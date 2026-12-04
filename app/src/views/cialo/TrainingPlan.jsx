import { CARDIO_CHOICES, useTrainingStore } from '../../store/trainingStore.js'
import { useBodyStore } from '../../store/bodyStore.js'
import { adjacentStrength, DAY_MODES, trainingWeek, WEEKDAYS } from '../../lib/trainingDay.js'
import GymSession from './GymSession.jsx'
import CardioPanel from './CardioPanel.jsx'

export default function TrainingPlan() {
  const preferences = useTrainingStore((s) => s.preferences)
  const setPreference = useTrainingStore((s) => s.setPreference)
  const setDay = useTrainingStore((s) => s.setDay)
  const reset = useTrainingStore((s) => s.resetWeek)
  const legacyWeek = useBodyStore((s) => s.week)
  const week = trainingWeek(preferences)
  return <div className="training-stack">
    <section aria-label="Plan tygodnia">
      <h2>Plan tygodnia</h2>
      <p>Rutyny rano i wieczorem pozostają dostępne każdego dnia. A i B zmieniają się po zapisaniu treningu; pominięty dzień nie tworzy zaległości.</p>
      <div className="training-form">
        <label>Etap<select value={preferences.phase} onChange={(e) => setPreference('phase', e.target.value)}><option value="start">Wejście — dwa treningi siłowe</option><option value="regular">Regularnie — trzy treningi siłowe</option></select></label>
        <label>Domyślne cardio<select value={preferences.cardio} onChange={(e) => setPreference('cardio', e.target.value)}>{CARDIO_CHOICES.map((x) => <option key={x}>{x}</option>)}</select></label>
      </div>
      <p className="training-muted">Przejdź do etapu „Regularnie”, gdy znasz ćwiczenia, kończysz serie z zapasem i odzyskujesz komfort przed kolejną sesją. Nic nie zwiększa się samo po upływie czasu.</p>
      <div className="training-week">{WEEKDAYS.map((day, i) => <label key={day}><span>{day}</span><select aria-label={`Plan: ${day}`} value={week[i]} onChange={(e) => setDay(i, e.target.value)}>{Object.entries(DAY_MODES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>)}</div>
      {adjacentStrength(week) ? <p role="status" className="training-caution">Siła wypada dzień po dniu. Na powrót rozdziel sesje dniem bez treningu siłowego.</p> : null}
      {preferences.week ? <><p className="training-muted">Własny rozkład dni — zmiana etapu go nie nadpisuje.</p><button className="btn" onClick={reset}>Przywróć dni dla tego etapu</button></> : null}
      {legacyWeek ? <details className="training-note"><summary>Poprzedni szablon D1–D7</summary><p>Archiwalny układ zmianowy, bez przypisania do dni kalendarza.</p><ul>{Object.entries(legacyWeek).map(([day, slots]) => <li key={day}>{day}: {(Array.isArray(slots) ? slots : []).join(', ') || 'wolne'}</li>)}</ul></details> : null}
    </section>
    <GymSession />
    <CardioPanel key={preferences.cardio} />
  </div>
}
