import { useState } from 'react'
import { useBodyStore } from '../../store/bodyStore.js'

// Edytowalna dawka: klik = input inline, Enter/blur = setDose, ↺ reset gdy nadpisana.
// `id` = klucz w doses; `base` = domyślna dawka ze źródła. Wyświetlamy string verbatim
// ze źródła (z en-dashami, np. `3×8–12`) — bez normalizacji typografii.
export default function Dose({ id, base, label }) {
  const doses = useBodyStore((s) => s.doses)
  const setDose = useBodyStore((s) => s.setDose)
  const resetDose = useBodyStore((s) => s.resetDose)
  const [editing, setEditing] = useState(false)

  const overridden = doses[id] !== undefined
  const effective = doses[id] ?? base
  const value = effective

  // Zapisz tylko gdy realnie zmieniono. Równe base → wróć do base (resetDose,
  // by `overridden` znów było false), zamiast zapisywać base jako nadpisanie.
  const commit = (raw) => {
    const next = raw.trim()
    if (next === base) {
      if (overridden) resetDose(id)
    } else if (next !== effective) {
      setDose(id, next)
    }
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        className="dose-input t-data"
        type="text"
        aria-label={`Dawka: ${label}`}
        defaultValue={value}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit(e.target.value)
          } else if (e.key === 'Escape') {
            setEditing(false)
          }
        }}
        onBlur={(e) => commit(e.target.value)}
      />
    )
  }

  return (
    <span className="dose">
      <button
        type="button"
        className={`dose-val t-data${overridden ? ' dose-edited' : ''}`}
        aria-label={`Dawka: ${label}`}
        onClick={() => setEditing(true)}
      >
        {value}
      </button>
      {overridden ? (
        <button
          type="button"
          className="dose-reset"
          aria-label={`Reset dawki: ${label}`}
          onClick={() => resetDose(id)}
        >
          ↺
        </button>
      ) : null}
    </span>
  )
}
