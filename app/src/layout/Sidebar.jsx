import { useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { exportBackup, importBackup } from '../lib/backup.js'
import { resetDemoState } from '../lib/resetDemo.js'
import './Sidebar.css'

const LINKS = [
  { to: '/', label: 'Dziś', end: true },
  { to: '/stack', label: 'Stack' },
  { to: '/balans', label: 'Balans' },
  { to: '/cialo', label: 'Ciało' },
  { to: '/tydzien-hub', label: 'Tydzień' },
]

function downloadBackup() {
  const kopia = exportBackup()
  const blob = new Blob([JSON.stringify(kopia, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `roadplan-${(kopia.exportedAt || '').slice(0, 10) || 'kopia'}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function Sidebar() {
  const fileRef = useRef(null)
  const [importError, setImportError] = useState('')

  async function onPickFile(e) {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = () => reject(reader.error || new Error('Nie można odczytać pliku'))
        reader.readAsText(file)
      })
      const data = JSON.parse(text)
      importBackup(data)
      window.location.reload()
    } catch (err) {
      setImportError(err && err.message ? err.message : 'Import nieudany')
    }
  }

  function onResetDemo() {
    const potwierdzenie = window.confirm(
      'Przywrócić demo do danych startowych? Znikną zapisane plany tej aplikacji: wpisy, odhaczone zadania i ustawienia, także zaimportowana kopia. Coś, czego nie wyeksportujesz, przepadnie.',
    )
    if (!potwierdzenie) return
    resetDemoState()
    window.location.reload()
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">Roadplan</div>
      <nav aria-label="Nawigacja główna" className="sidebar-nav">
        <ul>
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className="sidebar-link">
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="sidebar-backup">
        <button type="button" className="sidebar-backup-btn" onClick={downloadBackup}>
          Eksport
        </button>
        <button
          type="button"
          className="sidebar-backup-btn"
          onClick={() => fileRef.current && fileRef.current.click()}
        >
          Import
        </button>
        <button type="button" className="sidebar-backup-btn" onClick={onResetDemo}>
          Przywróć demo
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={onPickFile}
          aria-label="Plik kopii zapasowej"
        />
      </div>
      {importError ? <div className="sidebar-backup-error">{importError}</div> : null}
    </aside>
  )
}
