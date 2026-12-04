import { useState } from 'react'

/** Przypisanie w funkcji czyni nazwę lokalną; global to wyjątek. */
export default function Zakres() {
  const [glob, setGlob] = useState(false)
  const [x, setX] = useState(1)
  const [wynik, setWynik] = useState('jeszcze nie wołano')

  const uruchom = () => {
    if (!glob) {
      setWynik('UnboundLocalError: x lokalne, jeszcze bez wartości')
      return
    }
    setWynik(`print(x) → ${x}, potem x = 2`)
    setX(2)
  }

  const odNowa = () => {
    setX(1)
    setWynik('jeszcze nie wołano')
  }

  return (
    <div className="ali">
      <p className="ali-verdict">
        {glob
          ? 'global x: przypisanie rusza imię pliku. Po wywołaniu x na zewnątrz też się zmienia.'
          : 'Bez global: samo x = 2 niżej czyni x lokalnym. print(x) wyżej pada.'}
      </p>
      <p className="ali-note-block">x (plik) = {x}</p>
      <p className="ali-note-block">{wynik}</p>
      <div className="ali-actions">
        <button type="button" className="komp-q-btn" onClick={uruchom}>
          uruchom f()
        </button>
        <button type="button" className="komp-q-btn" onClick={() => setGlob((v) => !v)}>
          {glob ? 'Wyłącz global' : 'Włącz global'}
        </button>
        <button type="button" className="komp-q-btn" onClick={odNowa}>
          Od nowa
        </button>
      </div>
    </div>
  )
}
