import { useState } from 'react'

// Dane dobrane tak, żeby pokazać trzy rzeczy naraz:
// klucz B ma DWA dopasowania po prawej (złączenie rozmnaża, nie paruje),
// klucz C nie ma pary po lewej, klucz D nie ma pary po prawej.
const LEWA = [
  { k: 'A', v: 'Miasto A' },
  { k: 'B', v: 'Gdynia' },
  { k: 'C', v: 'Zakopane' },
]
const PRAWA = [
  { k: 'A', v: 'dolnośląskie' },
  { k: 'B', v: 'pomorskie' },
  { k: 'B', v: 'kaszubskie' },
  { k: 'D', v: 'lubuskie' },
]

const TYPY = [
  { id: 'inner', label: 'INNER' },
  { id: 'left', label: 'LEFT' },
  { id: 'right', label: 'RIGHT' },
  { id: 'full', label: 'FULL' },
]

/**
 * Dokumentacja definiuje wszystkie cztery złączenia przyrostowo:
 * najpierw złączenie wewnętrzne, potem reguła dosypywania braków.
 * Ta funkcja jest zbudowana tak samo — jeden algorytm i trzy warianty.
 */
export function zlacz(typ, lewa = LEWA, prawa = PRAWA) {
  const wiersze = []
  for (const l of lewa) {
    const pasujace = prawa.filter((p) => p.k === l.k)
    for (const p of pasujace) wiersze.push({ k: l.k, lewa: l.v, prawa: p.v, skad: 'para' })
    if (!pasujace.length && (typ === 'left' || typ === 'full')) {
      wiersze.push({ k: l.k, lewa: l.v, prawa: null, skad: 'tylko-lewa' })
    }
  }
  if (typ === 'right' || typ === 'full') {
    for (const p of prawa) {
      if (!lewa.some((l) => l.k === p.k)) {
        wiersze.push({ k: p.k, lewa: null, prawa: p.v, skad: 'tylko-prawa' })
      }
    }
  }
  return wiersze
}

const OPIS = {
  inner: 'Wiersz bez pary nie pojawia się wcale. Wynik może mieć zero wierszy.',
  left: 'Każdy wiersz z lewej tabeli jest w wyniku co najmniej raz. Braki dosypywane w kolumnach prawej.',
  right: 'Odwrotność LEFT — dokumentacja nazywa to wprost odwróceniem. Każdy wiersz z prawej jest w wyniku.',
  full: 'Oba dosypania naraz: najpierw braki z lewej, potem z prawej. Każdy wiersz obu tabel pojawia się co najmniej raz.',
}

function Tabela({ tytul, dane, klucz }) {
  return (
    <div className="join-tab">
      <p className="join-tab-nazwa">{tytul}</p>
      <table className="komp-table join-mini">
        <thead>
          <tr>
            <th scope="col">{klucz}</th>
            <th scope="col">nazwa</th>
          </tr>
        </thead>
        <tbody>
          {dane.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r.k}</th>
              <td>{r.v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Join() {
  const [typ, setTyp] = useState('inner')
  const wynik = zlacz(typ)

  return (
    <div className="join">
      <div className="join-zrodla">
        <Tabela tytul="miasta" dane={LEWA} klucz="woj_id" />
        <Tabela tytul="wojewodztwa" dane={PRAWA} klucz="id" />
      </div>

      <div className="join-przelacznik" role="group" aria-label="Typ złączenia">
        {TYPY.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`join-btn${t.id === typ ? ' active' : ''}`}
            aria-pressed={t.id === typ}
            onClick={() => setTyp(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="join-kod">
        SELECT * FROM miasta {typ === 'inner' ? 'INNER' : typ.toUpperCase()} JOIN wojewodztwa ON
        miasta.woj_id = wojewodztwa.id
      </p>

      <div className="komp-scroll">
        <table className="komp-table join-wynik">
          <thead>
            <tr>
              <th scope="col">klucz</th>
              <th scope="col">miasta.nazwa</th>
              <th scope="col">wojewodztwa.nazwa</th>
            </tr>
          </thead>
          <tbody>
            {wynik.map((r, i) => (
              <tr key={i} data-skad={r.skad}>
                <th scope="row">{r.k}</th>
                <td className={r.lewa === null ? 'join-null' : undefined}>
                  {r.lewa === null ? 'NULL' : r.lewa}
                </td>
                <td className={r.prawa === null ? 'join-null' : undefined}>
                  {r.prawa === null ? 'NULL' : r.prawa}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="join-opis">{OPIS[typ]}</p>
      <p className="join-uwaga">
        Klucz <strong>B</strong> pasuje do dwóch wierszy po prawej, więc daje dwa wiersze wyniku w
        każdym wariancie. Złączenie <em>rozmnaża</em>, a nie paruje — to jest w definicji: dla każdego
        wiersza lewej tabeli powstaje wiersz dla <em>każdego</em> pasującego wiersza prawej.
      </p>
    </div>
  )
}
