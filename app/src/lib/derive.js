import { SKILL_GROUPS } from '../data/groupsBody.js'
import { SKILL_TO_NODE } from '../data/constants.js'

export const MISSION_START = new Date(2026, 6, 1) // 01.07.2026 — początek licznika dni
export const MISSION_TOTAL_DAYS = 456 // ~15 miesięcy

const BODY_IDS = (SKILL_GROUPS.find((g) => g.id === 'body') || { ids: [] }).ids
export function isBody(id) {
  return BODY_IDS.includes(id)
}

function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export function dateKey(d) {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  )
}

export function missionDay(now = new Date()) {
  return Math.floor((startOfDay(now) - startOfDay(MISSION_START)) / 86400000) + 1
}

// Stabilny hash tekstu zadania — parytet kluczy taskChecked
export function taskHash(s) {
  let h = 5381
  const t = String(s)
  for (let i = 0; i < t.length; i++) {
    h = ((h << 5) + h + t.charCodeAt(i)) | 0
  }
  return (h >>> 0).toString(36)
}
export function taskKey(skillId, text) {
  return skillId + '|t' + taskHash(text)
}

export function nextTask(skill, taskChecked) {
  if (!skill.phases) return null
  for (const ph of skill.phases) {
    for (const t of ph.tasks || []) {
      const path = taskKey(skill.id, t)
      if (!taskChecked[path]) return { label: t, path, phaseTitle: ph.title }
    }
  }
  return null
}

export function nextSession(skills, taskChecked) {
  const cand = (skills || [])
    .filter((s) => !isBody(s.id) && nextTask(s, taskChecked))
    .sort((a, b) => (a.priority || 99) - (b.priority || 99))
  const top = cand[0]
  if (!top) return null
  const nt = nextTask(top, taskChecked)
  return { skillId: top.id, skillName: top.name, task: nt.label, path: nt.path, phaseTitle: nt.phaseTitle }
}

function activeDay(activity, dk) {
  return (activity[dk] || 0) > 0
}
export function activeDaysLast(n, activity, now = new Date()) {
  let c = 0
  const d = new Date(now)
  for (let i = 0; i < n; i++) {
    if (activeDay(activity, dateKey(d))) c++
    d.setDate(d.getDate() - 1)
  }
  return c
}
export function weeklyGoalDays(config) {
  return (config && config.weeklyGoalDays) || 5
}

function mondayOf(now, offset = 0) {
  const dow = (now.getDay() + 6) % 7
  const m = new Date(now)
  m.setDate(now.getDate() - dow + offset * 7)
  m.setHours(0, 0, 0, 0)
  return m
}
export function weekActiveDays(activity, now = new Date(), offset = 0) {
  const m = mondayOf(now, offset)
  let c = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(m)
    d.setDate(m.getDate() + i)
    if (d <= now && activeDay(activity, dateKey(d))) c++
  }
  return c
}

export function heatmap(activity, weeks, now = new Date()) {
  const monThis = mondayOf(now, 0)
  const start = new Date(monThis)
  start.setDate(monThis.getDate() - (weeks - 1) * 7)
  const total = weeks * 7
  const cells = []
  for (let i = 0; i < total; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dk = dateKey(d)
    const n = activity[dk] || 0
    const level = n === 0 ? 0 : n >= 4 ? 3 : n >= 2 ? 2 : 1
    cells.push({ date: dk, count: n, level, future: startOfDay(d) > startOfDay(now) })
  }
  return cells
}

