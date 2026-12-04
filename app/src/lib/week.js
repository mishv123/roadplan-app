// Silnik planera tygodnia. Czyste funkcje biorą snapshot stanu
// (events/skills/customCats/config/catNotes) i zwracają nową listę eventów.
// Zapis robi widok przez appStore.

import { WORK_CAT } from '../data/gym.js'
import { DAY_START, DAY_END } from '../data/constants.js'
import { nextTask } from './derive.js'

export const pad = (n) => String(n).padStart(2, '0')
export const t2m = (t) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
export const m2t = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60)

export const START_HOUR = 4
export const END_HOUR = 24
export const HOUR_H = 44
export const WIN_FREE = [{ from: '04:00', to: '23:00' }]
export function getMonday(offset = 0, now = new Date()) {
  const d = (now.getDay() + 6) % 7
  const m = new Date(now)
  m.setDate(now.getDate() - d + offset * 7)
  m.setHours(0, 0, 0, 0)
  return m
}
export function weekId(offset = 0, now = new Date()) {
  const m = getMonday(offset, now)
  return m.getFullYear() + '-' + pad(m.getMonth() + 1) + '-' + pad(m.getDate())
}
/** Numer tygodnia ISO dla poniedziałku wybranego przesunięcia. */
export function weekNumber(offset = 0, now = new Date()) {
  const monday = getMonday(offset, now)
  const thursday = new Date(monday)
  thursday.setDate(monday.getDate() + 3)
  const jan4 = new Date(thursday.getFullYear(), 0, 4)
  jan4.setHours(0, 0, 0, 0)
  const jan4Monday = new Date(jan4)
  jan4Monday.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7))
  const n = Math.round((monday.getTime() - jan4Monday.getTime()) / (7 * 86400000)) + 1
  return Math.max(1, n)
}

// ── odczyty ──────────────────────────────────────────────────────
export const eventsFor = (events, wid) => (events || []).filter((e) => e.weekId === wid)

export function catById(state, id) {
  if (id === 'praca') return WORK_CAT
  return (state.skills || []).find((s) => s.id === id) || (state.customCats || []).find((c) => c.id === id)
}
export function catColor(state, id) {
  const c = catById(state, id)
  return c ? c.color || c.accent || '#71717a' : '#71717a'
}
export function catName(state, id) {
  const c = catById(state, id)
  return c ? c.name : id
}

export const workMap = (state, wid) => (state.config && state.config.weekWork && state.config.weekWork[wid]) || {}
export const isWorkDay = (state, wid, day) => !!workMap(state, wid)[day]
export const workHours = (state, wid, day) => workMap(state, wid)[day]

export function placedHours(events, wid, skillId) {
  return eventsFor(events, wid)
    .filter((e) => e.sourceId === skillId)
    .reduce((s, e) => s + (t2m(e.to) - t2m(e.from)) / 60, 0)
}
function dayHoursOf(events, wid, day, skillId) {
  return eventsFor(events, wid)
    .filter((e) => e.day === day && e.sourceId === skillId)
    .reduce((s, e) => s + (t2m(e.to) - t2m(e.from)) / 60, 0)
}

export function dayWindows(state, wid, day) {
  if (!isWorkDay(state, wid, day)) return WIN_FREE
  const wh = workHours(state, wid, day)
  const ws = t2m(wh.from)
  const we = t2m(wh.to)
  const buf = (state.config && state.config.bufferAfterWork) || 0
  const ds = t2m(DAY_START)
  const de = t2m(DAY_END)
  const regions = []
  if (ws - 30 > ds) regions.push({ from: DAY_START, to: m2t(ws - 30) })
  if (we + buf < de) regions.push({ from: m2t(we + buf), to: DAY_END })
  return regions
}

export function slotFree(events, wid, day, from, to, ignoreId) {
  const f = t2m(from)
  const t = t2m(to)
  return !eventsFor(events, wid).some(
    (e) => e.day === day && e.id !== ignoreId && !(t2m(e.to) <= f || t2m(e.from) >= t),
  )
}
function slotFreeBuf(events, wid, day, from, to, buf) {
  const f = t2m(from) - buf
  const t = t2m(to) + buf
  return !eventsFor(events, wid).some((e) => e.day === day && !(t2m(e.to) <= f || t2m(e.from) >= t))
}

