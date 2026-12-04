import { useEffect, useMemo, useState } from 'react'
import { compendiumOf, wszystkieZrodla } from '../../lib/compendium.js'
import {
  ROZDZIALY_SPECJALNE,
  atomyRozdzialu,
  atomyZ,
  rozdzialyZTrescia,
} from '../../lib/compendium/karty.js'
import { drzewoKategorii } from '../../lib/compendium/contains.js'
import Karta from './komp/Karta.jsx'
import MapaTalii from './komp/MapaTalii.jsx'
import Sciaga from './komp/Sciaga.jsx'
import Tierlista from './komp/Tierlista.jsx'
import Zrodla from './komp/Zrodla.jsx'
import './komp/komp.css'

/** Zajawka nad listą węzłów — jedno zdanie i wejście do talii. */
export function KompendiumWstep({ categoryId, onOpen }) {
  const k = compendiumOf(categoryId)
  if (!k) return null
  return (
    <section className="komp-wstep">
      <p className="komp-lead">{k.lead}</p>
      <button type="button" className="komp-enter" onClick={onOpen}>
        Kompendium
      </button>
    </section>
  )
}

/** Python: strona-artykuł. SQL/GIS: książka kart. */
export default function Kompendium({ categoryId, name, onClose, initialAtomId }) {
  const k = compendiumOf(categoryId)
  const atomy = useMemo(() => atomyZ(k, categoryId), [k, categoryId])
  const rozdzialy = useMemo(() => rozdzialyZTrescia(atomy), [atomy])
  const drzewo = drzewoKategorii(categoryId)

  const [rozdzial, setRozdzial] = useState('mapa')
  const [i, setI] = useState(0)
  const [odwrocona, setOdwrocona] = useState(false)

  const talia = atomyRozdzialu(atomy, rozdzial)
  const karta = talia[i]

  useEffect(() => {
    const initial = atomy.find((atom) => atom.id === initialAtomId)
    setRozdzial(initial?.rozdzial || 'mapa')
    setI(initial ? atomyRozdzialu(atomy, initial.rozdzial).findIndex((atom) => atom.id === initial.id) : 0)
    setOdwrocona(false)
  }, [categoryId, initialAtomId, atomy])

  function zmienRozdzial(id) {
    setRozdzial(id)
    setI(0)
    setOdwrocona(false)
  }

  function idz(delta) {
    if (!talia.length) return
    setOdwrocona(false)
    setI((n) => Math.min(talia.length - 1, Math.max(0, n + delta)))
  }

  function otworzKarte(id) {
    const a = atomy.find((x) => x.id === id)
    if (!a) return
    setRozdzial(a.rozdzial)
    const t = atomyRozdzialu(atomy, a.rozdzial)
    const idx = t.findIndex((x) => x.id === id)
    setI(idx < 0 ? 0 : idx)
    setOdwrocona(false)
  }

  function otworzSekcje(sekcjaId) {
    const a = atomy.find((x) => x.artykul?.id === sekcjaId)
    if (a) otworzKarte(a.id)
  }

  useEffect(() => {
    function onKey(e) {
      if (e.target?.closest?.('input, textarea, select, button, a, summary, [contenteditable="true"]')) return
      if (e.key === 'ArrowRight' || e.key === ']') {
        e.preventDefault()
        idz(1)
      } else if (e.key === 'ArrowLeft' || e.key === '[') {
        e.preventDefault()
        idz(-1)
      } else if (e.key === ' ' && !ROZDZIALY_SPECJALNE.includes(rozdzial)) {
        e.preventDefault()
        setOdwrocona((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rozdzial, talia.length])

  if (!k) return null
  const naMapie = rozdzial === 'mapa'
  const naZrodlach = rozdzial === 'zrodla'
  const specjalny = ROZDZIALY_SPECJALNE.includes(rozdzial)
  const nr = specjalny ? '' : `${i + 1} / ${talia.length}`
  const naKoncu = !specjalny && talia.length > 0 && i === talia.length - 1
  const przewracalna = karta && !karta.eli5 && !karta.fiszka && !karta.proza && !karta.meta && !karta.artykul
  const etykietyTierow = Object.fromEntries(atomy.filter((a) => a.artykul).map((a) => [a.artykul.id, a.haslo]))

  return (
    <article className="komp komp-book">
      <header className="komp-top">
        <div>
          <p className="komp-kicker">Kompendium · {nr}</p>
          <h2 className="komp-title">{name}</h2>
        </div>
        <button type="button" className="komp-back" onClick={onClose}>
          Wróć do listy
        </button>
      </header>

      <nav className="komp-rozdzialy" aria-label="Rozdziały">
        {rozdzialy.map((r) => (
          <button
            key={r.id}
            type="button"
            className={r.id === rozdzial ? 'komp-roz active' : 'komp-roz'}
            onClick={() => zmienRozdzial(r.id)}
          >
            {r.label}
          </button>
        ))}
      </nav>

      <div className="komp-stage">
        {naMapie && k.tiery ? (
          <Tierlista tiery={k.tiery} etykiety={etykietyTierow} onOpen={otworzSekcje} szkielet={k.szkielet === true} />
        ) : null}
        {naMapie && !k.tiery ? <MapaTalii wezel={drzewo} onOpen={otworzKarte} /> : null}
        {naZrodlach ? <Zrodla ids={wszystkieZrodla(k)} nazwa={name} /> : null}
        {karta?.artykul ? <Sciaga key={karta.id} sekcja={karta.artykul} /> : null}
        {!specjalny && !karta?.artykul ? (
          <Karta key={karta?.id} atom={karta} odwrocona={odwrocona} onFlip={() => setOdwrocona((v) => !v)} />
        ) : null}
      </div>

      {!specjalny && talia.length ? (
        <footer className="komp-pager">
          <button type="button" className="komp-q-btn" onClick={() => idz(-1)} disabled={i === 0}>
            Poprzednia
          </button>
          {przewracalna ? (
            <button type="button" className="komp-q-btn" onClick={() => setOdwrocona((v) => !v)}>
              {odwrocona ? 'Hasło' : 'Przewróć'}
            </button>
          ) : null}
          <button type="button" className="komp-q-btn" onClick={() => idz(1)} disabled={naKoncu}>
            Następna
          </button>
          {naKoncu ? (
            <span className="komp-koniec">Koniec rozdziału. Nic się tu nie doładuje samo.</span>
          ) : null}
        </footer>
      ) : null}
    </article>
  )
}
