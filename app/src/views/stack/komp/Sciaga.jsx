import { Slad } from './Zrodla.jsx'

/** Jedna sekcja ściągi: proza | kod. Poniżej 1200px CSS składa kolumny. */
export default function Sciaga({ sekcja }) {
  if (!sekcja) return null
  const p = sekcja.przyklad || {}
  return (
    <article className="komp-artykul">
      <div className="komp-artykul-proza">
        <p className="komp-karta-haslo">{sekcja.haslo}</p>
        <p className="komp-artykul-lead">{sekcja.jednymZdaniem}</p>
        <p className="komp-karta-mech">{sekcja.rozwiniecie}</p>
        {sekcja.dlaczegoTak ? <p className="komp-artykul-dlaczego">{sekcja.dlaczegoTak}</p> : null}
        {sekcja.pulapka ? (
          <p className="komp-karta-dont">
            <span className="komp-karta-k">Pułapka</span> {sekcja.pulapka}
          </p>
        ) : null}
        <p className="komp-artykul-pytanie">{sekcja.pytanie}</p>
        <Slad zrodla={sekcja.zrodla} />
      </div>
      <div className="komp-artykul-kod">
        {sekcja.skladnia ? <pre className="komp-karta-code">{sekcja.skladnia}</pre> : null}
        {p.kod ? <pre className="komp-karta-code komp-artykul-przyklad">{p.kod}</pre> : null}
        {p.wynik ? <pre className="komp-artykul-wynik">{p.wynik}</pre> : null}
        {p.coSieDzieje ? <p className="komp-artykul-bieg">{p.coSieDzieje}</p> : null}
      </div>
    </article>
  )
}
