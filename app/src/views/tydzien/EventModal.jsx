import { useEffect, useState } from 'react'
import { isBody } from '../../lib/derive.js'
import { t2m } from '../../lib/week.js'
import { DAYS } from '../../data/constants.js'

// Edytor bloku (port openEvent/saveEvent/deleteEvent): kategoria kafelkami,
// dzień, od–do, Zrobione, usuwanie. Zapis = ręczny event (suggestion=false).
export default function EventModal({ editing, defaults, skills, customCats, onSave, onDelete, onToggleDone, onClose }) {
  const isEdit = !!editing
  const [catId, setCatId] = useState(isEdit ? editing.sourceId : (skills[2] || skills[0] || {}).id)
  const [day, setDay] = useState(isEdit ? editing.day : defaults.day)
  const [from, setFrom] = useState(isEdit ? editing.from : defaults.from)
  const [to, setTo] = useState(isEdit ? editing.to : defaults.to)
  const [err, setErr] = useState(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const cats = [
    ...skills.filter((s) => !isBody(s.id)),
    ...(customCats || []),
  ]

  function save() {
    if (!catId) {
      setErr('Wybierz kategorię (kafelek).')
      return
    }
    if (t2m(to) <= t2m(from)) {
      setErr('Godzina „do"musi być po „od".')
      return
    }
    onSave({ id: isEdit ? editing.id : null, day, from, to, sourceId: catId })
  }

  return (
    <div className="wmodal-overlay" onClick={onClose}>
      <div
        className="wmodal"
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edytuj blok' : 'Nowy blok'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wmodal-head">
          <h2 className="wmodal-title t-label">{isEdit ? 'Edytuj blok' : 'Nowy blok'}</h2>
          <button type="button" className="wmodal-close" aria-label="Zamknij" onClick={onClose}>
            ×
          </button>
        </div>

        {isEdit && editing.taskPath && (
          <div className="wmodal-hint t-label">powiązane z roadmapą: {editing.label}</div>
        )}

        <div className="wmodal-cats" role="group" aria-label="Kategoria">
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`wmodal-cat t-label${c.id === catId ? ' on' : ''}`}
              aria-pressed={c.id === catId}
              style={{ '--c': c.color || c.accent }}
              onClick={() => setCatId(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="wmodal-row">
          <label className="wmodal-field t-label">
            dzień
            <select value={day} onChange={(e) => setDay(+e.target.value)}>
              {DAYS.map((d, i) => (
                <option key={i} value={i}>
                  {d}
                </option>
              ))}
              <option value={-1}>tacka</option>
            </select>
          </label>
          <label className="wmodal-field t-label">
            od
            <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="wmodal-field t-label">
            do
            <input type="time" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>

        {err && (
          <div className="wmodal-err t-label" role="alert">
            {err}
          </div>
        )}

        <div className="wmodal-actions">
          <button type="button" className="wmodal-save t-label" onClick={save}>
            Zapisz
          </button>
          {isEdit && (
            <button type="button" className="wmodal-done t-label" onClick={() => onToggleDone(editing)}>
              {editing.completed ? 'Cofnij' : 'Zrobione'}
            </button>
          )}
          {isEdit && (
            <button type="button" className="wmodal-del t-label" onClick={() => onDelete(editing)}>
              Usuń
            </button>
          )}
          <button type="button" className="wmodal-cancel t-label" onClick={onClose}>
            Anuluj
          </button>
        </div>
      </div>
    </div>
  )
}
