import { tezyDla, zrodlaDla } from '../../../lib/compendium.js'

/**
 * Dyskretny znacznik przy bloku: ile twierdzeń go niesie i na czym stoją.
 * Treść podpowiedzi to tezy z korpusu — dzięki temu widać, co dokładnie jest cytowane,
 * a co jest autorskim obrazem do zapamiętania.
 */
export function Slad({ zrodla }) {
  if (!zrodla?.length) return null
  const tezy = tezyDla(zrodla)
  if (!tezy.length) return null
  const podpowiedz = tezy.map((t) => `${t.teza} [klasa ${t.klasa}]`).join('\n')
  return (
    <span className="komp-slad" title={podpowiedz}>
      {zrodla.join(' · ')}
    </span>
  )
}

/** Pełna lista źródeł kompendium — sekcja zamykająca. */
export default function Zrodla({ ids, nazwa }) {
  const lista = zrodlaDla(ids)
  if (!lista.length) return null
  const klasy = lista.reduce((acc, z) => {
    const k = z.klasa || '—'
    acc[k] = (acc[k] || 0) + 1
    return acc
  }, {})
  const opisKlas = Object.entries(klasy)
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${n}× ${k}`)
    .join(' · ')

  return (
    <section className="komp-part komp-wide" aria-label="Skąd to wiadomo">
      <h3 className="komp-h">Skąd to wiadomo</h3>
      <p className="komp-sub">
        Każde zdanie powyżej, które twierdzi coś o świecie, ma odnośnik do źródła otwartego przy
        pisaniu tej strony. Metafory i pointy są autorskie i nie udają cytatów. Klas dowodu:{' '}
        {opisKlas} — gdzie <strong>S</strong> to norma, <strong>A</strong> dokumentacja producenta,{' '}
        <strong>B</strong> materiał uczelniany.
      </p>
      <ol className="komp-zrodla">
        {lista.map((z) => (
          <li key={z.id}>
            <span className="komp-zrodlo-id">{z.id}</span>
            <a className="komp-zrodlo-link" href={z.url} target="_blank" rel="noreferrer">
              {z.tytul}
            </a>
            <span className="komp-zrodlo-meta">
              {z.typ} · klasa {z.klasa}
            </span>
          </li>
        ))}
      </ol>
      <p className="komp-zrodla-stopka">
        Materiały źródłowe.
        {nazwa ? ` Kategoria: ${nazwa}.` : ''}
      </p>
    </section>
  )
}
