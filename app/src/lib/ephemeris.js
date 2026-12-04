// Efemerydy dnia — fakty o niebie, nie o użytkowniku.
// Nic tu nie mierzy postępu, nie porównuje z wczoraj „na minus" i nie ocenia.
// Ubytek światła, faza Księżyca, łuk Słońca, odległość do przesilenia, okna światła.
//
// Wszystkie funkcje przyjmują `now` jawnie — zero `new Date()` w środku.
// Każda zwraca `null`, gdy solarCalc oddaje dzień polarny.

import { ASTRO_LAT, pad, solarCalc, smoothPath } from './solar.js'

const RAD = Math.PI / 180
const DEG = 180 / Math.PI

/** Średni miesiąc synodyczny (Meeus, Astronomical Algorithms). */
const SYNODIC = 29.530588853
/** Epoka nowiu: 2000-01-06 18:14 UTC. Stała algorytmu, nie pomiar. */
const NEW_MOON_JD = 2451550.1

function addDays(d, n) {
  const x = new Date(d.getTime())
  x.setDate(x.getDate() + n)
  return x
}

/** JD dla 0h UT danej daty kalendarzowej — ten sam wzór co w solarCalc. */
function julianDay0(date) {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  return (
    367 * y -
    Math.floor((7 * (y + Math.floor((m + 9) / 12))) / 4) +
    Math.floor((275 * m) / 9) +
    d +
    1721013.5
  )
}

function minutesOf(now) {
  return now.getHours() * 60 + now.getMinutes()
}

function fmtHM(minutes) {
  let m = minutes
  while (m < 0) m += 1440
  while (m >= 1440) m -= 1440
  return pad(Math.floor(m / 60)) + ':' + pad(Math.round(m % 60))
}

/**
 * Wysokość Słońca nad horyzontem w stopniach, dla danej minuty doby lokalnej.
 * sin(alt) = sin(φ)·sin(δ) + cos(φ)·cos(δ)·cos(H)
 */
export function sunAltAt(astro, minutes) {
  if (!astro || astro.declDeg == null) return null
  const dec = astro.declDeg * RAD
  const lat = ASTRO_LAT * RAD
  const H = ((minutes - astro.transitMin) / 4) * RAD // 1 min doby = 0.25° kąta godzinnego
  const sinAlt =
    Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) * DEG
}

/**
 * Minuty doby, w których Słońce przechodzi przez zadaną wysokość.
 * Ten sam solver co solarCalc, tylko z innym progiem niż -0.833°.
 */
export function sunTimeAtAlt(astro, altDeg) {
  if (!astro || astro.declDeg == null) return null
  const dec = astro.declDeg * RAD
  const lat = ASTRO_LAT * RAD
  const cosH =
    (Math.sin(altDeg * RAD) - Math.sin(lat) * Math.sin(dec)) /
    (Math.cos(lat) * Math.cos(dec))
  if (cosH < -1 || cosH > 1) return null
  const half = Math.acos(cosH) * DEG * 4 // stopnie → minuty doby
  return { rise: astro.transitMin - half, set: astro.transitMin + half }
}

/**
 * Ile światła ubyło albo przybyło względem wczoraj.
 * Sierpień traci około czterech minut dziennie — to jest ten fakt.
 */
export function dayDelta(now) {
  const today = solarCalc(now)
  const prev = solarCalc(addDays(now, -1))
  if (today.polar || prev.polar) return null
  const deltaSec = Math.round((today.dayMinutesExact - prev.dayMinutesExact) * 60)
  const abs = Math.abs(deltaSec)
  const mm = Math.floor(abs / 60)
  const ss = abs % 60
  const len = mm ? `${mm} min ${ss} s` : `${ss} s`
  const word = deltaSec < 0 ? 'Krócej' : 'Dłużej'
  return { deltaSec, minutes: mm, seconds: ss, text: `${word} o ${len}` }
}

const MOON_NAMES = [
  [0.02, 'nów'],
  [0.24, 'rosnący sierp'],
  [0.28, 'pierwsza kwadra'],
  [0.48, 'rosnący garb'],
  [0.52, 'pełnia'],
  [0.72, 'ubywający garb'],
  [0.78, 'ostatnia kwadra'],
  [0.98, 'ubywający sierp'],
]

