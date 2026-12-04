import './components.css'

export default function PageHeader({ kicker, title }) {
  return (
    <header className="page-header">
      <div className="page-header-kicker t-label">{kicker}</div>
      <h1 className="page-header-title t-macro">{title}</h1>
    </header>
  )
}
