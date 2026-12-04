import { useEffect, useState } from 'react'
import { dayDelta, lightWindows, moonPhase, seasonMark, sunArc } from '../lib/ephemeris.js'
import { skyPhase, solarCalc } from '../lib/solar.js'
import '../views/dzien.css'

/**
 * Tarcza Księżyca z prawdziwym terminatorem.
 * k = 1 − 2·illum: 1 to nów, 0 kwadra, −1 pełnia.
 * Oświetlona część = półokrąg domknięty elipsą o półosi |k|·r.
 */
function MoonGlyph({ illum, waxing }) {
  const r = 6
  const k = 1 - 2 * illum
  const rx = Math.abs(k) * r
  const sweep = k > 0 ? 1 : 0
  const d = `M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${rx} ${r} 0 0 ${sweep} 0 ${-r} Z`
  return (
    <svg viewBox="-8 -8 16 16" width="16" height="16" aria-hidden="true" className="dzien-eph-moon">
      <circle cx="0" cy="0" r={r} fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45" />
      <path d={d} fill="currentColor" transform={waxing ? undefined : 'scale(-1,1)'} />
    </svg>
  )
}

/** Łuk wysokości Słońca nad horyzontem. Rysunek, nie wykres — bez osi i podziałki. */
function SunArc({ arc }) {
  return (
    <svg
      viewBox={`0 0 ${arc.w} ${arc.h}`}
      width={arc.w}
      height={arc.h}
      aria-hidden="true"
      className="dzien-eph-arc-svg"
    >
      <line
        x1="0"
        y1={arc.h - 3}
        x2={arc.w}
        y2={arc.h - 3}
        stroke="currentColor"
        strokeWidth="0.6"
        opacity="0.3"
      />
      <path d={arc.d} fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      {arc.inDay ? <circle cx={arc.nowX} cy={arc.nowY} r="2.4" fill="currentColor" /> : null}
    </svg>
  )
}

export default function Efemerydy({ now: nowProp }) {
  const [now, setNow] = useState(() => nowProp ?? new Date())
  useEffect(() => {
    if (nowProp) {
      setNow(nowProp)
      return undefined
    }
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [nowProp])

  const delta = dayDelta(now)
  const moon = moonPhase(now)
  const season = seasonMark(now)
  const light = lightWindows(now)
  const arc = sunArc(now, { w: 190, h: 25 })
  const phase = skyPhase(now, solarCalc(now)) || 'day'
  if (!delta && !moon && !season) return null

  return (
    <aside className="dzien-eph" data-phase={phase} aria-label="Efemerydy dnia">
      {delta ? <span className="dzien-eph-item">{delta.text} niż wczoraj</span> : null}
      {moon ? (
        <span className="dzien-eph-item">
          <MoonGlyph illum={moon.illum} waxing={moon.waxing} />
          {moon.name}
        </span>
      ) : null}
      {light ? <span className="dzien-eph-item">złota godzina {light.golden}</span> : null}
      {season ? (
        <span className="dzien-eph-item">
          {season.today ? `dziś ${season.name}` : `${season.name} za ${season.days} dni`}
        </span>
      ) : null}
      {arc ? (
        <span className="dzien-eph-arc">
          <SunArc arc={arc} />
          <span className="dzien-eph-arc-cap">
            {arc.transit} · {arc.altMax}°
          </span>
        </span>
      ) : null}
    </aside>
  )
}
