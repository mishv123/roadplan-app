import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppShell from './layout/AppShell.jsx'
import Dzien from './views/Dzien.jsx'
import Stack from './views/Stack.jsx'
import Balans from './views/Balans.jsx'
import Cialo from './views/Cialo.jsx'
import Tydzien from './views/Tydzien.jsx'
import TydzienHub from './views/TydzienHub.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Dzien />} />
          <Route path="stack" element={<Stack />} />
          <Route path="balans" element={<Balans />} />
          <Route path="cialo" element={<Cialo />} />
          <Route path="tydzien" element={<Tydzien />} />
          <Route path="tydzien-hub" element={<TydzienHub />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
