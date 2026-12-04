// Astronomia „gradientu dnia": długość dnia, wschód i zachód Słońca.
// Pas światła (wschód→zachód) + krzywe tygodnia w kalendarzu Tydzień.

// Punkt demo długości dnia: 52°N, 19°E. Oś przykładowa, nie adres.
export const ASTRO_LAT = 52
export const ASTRO_LNG = 19

export const pad = (n) => String(n).padStart(2, '0')

// UWAGA: konwersja JD→czas lokalny ma NA SZTYWNO UTC+2 (CEST).
// Zimą pokaże czasy przesunięte o 1h — stałe UTC+2, bez zmiany na czas zimowy.
export function solarCalc(date) {
  const rad = Math.PI / 180
  const deg = 180 / Math.PI
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  const jd =
    367 * y - Math.floor((7 * (y + Math.floor((m + 9) / 12))) / 4) + Math.floor((275 * m) / 9) + d + 1721013.5
  const n = jd - 2451545.0
  const Jstar = n - ASTRO_LNG / 360
  const M = (357.5291 + 0.98560028 * Jstar) % 360
  const Mr = M * rad
  const C = 1.9148 * Math.sin(Mr) + 0.02 * Math.sin(2 * Mr) + 0.0003 * Math.sin(3 * Mr)
  const lambda = (M + C + 180 + 102.9372) % 360
  const lr = lambda * rad
  const sinDec = Math.sin(lr) * Math.sin(23.4393 * rad)
  const decl = Math.asin(sinDec)
  const cosOmega =
    (Math.sin(-0.833 * rad) - Math.sin(ASTRO_LAT * rad) * sinDec) / (Math.cos(ASTRO_LAT * rad) * Math.cos(decl))
  if (cosOmega < -1 || cosOmega > 1)
    return { rise: '--:--', set: '--:--', dayMinutes: 0, polar: cosOmega < -1 ? 'midnight' : 'polar' }
  const omega = Math.acos(cosOmega) * deg
  const Jtransit = 2451545.0 + Jstar + 0.0053 * Math.sin(Mr) - 0.0069 * Math.sin(2 * lr)
  const Jrise = Jtransit - omega / 360
  const Jset = Jtransit + omega / 360
  function jdToHours(j) {
    const frac = (j - Math.floor(j) + 0.5) % 1
    let hrs = frac * 24 + 2 + 12 // UTC+2 + korekta epoki JD (południe)
    if (hrs < 0) hrs += 24
    if (hrs >= 24) hrs -= 24
    return hrs
  }
  function jdToTime(j) {
    const hrs = jdToHours(j)
    return pad(Math.floor(hrs)) + ':' + pad(Math.floor((hrs % 1) * 60))
  }
  const dayMinutesExact = (omega * 2 * 1440) / 360
  // Pola declDeg/transitMin są DOKŁADANE — rise/set/dayMinutes liczą się tak samo jak wcześniej.
  return {
    rise: jdToTime(Jrise),
    set: jdToTime(Jset),
    dayMinutes: Math.round(dayMinutesExact),
    dayMinutesExact,
    declDeg: decl * deg,
    transitMin: jdToHours(Jtransit) * 60,
  }
}

function hmToMin(t) {
  if (!t || t === '--:--') return null
  const [h, m] = t.split(':').map(Number)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null
  return h * 60 + m
}

function minutesOf(now) {
  return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60
}

/** 0..1 między wschodem a zachodem; przed dniem 0, po 1, brak astro null. */
export function dayProgress(now, astro) {
  if (!astro) return null
  const rise = hmToMin(astro.rise)
  const set = hmToMin(astro.set)
  if (rise == null || set == null || set <= rise) return null
  const t = minutesOf(now)
  return Math.min(1, Math.max(0, (t - rise) / (set - rise)))
}

/** 'day' | 'night' | null (brak astro / polar). */
export function skyPhase(now, astro) {
  const rise = hmToMin(astro && astro.rise)
  const set = hmToMin(astro && astro.set)
  if (rise == null || set == null || set <= rise) return null
  const t = minutesOf(now)
  return t >= rise && t < set ? 'day' : 'night'
}

/** 0..1 od zachodu do następnego wschodu. W dzień 0. Brak astro → null. */
export function nightProgress(now, astro) {
  const phase = skyPhase(now, astro)
  if (phase == null) return null
  if (phase === 'day') return 0
  const rise = hmToMin(astro.rise)
  const set = hmToMin(astro.set)
  const t = minutesOf(now)
  if (t >= set) {
    const tomorrow = new Date(now.getTime())
    tomorrow.setDate(tomorrow.getDate() + 1)
    const nextRise = hmToMin(solarCalc(tomorrow).rise)
    if (nextRise == null) return 1
    const len = 24 * 60 - set + nextRise
    if (len <= 0) return 1
    return Math.min(1, Math.max(0, (t - set) / len))
  }
  const yesterday = new Date(now.getTime())
  yesterday.setDate(yesterday.getDate() - 1)
  const prevSet = hmToMin(solarCalc(yesterday).set)
  if (prevSet == null) return 0
  const len = 24 * 60 - prevSet + rise
  if (len <= 0) return 1
  return Math.min(1, Math.max(0, (24 * 60 - prevSet + t) / len))
}

export function fmtDayLen(mins) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h + 'h ' + pad(m) + 'm'
}

// Gładka krzywa przez punkty (Catmull-Rom → cubic bézier) — krzywe wschodów/zachodów tygodnia.
export function smoothPath(pts) {
  if (!pts || pts.length < 2) return ''
  let d = `M ${pts[0].x} ${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += `C ${c1x.toFixed(3)} ${c1y.toFixed(1)}, ${c2x.toFixed(3)} ${c2y.toFixed(1)}, ${p2.x} ${p2.y.toFixed(1)}`
  }
  return d
}
