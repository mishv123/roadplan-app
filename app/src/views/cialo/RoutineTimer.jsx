import { useEffect, useRef, useState } from 'react'

export default function RoutineTimer({ seconds }) {
  const [remaining, setRemaining] = useState(seconds)
  const [running, setRunning] = useState(false)
  const deadline = useRef(0)
  useEffect(() => {
    if (!running) return
    const tick = () => {
      const rest = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))
      setRemaining(rest)
      if (rest === 0) setRunning(false)
    }
    const interval = setInterval(tick, 200)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [running])
  const toggle = () => {
    if (running) setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)))
    else deadline.current = Date.now() + remaining * 1000
    setRunning(!running)
  }
  return <div className="routine-timer">
    <span className="routine-clock" role="timer" aria-label="Pozostały czas">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</span>
    <button className="btn" type="button" onClick={toggle} disabled={remaining === 0}>{running ? 'Pauza' : 'Uruchom timer'}</button>
    <button className="btn" type="button" onClick={() => { setRunning(false); setRemaining(seconds) }}>Od początku</button>
    {remaining === 0 ? <span role="status">Czas minął. Przejdź dalej, kiedy skończysz.</span> : null}
    <small>Opcjonalny czas całego ćwiczenia, razem ze zmianą stron i odpoczynkiem. Bez automatycznego przejścia.</small>
  </div>
}
