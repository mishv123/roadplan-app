import { useEffect, useState } from 'react'
import { todayKey } from '../../lib/bodyDerive.js'

// Odświeżenie po północy i po powrocie do uśpionej karty. Bez zaległości.
export default function useTrainingDate() {
  const [date, setDate] = useState(() => todayKey())
  useEffect(() => {
    const update = () => setDate(todayKey())
    const timer = setInterval(update, 1000)
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return date
}
