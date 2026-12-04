import './components.css'

export default function Panel({ label, children }) {
  return (
    <section className="panel">
      {label ? <div className="panel-label t-label">{label}</div> : null}
      <div className="panel-body">{children}</div>
    </section>
  )
}
