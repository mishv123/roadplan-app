import { useState } from 'react'
import { do2180, odlegloscMetry, odlegloscStopnie, siatka } from '../../../../lib/proj.js'

const ZAKRES = { lonOd: 14, lonDo: 24, latOd: 49, latDo: 55 }
const W = 300
const H = 210

// Trzy odcinki, każdy o różnicy współrzędnych równej dokładnie 4 stopnie.
const ODCINKI = [
  { id: 'a', opis: '4° długości na 50°N', p1: { lat: 50, lon: 17 }, p2: { lat: 50, lon: 21 } },
  { id: 'b', opis: '4° długości na 54°N', p1: { lat: 54, lon: 17 }, p2: { lat: 54, lon: 21 } },
  { id: 'c', opis: '4° szerokości na 19°E', p1: { lat: 50, lon: 19 }, p2: { lat: 54, lon: 19 } },
]

const UKLADY = [
  { id: 'geo', kod: 'EPSG:4326', nazwa: 'WGS 84', jednostka: 'stopień', zasieg: 'World' },
  { id: 'metr', kod: 'EPSG:2180', nazwa: 'ETRF2000-PL / CS92', jednostka: 'metr', zasieg: 'Poland — onshore and offshore' },
]

/** Rzut punktu geograficznego na płótno, w wybranym układzie. */
function naPlotno(p, uklad, granice) {
  const { minX, maxX, minY, maxY } = granice
  const raw = uklad === 'metr' ? do2180(p.lat, p.lon) : { x: p.lon, y: p.lat }
  const px = ((raw.x - minX) / (maxX - minX)) * (W - 24) + 12
  const py = H - 12 - ((raw.y - minY) / (maxY - minY)) * (H - 24)
  return [px, py]
}

function graniceUkladu(uklad, linie) {
  const punkty = linie.flat().map((p) => (uklad === 'metr' ? do2180(p.lat, p.lon) : { x: p.lon, y: p.lat }))
  const xs = punkty.map((p) => p.x)
  const ys = punkty.map((p) => p.y)
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) }
}

const sciezka = (linia, uklad, granice) =>
  linia.map((p, i) => `${i ? 'L' : 'M'} ${naPlotno(p, uklad, granice).map((n) => n.toFixed(1)).join(' ')}`).join(' ')

export default function Crs() {
  const [uklad, setUklad] = useState('geo')
  const [wybrany, setWybrany] = useState('a')
  const { poludniki, rownolezniki } = siatka(ZAKRES)
  const granice = graniceUkladu(uklad, [...poludniki, ...rownolezniki])
  const info = UKLADY.find((u) => u.id === uklad)
  const odc = ODCINKI.find((o) => o.id === wybrany)

  return (
    <div className="crs">
      <div className="crs-przelacznik" role="group" aria-label="Układ współrzędnych">
        {UKLADY.map((u) => (
          <button
            key={u.id}
            type="button"
            className={`join-btn${u.id === uklad ? ' active' : ''}`}
            aria-pressed={u.id === uklad}
            onClick={() => setUklad(u.id)}
          >
            {u.kod}
          </button>
        ))}
      </div>

      <div className="crs-plansza">
        <svg viewBox={`0 0 ${W} ${H}`} className="crs-svg" role="img" aria-label={
          uklad === 'geo'
            ? 'Siatka geograficzna w układzie WGS 84: południki i równoleżniki są prostymi'
            : 'Ta sama siatka w polskim układzie metrycznym: południki zbiegają się ku górze'
        }>
          {rownolezniki.map((l, i) => (
            <path key={`r${i}`} d={sciezka(l, uklad, granice)} className="crs-linia" fill="none" />
          ))}
          {poludniki.map((l, i) => (
            <path key={`p${i}`} d={sciezka(l, uklad, granice)} className="crs-linia" fill="none" />
          ))}
          {ODCINKI.map((o) => {
            const [x1, y1] = naPlotno(o.p1, uklad, granice)
            const [x2, y2] = naPlotno(o.p2, uklad, granice)
            const on = o.id === wybrany
            return (
              <g key={o.id} className={on ? 'crs-odc active' : 'crs-odc'}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} />
                <circle cx={x1} cy={y1} r={on ? 3 : 2} />
                <circle cx={x2} cy={y2} r={on ? 3 : 2} />
              </g>
            )
          })}
        </svg>

        <dl className="crs-meta">
          <div>
            <dt>nazwa</dt>
            <dd>{info.nazwa}</dd>
          </div>
          <div>
            <dt>jednostka</dt>
            <dd className="crs-jedn">{info.jednostka}</dd>
          </div>
          <div>
            <dt>zasięg</dt>
            <dd>{info.zasieg}</dd>
          </div>
        </dl>
      </div>

      <div className="crs-odcinki" role="group" aria-label="Mierzony odcinek">
        {ODCINKI.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`join-btn${o.id === wybrany ? ' active' : ''}`}
            aria-pressed={o.id === wybrany}
            onClick={() => setWybrany(o.id)}
          >
            {o.opis}
          </button>
        ))}
      </div>

      <table className="komp-table crs-pomiar">
        <thead>
          <tr>
            <th scope="col">odcinek</th>
            <th scope="col">różnica współrzędnych</th>
            <th scope="col">odległość</th>
          </tr>
        </thead>
        <tbody>
          {ODCINKI.map((o) => (
            <tr key={o.id} className={o.id === wybrany ? 'is-active' : undefined}>
              <th scope="row">{o.opis}</th>
              <td className="crs-stopnie">{odlegloscStopnie(o.p1, o.p2).toFixed(4)}</td>
              <td className="crs-metry">{(odlegloscMetry(o.p1, o.p2) / 1000).toFixed(1)} km</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="crs-werdykt">
        Trzy razy ta sama liczba w środkowej kolumnie i trzy różne odległości. Różnica współrzędnych
        geograficznych nie jest odległością — stopień długości kurczy się ku biegunom, a stopień
        szerokości ma zupełnie inną miarę niż stopień długości. Dlatego przed policzeniem pola,
        długości czy bufora przechodzi się na układ metryczny.
      </p>
      <p className="crs-uwaga">
        Zasięg <strong>{UKLADY[1].kod}</strong> kończy się na granicy Polski. Poza obszarem, dla
        którego odwzorowanie zdefiniowano, te liczby przestają cokolwiek znaczyć —
        {' '}{odc.opis.toLowerCase()} mieści się w zakresie, Lizbona już nie.
      </p>
    </div>
  )
}