// ── budowa eventów ───────────────────────────────────────────────
let _seq = 0
export function mkEvent(wid, day, from, to, sourceId, opts = {}) {
  return {
    id: 'e' + Date.now() + Math.random().toString(36).slice(2, 7) + _seq++,
    weekId: wid,
    day,
    from,
    to,
    sourceId,
    sourceType: opts.sourceType || 'skill',
    taskPath: opts.taskPath || null,
    label: opts.label || null,
    completed: false,
    journal: '',
    suggestion: opts.suggestion !== false,
  }
}

export function effTarget(sk, sprintW) {
  if (sk.ramp) {
    let t = 0
    let act = false
    sk.ramp.forEach((r) => {
      if (sprintW >= r.week) {
        t = r.target
        act = true
      }
    })
    return act ? t : 0
  }
  return sk.sched ? sk.sched.targetHours || 0 : 0
}

export function catTaskLabel(state, sk) {
  const note = state.catNotes && state.catNotes[sk.id] ? state.catNotes[sk.id] : ''
  if (note) return { label: sk.name + ': ' + note, path: null }
  const nt = sk.phases ? nextTask(sk, state.taskChecked || {}) : null
  return { label: nt ? sk.name + ': ' + nt.label : sk.name, path: nt ? nt.path : null }
}

// Rozkładanie elastycznych bloków: wolne dni najpierw (prime-time), round-robin
// żeby nie zwalać wszystkiego na pierwszy wolny dzień. Mutuje TYLKO lokalną kopię `events`.
function placeFlex(state, events, wid, sprintW, list) {
  list.forEach((sk) => {
    const sc = sk.sched || {}
    const target = effTarget(sk, sprintW)
    if (target <= 0) return
    const block = sc.blockSize || 1
    const dlim = sc.dailyLimit || 24
    const ct = catTaskLabel(state, sk)
    const allowed = (sc.allowedDays || [0, 1, 2, 3, 4, 5, 6]).slice()
    allowed.sort((a, b) => (isWorkDay(state, wid, a) ? 1 : 0) - (isWorkDay(state, wid, b) ? 1 : 0))

    let passes = 0
    let placedInPass
    while (placedHours(events, wid, sk.id) < target - 0.01 && passes < 50) {
      placedInPass = 0
      passes++
      for (const day of allowed) {
        if (placedHours(events, wid, sk.id) >= target - 0.01) break
        if (dayHoursOf(events, wid, day, sk.id) >= dlim - 0.01) continue

        let searchWindows = dayWindows(state, wid, day)
        if (sc.windows && sc.windows.length > 0) {
          const pref = []
          sc.windows.forEach((pw) => {
            searchWindows.forEach((fw) => {
              const start = Math.max(t2m(pw.from), t2m(fw.from))
              const end = Math.min(t2m(pw.to), t2m(fw.to))
              if (start < end) pref.push({ from: m2t(start), to: m2t(end) })
            })
          })
          searchWindows = pref
        }

        let placedThisDay = false
        for (const w of searchWindows) {
          if (placedThisDay) break
          let cur = t2m(w.from)
          const wEnd = t2m(w.to)
          while (cur + block * 60 <= wEnd + 0.01) {
            const buf = (state.config && state.config.bufferBetween) || 0
            const from = m2t(cur)
            const to = m2t(cur + block * 60)
            if (slotFreeBuf(events, wid, day, from, to, buf)) {
              events.push(
                mkEvent(wid, day, from, to, sk.id, {
                  label: ct.label,
                  taskPath: ct.path,
                  suggestion: true,
                  sourceType: sk.custom ? 'custom' : 'skill',
                }),
              )
              placedThisDay = true
              placedInPass++
              break
            }
            cur += 30
          }
        }
      }
      if (placedInPass === 0) break
    }
  })
}

