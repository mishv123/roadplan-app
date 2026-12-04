import Aliasing from './eli5/Aliasing.jsx'
import Crs from './eli5/Crs.jsx'
import Join from './eli5/Join.jsx'
import DefaultArg from './eli5/DefaultArg.jsx'
import Zakres from './eli5/Zakres.jsx'
import KolumnaTyp from './eli5/KolumnaTyp.jsx'
import PetlaWektor from './eli5/PetlaWektor.jsx'

const WIZUALIZACJE = {
  aliasing: Aliasing,
  join: Join,
  crs: Crs,
  'default-arg': DefaultArg,
  zakres: Zakres,
  'kolumna-typ': KolumnaTyp,
  'petla-wektor': PetlaWektor,
}

export default function Eli5({ eli5 }) {
  const Wiz = eli5 && WIZUALIZACJE[eli5.kind]
  if (!Wiz) return null
  return (
    <section className="komp-part komp-wide" aria-label="Zobacz to">
      <h3 className="komp-h">Zobacz to</h3>
      <p className="komp-eli5-title">{eli5.title}</p>
      {eli5.caption ? <p className="komp-sub">{eli5.caption}</p> : null}
      <Wiz />
    </section>
  )
}
