import { useTrainingStore } from '../../store/trainingStore.js'
import { trainingDateWithCurrentTime, trainingTodayAction } from '../../lib/trainingDay.js'
import GymSession from './GymSession.jsx'
import MobilityOverview from './MobilityOverview.jsx'

export default function TrainingToday({ date, onPlan }) {
  const preferences = useTrainingStore((s) => s.preferences)
  const actionDate = trainingDateWithCurrentTime(new Date(`${date}T12:00:00`))
  const action = trainingTodayAction(preferences, actionDate)
  return <div className="training-stack">
    <div className="training-heading"><p className="training-date">{new Date(`${date}T12:00:00`).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}</p><button className="training-text-button" onClick={onPlan}>Zobacz plan tygodnia</button></div>
    <section className="training-day-work" aria-label="Dzisiejsza akcja">
      <h2>{action.label}</h2>
      {action.mode === 'strength' ? <GymSession date={actionDate} /> : <MobilityOverview primaryRoutineId={action.routineId} />}
    </section>
  </div>
}
