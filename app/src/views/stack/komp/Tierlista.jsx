/** Poziomy „co trzeba wiedzieć przed czym”. Zagnieżdżenie jest układem autorskim.
 * Wariant szkieletu (`szkielet: true`): mapa-zapowiedź bez sekcji. Kafelki nie
 * otwierają artykułów i napis to mówi wprost — zamiast obiecywać treść. */
export default function Tierlista({ tiery, etykiety, onOpen, szkielet }) {
  if (!tiery?.length) return <p className="komp-mapa-empty">Brak mapy dla tej kategorii.</p>
  return (
    <div className="komp-tiery" aria-label="Co trzeba wiedzieć przed czym">
      <p className="komp-h">Co trzeba wiedzieć przed czym</p>
      <p className="komp-sub">
        {szkielet
          ? 'Niższy pas najpierw. Kafelki to zapowiedź — nie otwierają sekcji.'
          : 'Niższy pas najpierw. Kafel otwiera sekcję ściągi.'}
      </p>
      {tiery.map((t) => (
        <section key={t.id} className="komp-tier">
          <h3 className="komp-tier-label">{t.label}</h3>
          <ul className="komp-tier-kafle">
            {t.pozycje.map((id) => (
              <li key={id}>
                <button type="button" className="komp-tier-kafelek" onClick={() => onOpen(id)}>
                  {etykiety?.[id] || id}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="komp-mapa-nota">
        {szkielet ? (
          <>
            Ten rozdział jest szkieletem: Git, wiersz poleceń, Docker i CI nie mają
            jeszcze opisów. Sam podział na poziomy, czyli decyzja o tym, co trzeba
            wiedzieć przed czym, jest <strong>układem autorskim</strong> i nie udaje cytatu.
          </>
        ) : (
          <>
            Pojęcia mają źródła — otwórz sekcję, żeby je zobaczyć. Sam podział na poziomy,
            czyli decyzja o tym, co trzeba wiedzieć przed czym, jest <strong>układem autorskim</strong> i nie udaje
            cytatu.
          </>
        )}
      </p>
    </div>
  )
}
