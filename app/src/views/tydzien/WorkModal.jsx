import { useEffect, useState } from 'react'
import { t2m } from '../../lib/week.js'

// Edytor dnia pracy (port openWork/saveWork/markDayFree): godziny zmiany + stawka godzinowa,
// albo oznaczenie dnia jako wolny.
export default function WorkModal({ day, dayName, current, rate, onSave, onFree, onClose }) {
  const def = current || { from: '08:00', to: '16:00' }
  const [from, setFrom] = useState(def.from)
  const [to, setTo] = useState(def.to)
  const [rateVal, setRateVal] = useState(rate || 0)
  const [err, setErr] = useState(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function save() {
    if (t2m(to) <= t2m(from)) {
      setErr('Godzina „do"musi być po „od".')
      return
    }
    onSave({ from, to }, parseFloat(rateVal) || 0)
  }

  return (
    <div className="wmodal-overlay" onClick={onClose}>
      <div
        className="wmodal"
        role="dialog"
        aria-modal="true"
        aria-label={`Praca — ${dayName}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wmodal-head">
          <h2 className="wmodal-title t-label">Praca — {dayName}</h2>
          <button type="button" className="wmodal-close" aria-label="Zamknij" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="wmodal-row">
          <label className="wmodal-field t-label">
            od
            <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="wmodal-field t-label">
            do
            <input type="time" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <label className="wmodal-field t-label">
            stawka zł/h
            <input
              type="number"
              inputMode="decimal"
              value={rateVal}
              onChange={(e) => setRateVal(e.target.value)}
            />
          </label>
        </div>

        {err && (
          <div className="wmodal-err t-label" role="alert">
            {err}
          </div>
        )}

        <div className="wmodal-actions">
          <button type="button" className="wmodal-save t-label" onClick={save}>
            Ustaw pracę
          </button>
          <button type="button" className="wmodal-free t-label" onClick={onFree}>
             Dzień wolny
          </button>
          <button type="button" className="wmodal-cancel t-label" onClick={onClose}>
            Anuluj
          </button>
        </div>
      </div>
    </div>
  )
}
