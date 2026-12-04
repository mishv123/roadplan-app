import { useEffect, useState } from 'react'
import { dayProgress, nightProgress, skyPhase, solarCalc } from '../lib/solar.js'
import '../views/dzien.css'

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <circle cx="8" cy="8" r="2.6" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round">
        <line x1="8" y1="1.2" x2="8" y2="3.2" />
        <line x1="8" y1="12.8" x2="8" y2="14.8" />
        <line x1="1.2" y1="8" x2="3.2" y2="8" />
        <line x1="12.8" y1="8" x2="14.8" y2="8" />
        <line x1="3.2" y1="3.2" x2="4.6" y2="4.6" />
        <line x1="11.4" y1="11.4" x2="12.8" y2="12.8" />
        <line x1="12.8" y1="3.2" x2="11.4" y2="4.6" />
        <line x1="4.6" y1="11.4" x2="3.2" y2="12.8" />
      </g>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M11.2 3.1a5.4 5.4 0 1 0 1.6 8.6 4.4 4.4 0 1 1-1.6-8.6z"
      />
    </svg>
  )
}

export default function DayBar({ now: nowProp }) {
  const [now, setNow] = useState(() => nowProp ?? new Date())
  useEffect(() => {
    if (nowProp) {
      setNow(nowProp)
      return undefined
    }
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [nowProp])
  const sun = solarCalc(now)
  if (sun.rise === '--:--') return null
  const phase = skyPhase(now, sun) || 'day'
  const progress = phase === 'night' ? nightProgress(now, sun) : dayProgress(now, sun)
  const pct = progress == null ? 0 : Math.round(progress * 100)
  const night = phase === 'night'
  return (
    <div className="dzien-sun" data-phase={phase}>
      <span className="dzien-sun-t">{night ? sun.set : sun.rise}</span>
      <span className="dzien-sky-icon" aria-label={night ? 'księżyc' : 'słońce'}>
        {night ? <MoonIcon /> : <SunIcon />}
      </span>
      <span className="dzien-sun-t">{night ? sun.rise : sun.set}</span>
      <div
        className="dzien-daybar"
        style={{ '--pct': `${pct}%` }}
        role="progressbar"
        aria-label={night ? 'Postęp nocy' : 'Postęp dnia'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={
          night
            ? `${sun.set} – ${sun.rise}, ${pct} procent nocy`
            : `${sun.rise} – ${sun.set}, ${pct} procent dnia`
        }
      >
        <span className="dzien-daybar-remain" />
        <span className="dzien-daybar-now" />
      </div>
    </div>
  )
}
