import { useState } from 'react'
import Eli5 from './Eli5.jsx'
import { Slad } from './Zrodla.jsx'

/**
 * Jedna karta, dwie twarze. Przód = hasło. Tył = składnia / mechanizm / zrób-nie.
 * Fiszka: pytanie ukrywa odpowiedź, bez punktacji.
 */
export default function Karta({ atom, odwrocona, onFlip }) {
  if (!atom) return null
  if (atom.eli5) {
    return (
      <article className="komp-karta komp-karta-eli5">
        <Eli5 eli5={atom.eli5} />
        <Slad zrodla={atom.zrodla} />
      </article>
    )
  }
  if (atom.fiszka) {
    return <Fiszka atom={atom} odwrocona={odwrocona} onFlip={onFlip} />
  }
  // Proza i meta stoją odkryte — pointy nie chowa się za gestem.
  if (atom.proza) {
    return (
      <article className="komp-karta komp-karta-proza">
        <p className="komp-karta-haslo">{atom.haslo}</p>
        <p className="komp-karta-tekst">{atom.proza}</p>
        <Slad zrodla={atom.zrodla} />
      </article>
    )
  }
  if (atom.meta) {
    return <Meta atom={atom} />
  }
  return (
    <article className="komp-karta">
      <p className="komp-karta-haslo">{atom.haslo}</p>
      {!odwrocona ? (
        <>
          {atom.hook ? <p className="komp-karta-hook">{atom.hook}</p> : null}
          <p className="komp-karta-hint">Przewróć — składnia, mechanizm, źródło</p>
        </>
      ) : (
        <>
          {atom.skladnia ? <pre className="komp-karta-code">{atom.skladnia}</pre> : null}
          {atom.mechanizm ? <p className="komp-karta-mech">{atom.mechanizm}</p> : null}
          {atom.zrob ? (
            <p className="komp-karta-do">
              <span className="komp-karta-k">Zrób</span> {atom.zrob}
            </p>
          ) : null}
          {atom.nieRob ? (
            <p className="komp-karta-dont">
              <span className="komp-karta-k">Nie rób</span> {atom.nieRob}
            </p>
          ) : null}
          <Slad zrodla={atom.zrodla} />
        </>
      )}
    </article>
  )
}

/** Karta o samym czytniku: cztery decyzje formatu, każda ze swoim źródłem. */
function Meta({ atom }) {
  const m = atom.meta
  return (
    <article className="komp-karta komp-karta-meta">
      <p className="komp-karta-haslo">{m.haslo}</p>
      <p className="komp-karta-tekst">{m.wstep}</p>
      <dl className="komp-meta-lista">
        {m.decyzje.map((d) => (
          <div key={d.co}>
            <dt>{d.co}</dt>
            <dd>
              {d.dlaczego} <Slad zrodla={d.zrodla} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="komp-karta-domkniecie">{m.domkniecie}</p>
    </article>
  )
}

function Fiszka({ atom, odwrocona, onFlip }) {
  const [hint, setHint] = useState(false)
  const f = atom.fiszka
  return (
    <article className="komp-karta komp-karta-fiszka">
      <p className="komp-karta-haslo">{f.q}</p>
      {!odwrocona ? (
        <>
          {hint && f.hint ? <p className="komp-karta-hook">{f.hint}</p> : null}
          <div className="komp-karta-akcje">
            {!hint && f.hint ? (
              <button type="button" className="komp-q-btn" onClick={() => setHint(true)}>
                Podpowiedz
              </button>
            ) : null}
            <button type="button" className="komp-q-btn" onClick={onFlip}>
              Pokaż odpowiedź
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="komp-karta-mech">{f.a}</p>
          <Slad zrodla={atom.zrodla} />
          <button type="button" className="komp-q-btn" onClick={onFlip}>
            Ukryj
          </button>
        </>
      )}
    </article>
  )
}