// Generator tygodnia (port generateWeek): zwraca NOWĄ listę state.events.
export function generateWeek(state, offset = 0, now = new Date()) {
  const wid = weekId(offset, now)
  const sprintW = weekNumber(offset, now)
  const events = (state.events || []).filter((e) => !(e.weekId === wid && e.suggestion))

  // 1) bloki pracy (tylko dni pracy)
  const wm = workMap(state, wid)
  Object.keys(wm).forEach((dStr) => {
    const day = +dStr
    const wh = wm[day]
    if (wh && slotFree(events, wid, day, wh.from, wh.to))
      events.push(mkEvent(wid, day, wh.from, wh.to, 'praca', { sourceType: 'work', label: 'Praca', suggestion: true }))
  })

  // 2) skille fixed — respektują fromWeek; kolizja → tacka (day -1)
  ;(state.skills || [])
    .filter((s) => s.sched && s.sched.type === 'fixed')
    .forEach((sk) => {
      const ct = catTaskLabel(state, sk)
      ;(sk.sched.slots || []).forEach((s) => {
        if (sprintW < (s.fromWeek || 1)) return
        if (slotFree(events, wid, s.day, s.from, s.to)) {
          events.push(mkEvent(wid, s.day, s.from, s.to, sk.id, { label: ct.label, taskPath: ct.path, suggestion: true }))
        } else {
          const dur = t2m(s.to) - t2m(s.from)
          events.push(
            mkEvent(wid, -1, m2t(0), m2t(dur), sk.id, {
              label: ct.label,
              taskPath: ct.path,
              suggestion: true,
              sourceType: sk.custom ? 'custom' : 'skill',
            }),
          )
        }
      })
    })

  // 3) flex: najpierw ciężkie (prime-time na wolnych dniach), potem lekkie
  const flex = [
    ...(state.skills || []).filter((s) => s.sched && s.sched.type === 'flex'),
    ...(state.customCats || []),
  ]
    .filter((s) => effTarget(s, sprintW) > 0)
    .sort((a, b) => (a.priority || 50) - (b.priority || 50))
  placeFlex(state, events, wid, sprintW, flex.filter((s) => (s.load || 'light') === 'heavy'))
  placeFlex(state, events, wid, sprintW, flex.filter((s) => (s.load || 'light') !== 'heavy'))

  // 4) brakujące godziny → tacka (day -1)
  flex.forEach((sk) => {
    const target = effTarget(sk, sprintW)
    const placed = placedHours(events, wid, sk.id)
    if (placed < target - 0.01) {
      const block = (sk.sched && sk.sched.blockSize) || 1
      const missing = Math.ceil((target - placed) / block)
      const ct = catTaskLabel(state, sk)
      for (let i = 0; i < missing; i++) {
        events.push(
          mkEvent(wid, -1, m2t(0), m2t(block * 60), sk.id, {
            label: ct.label,
            taskPath: ct.path,
            suggestion: true,
            sourceType: sk.custom ? 'custom' : 'skill',
          }),
        )
      }
    }
  })

  return events
}

// Wyczyść sugestie bieżącego tygodnia (port clearWeek — zostawia ręczne eventy).
export function clearWeekSuggestions(events, wid) {
  return (events || []).filter((e) => !(e.weekId === wid && e.suggestion))
}

// Przenieś event na dzień/godzinę (drop na siatkę), snap 30 min, w granicach dnia.
export function moveEvent(events, id, day, minutes) {
  return (events || []).map((e) => {
    if (e.id !== id) return e
    const dur = t2m(e.to) - t2m(e.from)
    let start = Math.round(minutes / 30) * 30
    start = Math.max(START_HOUR * 60, Math.min(start, END_HOUR * 60 - dur))
    return { ...e, day, from: m2t(start), to: m2t(start + dur) }
  })
}

// ── część 2: edytor, dni pracy, statystyki, earnings, merge ─────

export function skillActive(sk, sprintW) {
  // Pusty `ramp: []` przechodzi `if (sk.ramp)`, a `[0].week` rzuca. Ze pusty ramp
  // jest realnym stanem, wie juz lib/sched.js:21 (`hasRamp` sprawdza i typ, i dlugosc)
  // — tu ten sam kontrakt zapisany drugi raz, slabiej. Wyrownane.
  if (sk.ramp && sk.ramp.length) return sprintW >= sk.ramp[0].week
  if (sk.sched && sk.sched.type === 'fixed' && sk.sched.slots)
    return sk.sched.slots.some((s) => sprintW >= (s.fromWeek || 1))
  return true
}

export function currentPhase(skill, taskChecked) {
  const nt = skill.phases ? nextTask(skill, taskChecked || {}) : null
  if (nt) return nt.phaseTitle
  return skill.phases && skill.phases.length ? 'ukończone' : ''
}

const PHASES = ['Start', 'Rytm', 'Praktyka', 'Domknięcie']

export function phaseOf(w) {
  const n = Math.max(1, Number(w) || 1)
  const i = (n - 1) % PHASES.length
  return `Faza ${i} · ${PHASES[i]}`
}

