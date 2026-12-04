import { useEffect, useMemo, useState } from 'react'
import { DAYS } from '../../data/constants.js'
import { t2m } from '../../lib/week.js'
import {
  schedulableSkills,
  schedDraftFrom,
  applySchedDraft,
  resetSchedForSkill,
  isSchedModified,
  setCatNote,
  hasRamp,
} from '../../lib/sched.js'

// Edytor harmonogramów torów (port renderSchedEditor/saveSched): wybór toru + edycja
// flex (cel h/tydz, blok, limit dzienny, obciążenie, dozwolone dni, preferowane okna) lub
// fixed (stałe bloki) + notatka + reset do domyślnych.
export default function SchedEditor({ skills, catNotes, onSave, onClose }) {
  const list = useMemo(() => schedulableSkills(skills), [skills])
  const [skillId, setSkillId] = useState(list[0]?.id || '')
  const skill = list.find((s) => s.id === skillId) || list[0]
  const [draft, setDraft] = useState(() => schedDraftFrom(skill, catNotes?.[skillId]))
  const [newWin, setNewWin] = useState({ from: '16:00', to: '20:00' })
  const [err, setErr] = useState(null)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    setDraft(schedDraftFrom(skill, catNotes?.[skill?.id]))
    setErr(null)
  }, [skillId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!skill) return null
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const toggleDay = (i) =>
    set({ allowedDays: draft.allowedDays.includes(i) ? draft.allowedDays.filter((x) => x !== i) : [...draft.allowedDays, i] })
  const addWindow = () => {
    if (t2m(newWin.from) >= t2m(newWin.to)) {
      setErr('Okno: „do"musi być po „od".')
      return
    }
    set({ windows: [...draft.windows, { ...newWin }].sort((a, b) => t2m(a.from) - t2m(b.from)) })
    setErr(null)
  }
  const rmWindow = (i) => set({ windows: draft.windows.filter((_, idx) => idx !== i) })

  function save() {
    if (draft.type === 'flex' && !draft.allowedDays.length) {
      setErr('Zaznacz co najmniej jeden dozwolony dzień.')
      return
    }
    onSave({
      skills: applySchedDraft(skills, skill.id, draft),
      catNotes: setCatNote(catNotes, skill.id, draft.note),
    })
    setFlash(true)
    setTimeout(() => setFlash(false), 1500)
  }
  function reset() {
    const newSkills = resetSchedForSkill(skills, skill.id)
    onSave({ skills: newSkills, catNotes })
    setDraft(schedDraftFrom(newSkills.find((s) => s.id === skill.id), catNotes?.[skill.id]))
  }

  return (
    <div className="wmodal-overlay" onClick={onClose}>
      <div className="wmodal wmodal-wide" role="dialog" aria-modal="true" aria-label="Harmonogramy torów" onClick={(e) => e.stopPropagation()}>
        <div className="wmodal-head">
          <h2 className="wmodal-title t-label">Harmonogramy torów</h2>
          <button type="button" className="wmodal-close" aria-label="Zamknij" onClick={onClose}>×</button>
        </div>

        <label className="wmodal-field t-label">
          tor
          <select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            {list.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>

        <div className="sched-typerow">
          {['flex', 'fixed'].map((t) => (
            <button
              key={t}
              type="button"
              className={`sched-type t-label${draft.type === t ? ' on' : ''}`}
              aria-pressed={draft.type === t}
              onClick={() => set({ type: t })}
            >
              {t === 'flex' ? 'Elastyczny' : 'Stałe bloki'}
            </button>
          ))}
        </div>

        {draft.type === 'flex' ? (
          <>
            <div className="wmodal-row">
              <label className="wmodal-field t-label">
                cel h/tydz
                <input type="number" min="0" step="0.25" value={draft.targetHours} onChange={(e) => set({ targetHours: parseFloat(e.target.value) || 0 })} />
              </label>
              <label className="wmodal-field t-label">
                długość bloku (h)
                <input type="number" min="0.25" step="0.25" value={draft.blockSize} onChange={(e) => set({ blockSize: parseFloat(e.target.value) || 0.25 })} />
              </label>
              <label className="wmodal-field t-label">
                limit dzienny (h)
                <input type="number" min="0" step="0.25" value={draft.dailyLimit} placeholder="brak" onChange={(e) => set({ dailyLimit: e.target.value })} />
              </label>
            </div>

            {hasRamp(skill) && (
              <div className="wmodal-hint t-label">
                cel tego toru rośnie wg rampy tygodni — „cel h/tydz"działa dopiero po zdjęciu rampy (reset przywraca rampę)
              </div>
            )}

            <div className="sched-field">
              <span className="t-label">obciążenie</span>
              <div className="sched-toggles">
                {[['heavy', 'Ciężkie (prime-time)'], ['light', 'Lekkie']].map(([v, lbl]) => (
                  <button key={v} type="button" className={`sched-tgl t-label${draft.load === v ? ' on' : ''}`} onClick={() => set({ load: v })}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="sched-field">
              <span className="t-label">dozwolone dni</span>
              <div className="sched-toggles">
                {DAYS.map((d, i) => (
                  <button key={i} type="button" className={`sched-tgl sched-day t-label${draft.allowedDays.includes(i) ? ' on' : ''}`} aria-pressed={draft.allowedDays.includes(i)} onClick={() => toggleDay(i)}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="sched-field">
              <span className="t-label">preferowane okna (opcjonalnie)</span>
              {draft.windows.length === 0 ? (
                <span className="sched-empty t-label">brak — szuka w całym dniu</span>
              ) : (
                <div className="sched-wins">
                  {draft.windows.map((w, i) => (
                    <span key={i} className="sched-win t-data">
                      {w.from}–{w.to}
                      <button type="button" aria-label={`Usuń okno ${w.from}-${w.to}`} onClick={() => rmWindow(i)}>×</button>
                    </span>
                  ))}
                </div>
              )}
              <div className="sched-winadd">
                <input type="time" value={newWin.from} onChange={(e) => setNewWin((w) => ({ ...w, from: e.target.value }))} />
                <input type="time" value={newWin.to} onChange={(e) => setNewWin((w) => ({ ...w, to: e.target.value }))} />
                <button type="button" className="t-label" onClick={addWindow}>+ okno</button>
              </div>
            </div>
          </>
        ) : (
          <div className="sched-field">
            <span className="t-label">stałe bloki</span>
            {draft.slots.map((s, i) => (
              <div key={i} className="sched-slot">
                <select value={s.day} onChange={(e) => set({ slots: draft.slots.map((x, idx) => (idx === i ? { ...x, day: +e.target.value } : x)) })}>
                  {DAYS.map((d, di) => (
                    <option key={di} value={di}>{d}</option>
                  ))}
                </select>
                <input type="time" value={s.from} onChange={(e) => set({ slots: draft.slots.map((x, idx) => (idx === i ? { ...x, from: e.target.value } : x)) })} />
                <input type="time" value={s.to} onChange={(e) => set({ slots: draft.slots.map((x, idx) => (idx === i ? { ...x, to: e.target.value } : x)) })} />
                <button type="button" aria-label="Usuń blok" onClick={() => set({ slots: draft.slots.filter((_, idx) => idx !== i) })}>×</button>
              </div>
            ))}
            <button type="button" className="sched-addslot t-label" onClick={() => set({ slots: [...draft.slots, { day: 0, from: '18:00', to: '19:00' }] })}>
              + blok
            </button>
          </div>
        )}

        <label className="wmodal-field t-label">
          notatka w planerze (zamiast etapu z roadmapy)
          <input type="text" value={draft.note} placeholder="np. Hiszpański — Duolingo" onChange={(e) => set({ note: e.target.value })} />
        </label>

        {err && <div className="wmodal-err t-label" role="alert">{err}</div>}

        <div className="wmodal-actions">
          <button type="button" className="wmodal-save t-label" onClick={save}>
            {flash ? 'zapisano' : 'Zapisz tor'}
          </button>
          {isSchedModified(skills, skill.id) && (
            <button type="button" className="sched-reset t-label" onClick={reset}>Reset do domyślnych</button>
          )}
          <button type="button" className="wmodal-cancel t-label" onClick={onClose}>Zamknij</button>
        </div>
      </div>
    </div>
  )
}
