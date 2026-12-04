// Historia postawy: 30 dni, jedna komórka = jeden dzień, intensywność = liczba
// odhaczonych slotów. Bez liczby „X z rzędu"i bez zerowania — przerwa jest
// widoczna jako pusta komórka, nie jako utrata wyniku.
export default function PostureHistory({ history }) {
  const cells = history || []
  const done = cells.filter((c) => c.done > 0).length

  return (
    <div
      className="ph"
      role="img"
      aria-label={`Postawa: ${done} dni z ćwiczeniami w ostatnich ${cells.length} dniach`}
    >
      <div className="ph-grid">
        {cells.map((c) => (
          <span key={c.d} className={`ph-cell ph-l${c.done}`} title={`${c.d} · ${c.done}/3`} />
        ))}
      </div>
      <div className="ph-caption t-label">
        {done} z {cells.length} dni
      </div>
    </div>
  )
}