/** Faza Księżyca: 0 = nów, 0.5 = pełnia. `illum` to oświetlona część tarczy. */
export function moonPhase(now) {
  if (!now) return null
  const jd = julianDay0(now) + (now.getHours() - 2) / 24 + now.getMinutes() / 1440
  let frac = ((jd - NEW_MOON_JD) / SYNODIC) % 1
  if (frac < 0) frac += 1
  const illum = (1 - Math.cos(2 * Math.PI * frac)) / 2
  const name = (MOON_NAMES.find(([lim]) => frac < lim) || [0, 'nów'])[1]
  return { frac, illum, name, waxing: frac < 0.5 }
}

/**
 * Łuk Słońca nad horyzontem: krzywa wysokości od wschodu do zachodu
 * plus położenie „teraz". Współrzędne w pikselach viewBox — gotowe pod smoothPath.
 */
export function sunArc(now, { w = 180, h = 32, pad: padPx = 3 } = {}) {
  const astro = solarCalc(now)
  if (astro.polar || astro.declDeg == null) return null
  const rise = astro.transitMin - astro.dayMinutesExact / 2
  const set = astro.transitMin + astro.dayMinutesExact / 2
  const span = set - rise
  if (span <= 0) return null
  const altMax = sunAltAt(astro, astro.transitMin)
  if (!altMax || altMax <= 0) return null
  const toX = (min) => ((min - rise) / span) * w
  const toY = (alt) => h - padPx - (Math.max(0, alt) / altMax) * (h - padPx * 2)
  const points = []
  for (let m = rise; m <= set; m += span / 24) {
    points.push({ x: toX(m), y: toY(sunAltAt(astro, m)) })
  }
  const t = minutesOf(now)
  const inDay = t >= rise && t <= set
  const altNow = sunAltAt(astro, t)
  return {
    points,
    d: smoothPath(points),
    w,
    h,
    inDay,
    nowX: inDay ? toX(t) : null,
    nowY: inDay ? toY(altNow) : null,
    altNow: Math.round(altNow),
    altMax: Math.round(altMax),
    transit: fmtHM(astro.transitMin),
  }
}

/**
 * Najbliższe przesilenie albo równonoc. Rytm roku, nie tygodnia —
 * nic się nie zeruje i nic nie przepada, gdy dzień wypadnie.
 */
const SEASONS = [
  [2, 20, 'równonoc wiosenna'],
  [5, 21, 'przesilenie letnie'],
  [8, 22, 'równonoc jesienna'],
  [11, 21, 'przesilenie zimowe'],
]

export function seasonMark(now) {
  if (!now) return null
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const candidates = []
  for (const yearShift of [0, 1]) {
    for (const [m, d, name] of SEASONS) {
      candidates.push({ when: new Date(midnight.getFullYear() + yearShift, m, d), name })
    }
  }
  const next = candidates
    .filter((c) => c.when >= midnight)
    .sort((a, b) => a.when - b.when)[0]
  if (!next) return null
  const days = Math.round((next.when - midnight) / 86400000)
  return { name: next.name, days, today: days === 0 }
}

/**
 * Okna światła wieczorem: złota godzina (+6° → -4°), niebieska (-4° → -6°).
 * Konwencja fotograficzna, nie zmierzch cywilny.
 */
export function lightWindows(now) {
  const astro = solarCalc(now)
  if (astro.polar || astro.declDeg == null) return null
  const hi = sunTimeAtAlt(astro, 6)
  const lo = sunTimeAtAlt(astro, -4)
  const blueEnd = sunTimeAtAlt(astro, -6)
  if (!hi || !lo || !blueEnd) return null
  return {
    golden: `${fmtHM(hi.set)}–${fmtHM(lo.set)}`,
    blue: `${fmtHM(lo.set)}–${fmtHM(blueEnd.set)}`,
    goldenMorning: `${fmtHM(lo.rise)}–${fmtHM(hi.rise)}`,
  }
}
