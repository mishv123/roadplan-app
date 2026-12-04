// Ciało — czysta logika pochodna. Bez importów React/zustand.
// Daty jako klucze 'YYYY-MM-DD' (porównywalne leksykograficznie).

export function todayKey(d = new Date()) {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  )
}

// Przesuwa klucz 'YYYY-MM-DD'o n dni (n może być ujemne). DST-safe: składowe lokalne.
function addDays(key, n) {
  const [y, m, day] = key.split('-').map(Number)
  return todayKey(new Date(y, m - 1, day + n))
}

export function avg7(weightLog, endKey) {
  const window = new Set()
  for (let i = 0; i < 7; i++) window.add(addDays(endKey, -i))
  const kgs = weightLog.filter((w) => window.has(w.d)).map((w) => w.kg)
  if (kgs.length === 0) return null
  const mean = kgs.reduce((a, b) => a + b, 0) / kgs.length
  return Math.round(mean * 10) / 10
}

export function weightSeries(weightLog) {
  return [...weightLog]
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0))
    .map((w) => ({ d: w.d, kg: w.kg, avg: avg7(weightLog, w.d) }))
}

// Historia postawy, nie licznik serii: n ostatnich dni w kolejności rosnącej,
// każdy z liczbą odhaczonych slotów (0..3). Przerwa nie zeruje niczego wstecz —
// pokazuje fakt, nie karę (Global Constraint 1).
export function postureHistory(days, todayK, n = 30) {
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    const key = addDays(todayK, -i)
    const day = (days || {})[key] || {}
    const done = ['m', 's', 'e'].filter((slot) => day[slot]).length
    out.push({ d: key, done })
  }
  return out
}

export const PPL_ROTATION = ['push-a', 'pull-a', 'legs-a', 'push-b', 'pull-b', 'legs-b']

export function nextPlan(sessions = []) {
  const history = Array.isArray(sessions) ? sessions : []
  if (!history.length) return PPL_ROTATION[0]
  const last = history[history.length - 1]
  const index = PPL_ROTATION.indexOf(last?.plan)
  return PPL_ROTATION[(index + 1) % PPL_ROTATION.length]
}

export function hoursSinceStrength(sessions, now = new Date()) {
  if (sessions.length === 0) return null
  const last = sessions[sessions.length - 1]
  const [y, m, day] = last.d.split('-').map(Number)
  const at = new Date(y, m - 1, day, 12, 0, 0, 0) // sesje mają tylko datę — przyjmij 12:00 lokalnie
  return (now - at) / 3600000
}

export function warn48h(sessions, now) {
  const h = hoursSinceStrength(sessions, now)
  return h !== null && h < 48
}
