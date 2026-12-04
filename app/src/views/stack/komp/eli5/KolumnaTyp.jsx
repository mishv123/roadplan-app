import { useState } from 'react'

const LICZBY = [1, 2, 3]

/** Jedna komórka z tekstem zmienia rodzaj kolumny — suma staje się sklejaniem. */
export default function KolumnaTyp() {
  const [komorki, setKomorki] = useState(LICZBY)
  const tekst = komorki.some((v) => typeof v === 'string')
  const suma = tekst ? komorki.join('') : komorki.reduce((a, b) => a + b, 0)
  const dtype = tekst ? 'object' : 'int64'

  return (
    <div className="ali">
      <p className="ali-verdict">
        {tekst
          ? 'Kolumna jest tekstem. sum() skleja, nie dodaje. Nie było komunikatu o błędzie.'
          : 'Kolumna jest liczbą. sum() dodaje.'}
      </p>
      <p className="ali-note-block">komórki: [{komorki.map((v) => JSON.stringify(v)).join(', ')}]</p>
      <p className="ali-note-block">dtype = {dtype}</p>
      <p className="ali-note-block">sum = {String(suma)}</p>
      <div className="ali-actions">
        <button
          type="button"
          className="komp-q-btn"
          onClick={() => setKomorki([...LICZBY, 'brak'])}
          disabled={tekst}
        >
          wstaw „brak”
        </button>
        <button type="button" className="komp-q-btn" onClick={() => setKomorki(LICZBY)}>
          Od nowa
        </button>
      </div>
    </div>
  )
}
