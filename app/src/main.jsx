import './styles/tokens.css'
import './styles/base.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

// Prośba o trwały storage: wyłącza origin z LRU-eviction, która kasuje
// localStorage CAŁEGO originu naraz — nie ma scenariusza „stracę tylko log".
// Przeglądarka może odmówić; brak API (starsze silniki, brak https) też jest
// w porządku, dlatego całość jest opcjonalna i bez obsługi wyniku.
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
