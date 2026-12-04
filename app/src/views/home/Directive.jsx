import { NavLink } from 'react-router-dom'
import Button from '../../components/Button.jsx'

function minutesUntil(from, now = new Date()) {
  const [h, m] = from.split(':').map(Number)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  return Math.max(0, h * 60 + m - nowMin)
}

function formatLead(mins) {
  if (mins < 60) return `ZA ${mins} MIN`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m === 0 ? `ZA ${h}H` : `ZA ${h}H ${m}MIN`
}

export default function Directive({ directive }) {
  const d = directive || { kind: 'clear' }
  let body
  let clear = false

  if (d.kind === 'block') {
    body = (
      <>
        {formatLead(minutesUntil(d.from))} · {d.label}
        <span className="dir-sub t-data"> {d.from}</span>
      </>
    )
  } else if (d.kind === 'review') {
    body = (
      <>
        POWTÓRKA ({d.count}) · {d.label}
      </>
    )
  } else if (d.kind === 'session') {
    const s = d.session || {}
    body = (
      <>
        {s.skillName}
        <span className="dir-task">{s.task}</span>
      </>
    )
  } else {
    clear = true
    body = <>WSZYSTKO CZYSTE — brak zaległości</>
  }

  const linkable = d.kind === 'block' || d.kind === 'session'

  return (
    <section className="dir" aria-label="Dyrektywa">
      <div className="dir-kicker t-label">// DYREKTYWA</div>
      <div className="dir-row">
        <h2 className={`dir-body t-macro${clear ? ' dir-clear' : ''}`}>{body}</h2>
        <div className="dir-action">
          {linkable ? (
            <NavLink to={d.kind === 'block' ? '/' : '/stack'} className="btn btn-accent t-label dir-btn">
              WYKONAJ →
            </NavLink>
          ) : d.kind === 'review' ? (
            <Button variant="accent" disabled title="Wkrótce — Faza 4" onClick={() => {}}>
              WYKONAJ →
            </Button>
          ) : (
            <Button variant="accent" disabled={clear} onClick={() => {}}>
              {clear ? 'GOTOWE' : 'WYKONAJ →'}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
