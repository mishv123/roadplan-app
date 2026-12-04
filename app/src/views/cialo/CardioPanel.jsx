import { useState } from 'react'
import { useBodyStore } from '../../store/bodyStore.js'
import { CARDIO_CHOICES, useTrainingStore } from '../../store/trainingStore.js'
import { SourceLinks } from './TrainingGuide.jsx'

// TR-D03 / [S-T02]: autorski punkt startowy, nie automatyczny plan biegowy.
const advice = {
  rower: 'Zacznij od 15–20 min spokojnej jazdy. Wybierz trasę bez trudnych podjazdów. Ustaw siodełko tak, by noga była prawie wyprostowana na dole skoku pedału.',
  basen: 'Zacznij od 15–20 min pobytu w wodzie z odpoczynkiem przy brzegu. Wybierz znany, komfortowy styl i równy oddech.',
  bieganie: 'Zacznij od 15–20 min marszu przeplatanego krótkim, spokojnym truchtem. Gdy oddech przyspiesza za mocno, wróć do marszu. Nie zwiększaj równocześnie czasu i tempa.',
}

export default function CardioPanel() {
  const preferred = useTrainingStore((s) => s.preferences.cardio)
  const log = useBodyStore((s) => s.logCardio)
  const [type, setType] = useState(preferred)
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')
  const [message, setMessage] = useState('')
  const submit = (event) => {
    event.preventDefault()
    const min = Number(minutes)
    if (!Number.isFinite(min) || min <= 0 || min > 1440) { setMessage('Podaj dodatni czas, maksymalnie jeden dzień.'); return }
    log({ type, min, note: note.trim() })
    setMinutes(''); setNote(''); setMessage('Cardio zapisane. Wpis możesz cofnąć w Historii.')
  }
  return <section className="training-cardio" aria-label="Cardio">
    <h2>Cardio</h2>
    <p className="training-muted">Rower, basen i bieganie są zamienne. Wpisuj faktycznie wykonany czas.</p>
    <form onSubmit={submit} className="training-form">
      <label>Rodzaj<select value={type} onChange={(e) => { setType(e.target.value); setMessage('') }}>{CARDIO_CHOICES.map((x) => <option key={x}>{x}</option>)}<option>spacer</option><option>MTB/trekking</option></select></label>
      <label>Minuty<input type="number" min="1" max="1440" required value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
      <label>Notatka cardio<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Opcjonalnie: tempo, odczucia" /></label>
      <button className="btn" type="submit">Zapisz cardio</button>
    </form>
    {message ? <p role="status">{message}</p> : null}
    <details className="training-note"><summary>Jak zacząć i zwiększać wysiłek</summary>
      <p>{advice[type] || 'Wybierz wygodne tempo i czas dopasowany do dzisiejszych możliwości.'}</p>
      <p>To autorska propozycja wejścia. Gdy sesja jest komfortowa i dobrze się po niej regenerujesz, wydłuż następną o kilka minut. Pozostań przy spokojnym tempie; interwały nie są wymagane.</p>
      <p>Przy marszu, biegu i rowerze tempo rozmowne pomaga ocenić wysiłek. W wodzie oceniaj oddech podczas odpoczynku, nie próbuj mówić w trakcie pływania.</p>
      <p>WHO zaleca dorosłym docelowo 150–300 min umiarkowanej aktywności tygodniowo lub odpowiednik intensywnej. To punkt odniesienia zdrowotnego, nie obowiązek pierwszego tygodnia. Wlicza się też aktywny transport i marsz.</p>
      <SourceLinks ids={['S-T02']} />
    </details>
  </section>
}
