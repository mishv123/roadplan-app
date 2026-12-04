import { useEffect, useState } from 'react'
import { solarCalc, fmtDayLen, smoothPath } from '../../lib/solar.js'
import { START_HOUR, END_HOUR, HOUR_H, t2m, pad, catColor, catName } from '../../lib/week.js'
import { DAYS } from '../../data/constants.js'

const COL_H = (END_HOUR - START_HOUR) * HOUR_H
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)

// Czerwona linia „teraz" — tylko dziś, odświeżana co minutę.
function NowLine() {
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 60000)
    return () => clearInterval(t)
  }, [])
  const now = new Date()
  const h = now.getHours() + now.getMinutes() / 60
  if (h < START_HOUR || h >= END_HOUR) return null
  return <div className="nowline" style={{ top: (h - START_HOUR) * HOUR_H }} />
}

function EventBlock({ ev, state, onEventClick, draggable }) {
  const color = catColor(state, ev.sourceId)
  const isWork = ev.sourceType === 'work'
  const top = ((t2m(ev.from) - START_HOUR * 60) / 60) * HOUR_H
  const ht = Math.max(16, ((t2m(ev.to) - t2m(ev.from)) / 60) * HOUR_H - 2)
  const compact = ht < 30
  const lbl = ev.label || catName(state, ev.sourceId)
  return (
    <div
      className={`ev${ev.suggestion ? ' sug' : ''}${ev.completed ? ' done' : ''}${isWork ? ' work' : ''}`}
      draggable={draggable && !isWork}
      onDragStart={(e) => e.dataTransfer.setData('text/plain', ev.id)}
      style={{ top, height: ht, '--c': color }}
      onClick={(e) => {
        e.stopPropagation()
        onEventClick(ev)
      }}
      title={`${lbl} ${ev.from}–${ev.to}${isWork ? '' : ' · klik = zrobione'}`}
    >
      {compact ? (
        <div className="ev-lbl ev-inline">
          {lbl} <span className="ev-time">{ev.from}–{ev.to}</span>
        </div>
      ) : (
        <>
          <div className="ev-lbl">{lbl}</div>
          <div className="ev-time">{ev.to === ev.from ? ev.from : `${ev.from}–${ev.to}`}</div>
        </>
      )}
    </div>
  )
}

// Siatka kalendarza: nagłówki z astro, kolumny dni z GRADIENTEM DNIA (pas .sky
// wschód→zachód per dzień) + krzywe wschodów/zachodów przez cały tydzień.
export default function CalGrid({ monday, weekOffset, events, state, onEventClick, onDropEvent, onCellClick }) {
  const todayIdx = weekOffset === 0 ? (new Date().getDay() + 6) % 7 : -1

  const days = DAYS.map((label, i) => {
    const dt = new Date(monday)
    dt.setDate(monday.getDate() + i)
    return { label, dt, astro: solarCalc(dt) }
  })

  // pasy światła + punkty krzywych (x = środek kolumny dnia)
  const risePts = []
  const setPts = []
  const skyBands = days.map(({ astro }, i) => {
    if (astro.polar === 'midnight') return null
    const rm = astro.polar === 'polar' ? START_HOUR * 60 : t2m(astro.rise)
    const sm = astro.polar === 'polar' ? END_HOUR * 60 : t2m(astro.set)
    const top = Math.max(0, ((rm - START_HOUR * 60) / 60) * HOUR_H)
    const bot = Math.min(COL_H, ((sm - START_HOUR * 60) / 60) * HOUR_H)
    if (astro.polar !== 'polar') {
      risePts.push({ x: i + 0.5, y: top })
      setPts.push({ x: i + 0.5, y: bot })
    }
    return bot - top > 0 ? { top, height: bot - top } : null
  })

  function handleDrop(e, day) {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    if (!id) return
    const rect = e.currentTarget.getBoundingClientRect()
    const minutes = START_HOUR * 60 + ((e.clientY - rect.top) / HOUR_H) * 60
    onDropEvent(id, day, minutes)
  }

  // klik w puste tło kolumny → nowy blok (bloki eventów mają stopPropagation)
  function handleColClick(e, day) {
    if (!onCellClick) return
    const rect = e.currentTarget.getBoundingClientRect()
    const minutes = START_HOUR * 60 + ((e.clientY - rect.top) / HOUR_H) * 60
    onCellClick(day, minutes)
  }

  return (
    <div className="cal">
      <div className="cal-head">
        <div className="cal-dh cal-dh-spacer" />
        {days.map(({ label, dt, astro }, i) => (
          <div key={i} className={`cal-dh${i >= 5 ? ' we' : ''}${i === todayIdx ? ' today' : ''}`}>
            <span className="cal-dname t-label">{label}</span>
            <small className="t-data">
              {dt.getDate()}.{pad(dt.getMonth() + 1)}
            </small>
            <div className="astro t-data">
              <span className="rise-t">{astro.rise}</span> <span className="set-t">{astro.set}</span>
            </div>
            <div className="day-len t-data">{fmtDayLen(astro.dayMinutes)}</div>
          </div>
        ))}
      </div>
      <div className="cal-body" style={{ height: COL_H }}>
        <div className="timecol">
          {HOURS.map((h) => (
            <div key={h} className="tlabel t-data" style={{ height: HOUR_H }}>
              {pad(h)}:00
            </div>
          ))}
        </div>
        {days.map((_, day) => (
          <div
            key={day}
            className={`daycol${day === todayIdx ? ' today' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, day)}
            onClick={(e) => handleColClick(e, day)}
          >
            {skyBands[day] && (
              <div className="sky" style={{ top: skyBands[day].top, height: skyBands[day].height }} />
            )}
            {HOURS.map((h) => (
              <div key={h} className="hourline" style={{ height: HOUR_H }} />
            ))}
            {events
              .filter((e) => e.day === day)
              .map((ev) => (
                <EventBlock key={ev.id} ev={ev} state={state} onEventClick={onEventClick} draggable />
              ))}
            {day === todayIdx && <NowLine />}
          </div>
        ))}
        {risePts.length >= 2 && (
          <svg className="daylight-curves" viewBox={`0 0 7 ${COL_H}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="riseCurve" d={smoothPath(risePts)} />
            <path className="setCurve" d={smoothPath(setPts)} />
          </svg>
        )}
      </div>
    </div>
  )
}
