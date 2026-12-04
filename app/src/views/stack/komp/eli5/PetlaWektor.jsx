import { useState } from 'react'

const N = 5

/** Ta sama praca: pętla w interpreterze albo w skompilowanym C. */
export default function PetlaWektor() {
  const [wektor, setWektor] = useState(false)
  const kroki = wektor ? 1 : N

  return (
    <div className="ali">
      <p className="ali-verdict">
        {wektor
          ? 'Jedna operacja na całej tablicy. Pętla dzieje się w C, nie w twoim pliku.'
          : 'Pięć obrotów pętli w interpreterze. Każda komórka pytana osobno.'}
      </p>
      <p className="ali-note-block">kroki interpretera: {kroki}</p>
      <p className="ali-note-block">{wektor ? 'a * 2' : 'for x in a: x * 2'}</p>
      <div className="ali-actions">
        <button type="button" className="komp-q-btn" onClick={() => setWektor((v) => !v)}>
          {wektor ? 'Pokaż pętlę' : 'Pokaż wektor'}
        </button>
      </div>
    </div>
  )
}