// Zapis bloku z edytora (port saveEvent): edycja istniejącego albo nowy; suggestion=false
// (ręczny — przeżywa „Wyczyść sugestie"). Zwraca nową listę eventów.
export function upsertEvent(state, wid, { id, day, from, to, sourceId }) {
  const skill = (state.skills || []).find((s) => s.id === sourceId)
  const custom = (state.customCats || []).find((c) => c.id === sourceId)
  const stype = skill ? 'skill' : custom ? 'custom' : 'manual'
  const catObj = skill || custom
  const ct = catObj ? catTaskLabel(state, catObj) : { label: catName(state, sourceId), path: null }
  if (id) {
    return (state.events || []).map((e) =>
      e.id === id
        ? { ...e, sourceId, day, from, to, sourceType: stype, suggestion: false, label: ct.label, taskPath: ct.path }
        : e,
    )
  }
  return [
    ...(state.events || []),
    mkEvent(wid, day, from, to, sourceId, { sourceType: stype, label: ct.label, taskPath: ct.path, suggestion: false }),
  ]
}

// Ustaw/zdejmij dzień pracy (port saveWork/markDayFree): aktualizuje config.weekWork
// i odświeża blok pracy tego dnia (usuwa sugestie dnia; NIE generuje całego tygodnia).
export function setWorkDay(state, wid, day, hours) {
  const weekWork = { ...((state.config && state.config.weekWork) || {}) }
  const dayMap = { ...(weekWork[wid] || {}) }
  if (hours) dayMap[day] = hours
  else delete dayMap[day]
  weekWork[wid] = dayMap
  const config = { ...(state.config || {}), weekWork }
  let events = (state.events || []).filter((e) => !(e.weekId === wid && e.day === day && e.suggestion))
  if (hours && slotFree(events, wid, day, hours.from, hours.to))
    events = [...events, mkEvent(wid, day, hours.from, hours.to, 'praca', { sourceType: 'work', label: 'Praca', suggestion: true })]
  return { config, events }
}

// Scal sąsiadujące/nakładające się bloki tej samej kategorii (port mergeAdjacentEvents).
export function mergeAdjacent(events, wid) {
  const out = (events || []).filter((e) => e.weekId !== wid)
  const cur = (events || []).filter((e) => e.weekId === wid)
  for (let day = -1; day < 7; day++) {
    const evs = cur
      .filter((e) => e.day === day)
      .sort((a, b) => t2m(a.from) - t2m(b.from))
      .map((e) => ({ ...e }))
    if (day === -1) {
      out.push(...evs) // tacka bez scalania
      continue
    }
    if (!evs.length) continue
    let acc = evs[0]
    for (let i = 1; i < evs.length; i++) {
      const nxt = evs[i]
      if (
        acc.sourceId === nxt.sourceId &&
        acc.suggestion === nxt.suggestion &&
        acc.completed === nxt.completed &&
        acc.sourceType === nxt.sourceType &&
        t2m(acc.to) >= t2m(nxt.from)
      ) {
        acc.to = m2t(Math.max(t2m(acc.to), t2m(nxt.to)))
        if (!acc.taskPath && nxt.taskPath) acc.taskPath = nxt.taskPath
      } else {
        out.push(acc)
        acc = nxt
      }
    }
    out.push(acc)
  }
  return out
}

// Zarobki tygodnia: bloki pracy × hourlyRate + własne kategorie kind:'praca' × rate.
export function weekEarnings(state, wid) {
  let sum = 0
  eventsFor(state.events, wid).forEach((e) => {
    const hrs = (t2m(e.to) - t2m(e.from)) / 60
    if (e.sourceType === 'work') sum += hrs * ((state.config && state.config.hourlyRate) || 0)
    else {
      const c = catById(state, e.sourceId)
      if (c && c.kind === 'praca') sum += hrs * (c.rate || 0)
    }
  })
  return sum
}

// Statystyki tygodnia: zaplanowane vs target per aktywny tor (port renderStats — dane).
export function weekStats(state, offset = 0, now = new Date()) {
  const wid = weekId(offset, now)
  const w = weekNumber(offset, now)
  return [...(state.skills || []), ...(state.customCats || [])]
    .filter((s) => s.sched && (s.sched.type === 'flex' || s.sched.type === 'fixed'))
    .map((sk) => {
      const planned = placedHours(state.events, wid, sk.id)
      const target =
        sk.sched.type === 'flex'
          ? effTarget(sk, w)
          : (sk.sched.slots || [])
              .filter((s) => w >= (s.fromWeek || 1))
              .reduce((a, s) => a + (t2m(s.to) - t2m(s.from)) / 60, 0)
      const active = skillActive(sk, w)
      const startWeek = sk.ramp && sk.ramp.length
        ? sk.ramp[0].week
        : Math.min(...(sk.sched.slots || [{ fromWeek: 1 }]).map((x) => x.fromWeek || 1))
      return { sk, planned, target, active, startWeek, phase: currentPhase(sk, state.taskChecked) }
    })
}
