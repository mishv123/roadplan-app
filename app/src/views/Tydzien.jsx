import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { useAppStore } from '../store/appStore.js'
import {
  weekId,
  getMonday,
  weekNumber,
  eventsFor,
  generateWeek,
  clearWeekSuggestions,
  moveEvent,
  mergeAdjacent,
  upsertEvent,
  setWorkDay as applyWorkDay,
  weekEarnings,
  weekStats,
  workMap,
  pad,
} from '../lib/week.js'
import { DAYS } from '../data/constants.js'
import CalGrid from './tydzien/CalGrid.jsx'
import Tray from './tydzien/Tray.jsx'
import WeekPanel from './tydzien/WeekPanel.jsx'
import EventModal from './tydzien/EventModal.jsx'
import WorkModal from './tydzien/WorkModal.jsx'
import SchedEditor from './tydzien/SchedEditor.jsx'
import './tydzien/tydzien.css'

export default function Tydzien() {
  const [weekOffset, setWeekOffset] = useState(0)
  const [eventModal, setEventModal] = useState(null) // {editing} | {defaults}
  const [workDay, setWorkDay] = useState(null)
  const [schedOpen, setSchedOpen] = useState(false)
  const state = useAppStore()

  const wid = weekId(weekOffset)
  const monday = getMonday(weekOffset)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const weekEvents = eventsFor(state.events, wid)
  const trayEvents = weekEvents.filter((e) => e.day === -1)
  const gridEvents = weekEvents.filter((e) => e.day >= 0)
  const stats = weekStats(state, weekOffset)
  const earnings = weekEarnings(state, wid)

  const setEvents = (events) => useAppStore.getState().setState({ events })

  function onGenerate() {
    setEvents(generateWeek(useAppStore.getState(), weekOffset))
  }
  function onClear() {
    setEvents(clearWeekSuggestions(useAppStore.getState().events, wid))
  }
  function onDropEvent(id, day, minutes) {
    const moved = moveEvent(useAppStore.getState().events, id, day, minutes)
    setEvents(mergeAdjacent(moved, wid))
  }
  function onEventClick(ev) {
    setEventModal({ editing: ev })
  }
  function onCellClick(day, minutes) {
    const snapped = Math.min(Math.max(Math.round(minutes / 30) * 30, 4 * 60), 23 * 60)
    const from = `${pad(Math.floor(snapped / 60))}:${pad(snapped % 60)}`
    const endMin = Math.min(snapped + 60, 24 * 60 - 1)
    const to = `${pad(Math.floor(endMin / 60))}:${pad(endMin % 60)}`
    setEventModal({ defaults: { day, from, to } })
  }

  // ── akcje modala eventu ──
  function saveEvent({ id, day, from, to, sourceId }) {
    setEvents(upsertEvent(useAppStore.getState(), wid, { id, day, from, to, sourceId }))
    setEventModal(null)
  }
  function deleteEvent(ev) {
    setEvents(useAppStore.getState().events.filter((e) => e.id !== ev.id))
    setEventModal(null)
  }
  function toggleDone(ev) {
    setEvents(useAppStore.getState().events.map((e) => (e.id === ev.id ? { ...e, completed: !e.completed } : e)))
    setEventModal(null)
  }

  // ── akcje modala pracy ──
  function saveWork(hours, rate) {
    const st = useAppStore.getState()
    const { config, events } = applyWorkDay(st, wid, workDay, hours)
    st.setState({ config: { ...config, hourlyRate: rate }, events })
    setWorkDay(null)
  }
  function freeWork() {
    const st = useAppStore.getState()
    const { config, events } = applyWorkDay(st, wid, workDay, null)
    st.setState({ config, events })
    setWorkDay(null)
  }

  const fmtD = (d) => `${d.getDate()}.${pad(d.getMonth() + 1)}`
  const wm = workMap(state, wid)

  return (
    <div className="tydzien">
      <PageHeader kicker="Planer czasu" title="Tydzień" />
      <div className="wk-bar">
        <div className="wk-nav">
          <button type="button" className="wk-btn" onClick={() => setWeekOffset((o) => o - 1)} aria-label="Poprzedni tydzień">
            ‹
          </button>
          <span className="wk-label t-data">
            {fmtD(monday)} – {fmtD(sunday)}
            <span className="wk-sprint t-label"> · tydzień #{weekNumber(weekOffset)}</span>
            {weekOffset !== 0 && (
              <button type="button" className="wk-today t-label" onClick={() => setWeekOffset(0)}>
                dziś
              </button>
            )}
          </span>
          <button type="button" className="wk-btn" onClick={() => setWeekOffset((o) => o + 1)} aria-label="Następny tydzień">
            ›
          </button>
        </div>
        <div className="wk-actions">
          <button type="button" className="wk-gen t-label" onClick={onGenerate}>
            Generuj tydzień
          </button>
          <button type="button" className="wk-clear t-label" onClick={onClear}>
            Wyczyść sugestie
          </button>
          <button type="button" className="wk-sched t-label" onClick={() => setSchedOpen(true)}>
            Harmonogramy
          </button>
        </div>
      </div>

      <WeekPanel state={state} offset={weekOffset} wid={wid} stats={stats} earnings={earnings} onOpenWork={setWorkDay} />

      <Tray events={trayEvents} state={state} />

      <CalGrid
        monday={monday}
        weekOffset={weekOffset}
        events={gridEvents}
        state={state}
        onEventClick={onEventClick}
        onDropEvent={onDropEvent}
        onCellClick={onCellClick}
      />

      {eventModal && (
        <EventModal
          editing={eventModal.editing}
          defaults={eventModal.defaults}
          skills={state.skills || []}
          customCats={state.customCats || []}
          onSave={saveEvent}
          onDelete={deleteEvent}
          onToggleDone={toggleDone}
          onClose={() => setEventModal(null)}
        />
      )}
      {workDay !== null && (
        <WorkModal
          day={workDay}
          dayName={DAYS[workDay]}
          current={wm[workDay]}
          rate={(state.config && state.config.hourlyRate) || 0}
          onSave={saveWork}
          onFree={freeWork}
          onClose={() => setWorkDay(null)}
        />
      )}
      {schedOpen && (
        <SchedEditor
          skills={state.skills || []}
          catNotes={state.catNotes || {}}
          onSave={({ skills, catNotes }) => useAppStore.getState().setState({ skills, catNotes })}
          onClose={() => setSchedOpen(false)}
        />
      )}
    </div>
  )
}
