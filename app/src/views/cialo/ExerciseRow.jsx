import { useState, useEffect } from 'react'
import { GYM_COACH, EXERCISE_MUSCLES, MUSCLE_GROUPS } from '../../data/gym.js'
import { COACH_EXTRA, MUSCLES_EXTRA } from '../../data/bodyPlans.js'
import { CORE_DRILLS } from '../../data/bodyCore.js'
import { useBodyStore } from '../../store/bodyStore.js'
import Dose from './Dose.jsx'
import TrainingGuide from './TrainingGuide.jsx'
import { STRENGTH_GUIDES } from '../../data/trainingStrength.js'

const MUSCLE_LABEL = Object.fromEntries(MUSCLE_GROUPS.map((m) => [m.id, m.label]))

// Jeden wiersz siłowni = pełne flow logowania bez nawigacji.
export default function ExerciseRow({ ex }) {
  const entry = useBodyStore((s) => s.gym?.ex?.[ex.id]) || { w: '', r: '', hist: [] }
  const logSet = useBodyStore((s) => s.logSet)
  const undoHist = useBodyStore((s) => s.undoHist)
  const coreStep = useBodyStore((s) => s.core.step)
  const [w, setW] = useState(entry.w ?? '')
  const [r, setR] = useState(entry.r ?? '')
  const [open, setOpen] = useState(false)

  const hist = entry.hist || []
  // Sync inputów ze stanem store'a gdy zmienia się z zewnątrz (undo cofa w/r do
  // poprzedniego wpisu) — inaczej pola pokazują starą wartość i ZAPIS re-loguje cofnięte.
  // Zależność na długości historii: user piszący w polu nie loguje, więc hist stały.
  useEffect(() => {
    setW(entry.w ?? '')
    setR(entry.r ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hist.length])

  const coach = GYM_COACH[ex.ref] || COACH_EXTRA[ex.ref]
  const muscles = EXERCISE_MUSCLES[ex.ref] || MUSCLES_EXTRA[ex.ref]
  const last = hist[hist.length - 1]

  // coreRef: jeśli ćwiczenie linkuje progresję CORE, dawka = aktualny krok drilla.
  let dose = ex.dose
  if (ex.coreRef) {
    const drill = CORE_DRILLS.find((d) => d.id === ex.coreRef)
    const step = coreStep[ex.coreRef]
    if (drill && drill.steps[step]) dose = drill.steps[step].dose
  }

  const save = () => {
    const wn = Number(w)
    if (!Number.isFinite(wn) || wn < 0 || w === '' || !String(r).trim()) return
    logSet(ex.id, { w: wn, r })
  }

  return (
    <li className="exrow" data-ex={ex.id}>
      <div className="exrow-head">
        <span className="exrow-name t-label">{ex.n}</span>
        <Dose id={ex.id} base={dose} label={ex.n} />
      </div>

      <div className="exrow-log">
        <label className="exrow-field">
          <span className="exrow-field-lbl t-data">KG</span>
          <input
            className="exrow-input t-data"
            type="number"
            step="0.5"
            aria-label={`KG: ${ex.n}`}
            value={w}
            onChange={(e) => setW(e.target.value)}
          />
        </label>
        <label className="exrow-field">
          <span className="exrow-field-lbl t-data">POWT</span>
          <input
            className="exrow-input t-data"
            type="text"
            aria-label={`Powtórzenia: ${ex.n}`}
            value={r}
            onChange={(e) => setR(e.target.value)}
          />
        </label>
        <button type="button" className="btn exrow-save" onClick={save}>
          ZAPIS
        </button>
        {last ? (
          <span className="exrow-last t-data">
            {last.w}kg×{last.r}
          </span>
        ) : (
          <span className="exrow-last exrow-last-empty t-data">—</span>
        )}
        {hist.length > 0 ? (
          <button
            type="button"
            className="exrow-undo"
            aria-label={`Cofnij ostatni wpis: ${ex.n}`}
            onClick={() => undoHist(ex.id)}
          >
            ↶
          </button>
        ) : null}
      </div>

      {coach ? (
        <>
          <button
            type="button"
            className="exrow-coach-toggle t-data"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Zwiń instrukcję' : 'Jak wykonać ćwiczenie'}
          </button>
          {open ? (
            <div className="exrow-coach">
              {STRENGTH_GUIDES[ex.id] ? <TrainingGuide exercise={STRENGTH_GUIDES[ex.id]} /> : <>
              <p className="exrow-coach-line"><b>PO CO</b> {coach.why}</p>
              <p className="exrow-coach-line"><b>JAK</b> {coach.how}</p>
              <p className="exrow-coach-line"><b>UWAGI</b> {coach.tips}</p>
              <p className="exrow-coach-line"><b>PROGRESJA</b> {coach.prog || ex.prog}</p>
              {muscles ? (
                <div className="exrow-muscles">
                  {(muscles.p || []).map((m) => (
                    <span key={m} className="mchip mchip-p t-data">{MUSCLE_LABEL[m] || m}</span>
                  ))}
                  {(muscles.s || []).map((m) => (
                    <span key={m} className="mchip mchip-s t-data">{MUSCLE_LABEL[m] || m}</span>
                  ))}
                </div>
              ) : null}
              </>}
            </div>
          ) : null}
        </>
      ) : null}
    </li>
  )
}
