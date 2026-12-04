import { useState } from 'react'

const START = [1, 2]

/** Komórki listy jako jeden prostokąt z podziałką — rysunek, nie wykres. */
function Lista({ x, y, values, w = 44, h = 34 }) {
  return (
    <g>
      {values.map((v, i) => (
        <g key={i}>
          <rect
            x={x + i * w}
            y={y}
            width={w}
            height={h}
            className="ali-cell"
            rx="1"
          />
          <text x={x + i * w + w / 2} y={y + h / 2 + 5} className="ali-val">
            {v}
          </text>
        </g>
      ))}
    </g>
  )
}

function Strzalka({ x1, y1, x2, y2 }) {
  const midX = x1 + (x2 - x1) * 0.55
  return (
    <path
      d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2 - 7} ${y2}`}
      className="ali-arrow"
      markerEnd="url(#ali-tip)"
      fill="none"
    />
  )
}

export default function Aliasing() {
  const [a, setA] = useState(START)
  const [b, setB] = useState(null) // null = b wskazuje na tę samą listę co a
  const [log, setLog] = useState(['a = [1, 2]', 'b = a'])
  const alias = b === null

  // Dopóki b jest aliasem, dopisanie „przez b" trafia w tę samą listę — o to chodzi.
  const dopisz = (przez) => {
    const doA = przez === 'a' || alias
    const cel = doA ? a : b
    const wartosc = cel.length + 1
    if (doA) setA([...a, wartosc])
    else setB([...b, wartosc])
    setLog([...log, `${przez}.append(${wartosc})`])
  }

  const skopiuj = () => {
    setB([...a])
    setLog([...log, 'b = list(a)'])
  }

  const odNowa = () => {
    setA(START)
    setB(null)
    setLog(['a = [1, 2]', 'b = a'])
  }

  const yA = alias ? 78 : 40
  const yB = alias ? 78 : 116

  return (
    <div className="ali">
      <svg viewBox="0 0 460 160" className="ali-svg" role="img" aria-label={
        alias
          ? `Nazwy a i b wskazują tę samą listę: ${a.join(', ')}`
          : `a wskazuje listę ${a.join(', ')}, b osobną listę ${b.join(', ')}`
      }>
        <defs>
          <marker id="ali-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" className="ali-arrow-tip" />
          </marker>
        </defs>

        <text x="18" y={alias ? 66 : 46} className="ali-name">
          a
        </text>
        <text x="18" y={alias ? 96 : 122} className="ali-name">
          b
        </text>

        <Strzalka x1={34} y1={alias ? 61 : 41} x2={128} y2={yA} />
        <Strzalka x1={34} y1={alias ? 91 : 117} x2={128} y2={yB} />

        <Lista x={128} y={yA - 17} values={a} />
        {alias ? null : <Lista x={128} y={yB - 17} values={b} />}

        {alias ? (
          <text x={128} y={yA + 36} className="ali-note">
            jedna lista, dwa imiona
          </text>
        ) : (
          <>
            <text x={128} y={yA - 24} className="ali-note">
              lista a
            </text>
            <text x={128} y={yB + 36} className="ali-note">
              osobna kopia
            </text>
          </>
        )}
      </svg>

      <div className="ali-actions">
        <button type="button" className="komp-q-btn" onClick={() => dopisz('a')}>
          a.append(…)
        </button>
        <button type="button" className="komp-q-btn" onClick={() => dopisz('b')}>
          b.append(…)
        </button>
        <button type="button" className="komp-q-btn" onClick={skopiuj} disabled={!alias}>
          b = list(a)
        </button>
        <button type="button" className="komp-q-btn" onClick={odNowa}>
          Od nowa
        </button>
      </div>

      <pre className="ali-log" aria-label="Co dotąd wykonano">
        {log.join('\n')}
      </pre>

      <p className="ali-verdict">
        {alias
          ? 'b nie jest kopią. Dopisanie przez którąkolwiek nazwę widać pod obiema.'
          : 'Dopiero list(a) stworzyło drugą listę. Od teraz nazwy żyją osobno.'}
      </p>
    </div>
  )
}