function t2m(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
export function todayEvents(events, now = new Date()) {
  const wid = dateKey(mondayOf(now, 0))
  const dayIdx = (now.getDay() + 6) % 7
  return (events || [])
    .filter((e) => e.weekId === wid && e.day === dayIdx)
    .sort((a, b) => t2m(a.from) - t2m(b.from))
}

export const REVIEW_INTERVALS = [1, 3, 7, 16, 35]
// Zaległe powtórki, NAJPILNIEJSZE NAJPIERW: sort po dniach zaległości malejąco.
// overdue = ile dni PONAD termin (0 = due dokładnie dziś), box = pudełko Leitnera.
export function dueReviews(skills, learn, reviews, now = new Date()) {
  const out = []
  ;(skills || []).forEach((sk) => {
    const plan = sk.plan20h
    if (!plan || !plan.sessions) return
    const ls = (learn[sk.id] && learn[sk.id].sessions) || {}
    plan.sessions.forEach((s) => {
      if (!ls[s.n] || !s.review) return
      const r = reviews[sk.id + '#' + s.n]
      if (!r) return
      const last = new Date(r.last + 'T00:00:00')
      const iv = REVIEW_INTERVALS[Math.min(r.box - 1, REVIEW_INTERVALS.length - 1)]
      const days = Math.floor((now - last) / 86400000)
      if (days >= iv)
        out.push({ skId: sk.id, skName: sk.name, n: s.n, q: s.review, overdue: days - iv, box: r.box })
    })
  })
  return out.sort((a, b) => b.overdue - a.overdue || a.box - b.box)
}

// ── Postępy — czyste pochodne ──
export function skillProgress(skill, taskChecked) {
  let total = 0,
    done = 0
  ;(skill.phases || []).forEach((ph) =>
    (ph.tasks || []).forEach((t) => {
      total++
      if (taskChecked[taskKey(skill.id, t)]) done++
    }),
  )
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 }
}

export function learnDone(skill, learn) {
  const sessions = (learn[skill.id] && learn[skill.id].sessions) || {}
  return Object.keys(sessions).filter((k) => sessions[k]).length
}

// Drabina skilla: własna albo z węzła grafu (SKILL_TO_NODE).
export function ladderFor(skill, nodes) {
  if (skill.ladder && skill.ladder.length) return skill.ladder
  const nodeId = SKILL_TO_NODE[skill.id]
  const n = nodeId && (nodes || []).find((x) => x.id === nodeId)
  return n && n.ladder && n.ladder.length ? n.ladder : null
}

export function currentLadderLvl(skill, ladder, taskChecked) {
  const pct = skillProgress(skill, taskChecked).pct
  const n = ladder.length
  if (n <= 1) return 0
  return Math.min(n - 1, Math.round(pct / (100 / (n - 1))))
}

// Stan postępu węzła grafu (4 stany): done (≥80% zadań skilla) · started (>0%) ·
// available (prerekwizyty spełnione) · locked (brakuje prerekwizytu).
// Realny pomiar tylko dla węzłów zmapowanych w SKILL_TO_NODE (~6); niezmapowany prerekwizyt
// NIE blokuje (brak danych ≠ brak umiejętności — uczciwa neutralność).
export function nodeProgressMap(nodes, edges, skills, taskChecked) {
  const skillByNode = {}
  for (const sk of skills || []) {
    const nodeId = SKILL_TO_NODE[sk.id]
    if (nodeId) skillByNode[nodeId] = sk
  }
  const state = {}
  for (const n of nodes) {
    const sk = skillByNode[n.id]
    if (!sk) continue
    const pct = skillProgress(sk, taskChecked || {}).pct
    if (pct >= 80) state[n.id] = 'done'
    else if (pct > 0) state[n.id] = 'started'
  }
  for (const n of nodes) {
    if (state[n.id]) continue
    const blocked = (edges || []).some(
      (e) => e.rel === 'prereq' && e.to === n.id && skillByNode[e.from] && state[e.from] !== 'done',
    )
    state[n.id] = blocked ? 'locked' : 'available'
  }
  return state
}

export function pickDirective(state, skills, now = new Date()) {
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const blocks = todayEvents(state.events || [], now)
  const upcoming = blocks.find((e) => !e.completed && t2m(e.from) >= nowMin)
  if (upcoming) return { kind: 'block', label: upcoming.label || upcoming.sourceId, from: upcoming.from, event: upcoming }
  const due = dueReviews(skills, state.learn || {}, state.reviews || {}, now)
  if (due.length) return { kind: 'review', label: due[0].skName + ': ' + due[0].q, count: due.length, review: due[0] }
  const ns = nextSession(skills, state.taskChecked || {})
  if (ns) return { kind: 'session', label: ns.skillName + ': ' + ns.task, session: ns }
  return { kind: 'clear' }
}
