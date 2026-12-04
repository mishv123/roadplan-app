import { useState } from 'react'
import DayBar from '../components/DayBar.jsx'
import { useTrainingStore } from '../store/trainingStore.js'
import './cialo/cialo.css'
import './dzien.css'
import './cialo/training.css'
import GymSession from './cialo/GymSession.jsx'
import MobilityOverview from './cialo/MobilityOverview.jsx'
import useTrainingDate from './cialo/useTrainingDate.js'
import { trainingDateWithCurrentTime, trainingTodayAction } from '../lib/trainingDay.js'

export default function Cialo() {
  const date = useTrainingDate()
  const [openRoutineId, setOpenRoutineId] = useState(null)
  const storageIssue = useTrainingStore((state) => state.storageIssue)
  const preferences = useTrainingStore((state) => state.preferences)
  const actionDate = trainingDateWithCurrentTime(new Date(`${date}T12:00:00`))
  const action = trainingTodayAction(preferences, actionDate)

  return (
    <div className="cialo training">
      <header className="cialo-top">
        <h1 className="dzien-title">Ciało</h1>
        <DayBar />
      </header>
      <main className="cialo-panel cialo-single-page">
        {storageIssue ? <p role="alert">{storageIssue}</p> : null}
        <section aria-label="Dzisiejsza akcja">
          <h2>{action.mode === 'strength' ? 'Siła' : 'Mobilność'}</h2>
          {action.mode === 'strength' ? <GymSession date={actionDate} /> : (
            <button
              type="button"
              className="btn btn-accent"
              aria-expanded={openRoutineId === action.routineId}
              aria-controls={`mobility-${action.routineId}`}
              onClick={() => setOpenRoutineId((current) => current === action.routineId ? null : action.routineId)}
            >
              {action.label}
            </button>
          )}
        </section>
        <MobilityOverview openRoutineId={openRoutineId} onOpenRoutine={setOpenRoutineId} />
      </main>
    </div>
  )
}
