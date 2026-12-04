export default function Outline({ label, items, activeId, onSelect }) {
  return (
    <nav className="stack-outline" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          className={`stack-outline-item${it.id === activeId ? ' active' : ''}${it.mark ? ' mark' : ''}${it.dim ? ' dim' : ''}`}
          aria-pressed={it.id === activeId}
          onClick={() => onSelect(it.id)}
        >
          <span>{it.name}</span>
          {it.mark ? <span className="stack-outline-now">teraz</span> : null}
        </button>
      ))}
    </nav>
  )
}
