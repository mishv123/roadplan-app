import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import './AppShell.css'

export default function AppShell() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-col">
        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
