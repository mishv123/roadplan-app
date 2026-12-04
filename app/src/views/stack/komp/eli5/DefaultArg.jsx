import { useState } from 'react'

/** Mutowalny argument domyślny: lista w nawiasie powstaje raz. */
export default function DefaultArg() {
  const [none, setNone] = useState(false)
  const [wspolna, setWspolna] = useState([])
  const [ostatni, setOstatni] = useState([])
  const [n, setN] = useState(0)

  const wywolaj = () => {
    const k = n + 1
    setN(k)
    if (none) {
      setOstatni([k])
    } else {
      const next = [...wspolna, k]
      setWspolna(next)
      setOstatni(next)
    }
  }

  const odNowa = () => {
    setWspolna([])
    setOstatni([])
    setN(0)
  }

  return (
    <div className="ali">
      <p className="ali-verdict">
        {none
          ? 'Każde wywołanie dostaje nową listę. Poprzednie dopiski znikają.'
          : 'Lista z nawiasu definicji jest jedna. Kolejne wywołania dopisują do niej.'}
      </p>
      <p className="ali-note-block">acc = [{ostatni.join(', ')}]</p>
      <div className="ali-actions">
        <button type="button" className="komp-q-btn" onClick={wywolaj}>
          wywołaj f(n)
        </button>
        <button type="button" className="komp-q-btn" onClick={() => setNone((v) => !v)}>
          {none ? 'Wróć do acc=[]' : 'Przełącz na None'}
        </button>
        <button type="button" className="komp-q-btn" onClick={odNowa}>
          Od nowa
        </button>
      </div>
    </div>
  )
}
