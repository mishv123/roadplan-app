// Rail sekcji Ciała — wzorzec .crail (konsola, brackety [ ... ] na aktywnej, lewy pasek --accent);
// żywy przykład tego samego wzorca: views/roadmapa/PhaseNav.jsx.
export default function SectionRail({ sections, activeId, onSelect }) {
  return (
    <nav className="srail" aria-label="Sekcje">
      <ul className="srail-list">
        {sections.map((sec) => {
          const active = sec.id === activeId
          return (
            <li key={sec.id}>
              <button
                type="button"
                className={`srail-item${active ? ' active' : ''}`}
                aria-pressed={active}
                onClick={() => onSelect(sec.id)}
              >
                <span className="srail-name t-label">{sec.label}</span>
                {sec.meta ? <span className="srail-meta t-data">{sec.meta}</span> : null}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
