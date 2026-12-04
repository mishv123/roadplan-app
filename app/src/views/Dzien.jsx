import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  addCalendarDays,
  formatDatePl,
  DEMO_LINE,
  isSunday,
  todayLines,
  firstBalanceCurrent,
} from '../lib/dayDerive.js'
import { dzienStackLine } from '../lib/stackDerive.js'
import DayBar from '../components/DayBar.jsx'
import Efemerydy from '../components/Efemerydy.jsx'
import { useTrainingStore } from '../store/trainingStore.js'
import { trainingTodayAction } from '../lib/trainingDay.js'
import { BALANCE_AREAS } from '../data/balanceAreas.js'
import { useDayStore } from '../store/dayStore.js'
import { usePathStore } from '../store/pathStore.js'
import './dzien.css'

function tomorrowLabel(line) {
  if (line.empty) return ''
  if (line.text === DEMO_LINE) return 'Zadanie demo'
  return line.text.split('.')[0].trim()
}

export default function Dzien({ now: nowProp }) {
  const [now, setNow] = useState(() => nowProp ?? new Date())
  useEffect(() => {
    if (nowProp) {
      setNow(nowProp)
      return undefined
    }
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [nowProp])

  const rhythm = useDayStore((s) => s.rhythm)
  const weekendReturn = useDayStore((s) => s.weekendReturn)
  const setRhythm = useDayStore((s) => s.setRhythm)
  const setWeekendReturn = useDayStore((s) => s.setWeekendReturn)
  const preferences = useTrainingStore((s) => s.preferences)
  const balancePriorities = useDayStore((s) => s.balancePriorities)
  const balanceNow = useDayStore((s) => s.balanceNow)
  const statusById = usePathStore((s) => s.statusById)
  const stackNow = dzienStackLine(statusById)
  const balanceNowLine = firstBalanceCurrent(balancePriorities, balanceNow, BALANCE_AREAS)
  const bodyAction = trainingTodayAction(preferences, now)
  const cialoLine = bodyAction?.label || ''
  const applyStack = (line) => {
    if (line.axis !== 'stack') return line
    if (rhythm.stack && String(rhythm.stack).trim()) return line
    return { ...line, text: stackNow.text, href: stackNow.href, empty: false }
  }
  const lines = todayLines(rhythm, cialoLine, balanceNowLine, stackNow).map(applyStack)
  const tomorrowDate = addCalendarDays(now, 1)
  const tomorrowAction = trainingTodayAction(preferences, tomorrowDate)
  const tomorrow = todayLines(rhythm, tomorrowAction.label, balanceNowLine, stackNow).map(applyStack)
  const sunday = isSunday(now)

  return (
    <div className="dzien dzien-fill">
      <header className="dzien-top">
        <div>
          <p className="dzien-date">{formatDatePl(now)}</p>
          <h1 className="dzien-title">Dziś</h1>
        </div>
        <Efemerydy now={now} />
        <DayBar now={now} />
      </header>

      {!sunday && weekendReturn ? (
        <p className="dzien-fallback" role="status" aria-label="Gdy dzień się sypie">
          {weekendReturn}
        </p>
      ) : null}

      {sunday ? (
        <form
          className="dzien-sunday"
          onSubmit={(e) => e.preventDefault()}
          aria-label="Rytm tygodnia"
        >
          <label>
            Stack
            <input
              value={rhythm.stack || ''}
              onChange={(e) => setRhythm({ stack: e.target.value })}
            />
          </label>
          <label>
            Balans
            <input
              value={rhythm.balans || ''}
              onChange={(e) => setRhythm({ balans: e.target.value })}
            />
          </label>
          <label>
            Ciało
            <input
              value={rhythm.cialo || ''}
              onChange={(e) => setRhythm({ cialo: e.target.value })}
            />
          </label>
          <label>
            Zwrot na weekend
            <input
              value={weekendReturn || ''}
              onChange={(e) => setWeekendReturn(e.target.value)}
            />
          </label>
        </form>
      ) : null}

      <div className="dzien-doors">
        {lines.map((line) => (
          <article key={line.axis} className={line.empty ? 'dzien-item mute' : 'dzien-item'}>
            <div className="dzien-giant" aria-hidden="true">
              {line.num}
            </div>
            <div className="dzien-num">{line.kicker}</div>
            <p>{line.text}</p>
            {line.href ? (
              line.href.startsWith('http') ? (
                <a className="dzien-open" href={line.href}>
                  Otwórz źródło
                </a>
              ) : (
                <Link className="dzien-open" to={line.href}>
                  Otwórz
                </Link>
              )
            ) : null}
          </article>
        ))}
      </div>

      <footer className="dzien-later" aria-label="Jutro">
        <p className="dzien-later-date">Jutro · {formatDatePl(addCalendarDays(now, 1))}</p>
        <ol className="dzien-later-list">
          {tomorrow.map((line) => {
            const label = tomorrowLabel(line)
            return (
              <li key={line.axis} className={line.empty ? 'mute' : undefined}>
                <span className="dzien-later-axis">{line.kicker}</span>
                {label ? <span className="dzien-later-text">{label}</span> : null}
              </li>
            )
          })}
        </ol>
      </footer>
    </div>
  )
}
