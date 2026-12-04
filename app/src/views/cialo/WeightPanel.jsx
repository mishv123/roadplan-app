import { useState } from 'react'
import { avg7, weightSeries, todayKey } from '../../lib/bodyDerive.js'
import { useBodyStore } from '../../store/bodyStore.js'

export default function WeightPanel() {
  const weight = useBodyStore((s) => s.weight)
  const logWeight = useBodyStore((s) => s.logWeight)
  const [kg, setKg] = useState('')

  const series = [...weightSeries(weight)].reverse() // malejąco (najnowsze u góry)
  const avg = avg7(weight, todayKey())

  const submit = () => {
    const n = Number(kg)
    if (!Number.isFinite(n) || kg === '') return
    logWeight(n)
    setKg('')
  }

  return (
    <section className="weight" aria-label="Pomiary wagi">
      <div className="weight-form">
        <input
          className="weight-input t-data"
          type="number"
          step="0.1"
          aria-label="Waga (kg)"
          value={kg}
          onChange={(e) => setKg(e.target.value)}
        />
        <button type="button" className="btn btn-accent" onClick={submit}>
          ZAPISZ WAGĘ
        </button>
      </div>

      <p className="weight-avg t-macro">ŚR 7 DNI: {avg !== null ? `${avg} kg` : '—'}</p>

      {series.length > 1 ? (
        <ul className="weight-log">
          <li className="weight-row weight-head">
            <span className="t-data">DATA</span>
            <span className="t-data">KG</span>
            <span className="t-data">ŚR 7D</span>
          </li>
          {series.map((w) => (
            <li key={w.d} className="weight-row">
              <span className="weight-date t-data">{w.d}</span>
              <span className="weight-kg t-data">{w.kg}</span>
              <span className="weight-avgcol t-data">{w.avg !== null ? w.avg : '—'}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
