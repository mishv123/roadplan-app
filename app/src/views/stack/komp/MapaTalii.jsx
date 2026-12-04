/** Drzewo containment: rodzic jest większy i zawiera dzieci. */
export default function MapaTalii({ wezel, onOpen }) {
  if (!wezel) return <p className="komp-mapa-empty">Brak mapy dla tej kategorii.</p>
  return (
    <div className="komp-mapa" aria-label="Co zawiera co">
      <p className="komp-h">Co zawiera co</p>
      <p className="komp-sub">Większe zawiera mniejsze. Klik otwiera kartę.</p>
      <ul className="komp-tree">
        <Wezel wezel={wezel} onOpen={onOpen} korzen />
      </ul>
      <p className="komp-mapa-nota">
        Pojęcia mają źródła — otwórz kartę, żeby je zobaczyć. Samo zagnieżdżenie, czyli decyzja
        o tym, co uznać za większe od czego, jest <strong>układem autorskim</strong> i nie udaje
        cytatu.
      </p>
    </div>
  )
}

function Wezel({ wezel, onOpen, korzen }) {
  const dzieci = wezel.children || []
  const otwieralny = Boolean(wezel.card)
  return (
    <li className={korzen ? 'komp-tree-root' : undefined}>
      {otwieralny ? (
        <button type="button" className="komp-tree-node" onClick={() => onOpen(wezel.card)}>
          {wezel.label}
        </button>
      ) : (
        <span className="komp-tree-node komp-tree-node-static">{wezel.label}</span>
      )}
      {dzieci.length ? (
        <ul>
          {dzieci.map((d) => (
            <Wezel key={d.id} wezel={d} onOpen={onOpen} />
          ))}
        </ul>
      ) : null}
    </li>
  )
}
