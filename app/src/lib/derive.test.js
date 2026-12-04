import { describe, it, expect } from 'vitest'
import * as D from './derive.js'

const NOW = new Date(2026, 6, 2, 10, 30) // czw. 2 lip 2026, 10:30 (lokalny)

describe('derive — mission clock', () => {
  it('missionDay liczy dni od 01.07.2026 (1-indexed)', () => {
    expect(D.missionDay(new Date(2026, 6, 1))).toBe(1)
    expect(D.missionDay(NOW)).toBe(2) // 1 lip = dzień 1, 2 lip = dzień 2
  })
  it('dateKey zeruje do lokalnego YYYY-MM-DD', () => {
    expect(D.dateKey(new Date(2026, 6, 2))).toBe('2026-07-02')
    expect(D.dateKey(new Date(2026, 0, 9))).toBe('2026-01-09')
  })
})

describe('derive — task identity', () => {
  it('taskHash jest deterministyczny i base36', () => {
    const h = D.taskHash('Anki rano 15–20 min')
    expect(h).toBe(D.taskHash('Anki rano 15–20 min'))
    expect(h).toMatch(/^[0-9a-z]+$/)
  })
  it('taskKey ma format skillId|t<hash>', () => {
    expect(D.taskKey('python', 'x')).toBe('python|t' + D.taskHash('x'))
  })
})

describe('derive — nextTask /nextSession', () => {
  const skills = [
    { id: 'python', name: 'Python', priority: 2, phases: [{ title: 'F0', tasks: ['a', 'b'] }] },
    { id: 'sql', name: 'SQL', priority: 5, phases: [{ title: 'F0', tasks: ['c'] }] },
    { id: 'mobilnosc', name: 'Mobilność', priority: 1, phases: [{ title: 'X', tasks: ['m'] }] },
  ]
  it('nextTask zwraca pierwszy nieodhaczony task', () => {
    const checked = { ['python|t' + D.taskHash('a')]: true }
    expect(D.nextTask(skills[0], checked)).toEqual({ label: 'b', path: 'python|t' + D.taskHash('b'), phaseTitle: 'F0' })
  })
  it('nextTask null gdy wszystko odhaczone', () => {
    const checked = { ['sql|t' + D.taskHash('c')]: true }
    expect(D.nextTask(skills[1], checked)).toBeNull()
  })
  it('nextSession wybiera top-priorytet NIE-ciało z otwartym taskiem', () => {
    const ns = D.nextSession(skills, {})
    expect(ns.skillId).toBe('python') // priorytet 2 < 5; mobilnosc pominięte (ciało)
    expect(ns.task).toBe('a')
  })
  it('nextSession pomija ciało nawet przy najwyższym priorytecie', () => {
    const ns = D.nextSession([skills[2]], {})
    expect(ns).toBeNull()
  })
})

describe('derive — activity /heatmap', () => {
  // aktywność: dziś, wczoraj, przedwczoraj — przerwa — 4 dni temu
  const activity = {
    '2026-07-02': 3, '2026-07-01': 1, '2026-06-30': 2, '2026-06-28': 1,
  }
  it('activeDaysLast liczy aktywne dni w oknie', () => {
    expect(D.activeDaysLast(7, activity, NOW)).toBe(4)
    expect(D.activeDaysLast(2, activity, NOW)).toBe(2)
  })
  it('heatmap zwraca weeks*7 komórek z poziomami 0..3', () => {
    const cells = D.heatmap(activity, 8, NOW)
    expect(cells).toHaveLength(56)
    const c2 = cells.find((c) => c.date === '2026-07-02')
    expect(c2.level).toBe(2) // 3 akcje → poziom 2 (2..3)
    expect(cells.find((c) => c.date === '2026-06-28').level).toBe(1) // 1 akcja
  })
})

describe('derive — todayEvents /pickDirective', () => {
  // poniedziałek tego tygodnia = 2026-06-29; dziś czw = dayIdx 3
  const events = [
    { id: 'e1', weekId: '2026-06-29', day: 3, from: '08:00', to: '09:00', label: 'Poranek', completed: true },
    { id: 'e2', weekId: '2026-06-29', day: 3, from: '14:00', to: '15:00', label: 'Python blok', sourceId: 'python', completed: false },
    { id: 'e3', weekId: '2026-06-29', day: 4, from: '10:00', to: '11:00', label: 'Inny dzień', completed: false },
  ]
  it('todayEvents filtruje po weekId+day i sortuje po from', () => {
    const t = D.todayEvents(events, NOW)
    expect(t.map((e) => e.id)).toEqual(['e1', 'e2'])
  })
  it('pickDirective → nadchodzący blok gdy jest przed nim czas', () => {
    const d = D.pickDirective({ events }, [], NOW) // NOW 10:30 < 14:00
    expect(d.kind).toBe('block')
    expect(d.event.id).toBe('e2')
  })
  it('pickDirective → sesja gdy brak bloków i powtórek', () => {
    const skills = [{ id: 'python', name: 'Python', priority: 1, phases: [{ title: 'F', tasks: ['a'] }] }]
    const d = D.pickDirective({ events: [], taskChecked: {} }, skills, NOW)
    expect(d.kind).toBe('session')
    expect(d.session.skillId).toBe('python')
  })
  it('pickDirective → clear gdy nic', () => {
    expect(D.pickDirective({ events: [], taskChecked: {} }, [], NOW).kind).toBe('clear')
  })
})

describe('derive — Postępy', () => {
  const sk = {
    id: 'python',
    name: 'Python',
    phases: [
      { title: 'F1', tasks: ['a', 'b'] },
      { title: 'F2', tasks: ['c', 'd'] },
    ],
    plan20h: { sessions: [
      { n: 1, review: 'Q1?' },
      { n: 2, review: 'Q2?' },
    ] },
  }
  const checked = { [D.taskKey('python', 'a')]: true, [D.taskKey('python', 'c')]: true }

  it('skillProgress liczy done/total/pct z taskChecked', () => {
    expect(D.skillProgress(sk, checked)).toEqual({ total: 4, done: 2, pct: 50 })
    expect(D.skillProgress(sk, {})).toEqual({ total: 4, done: 0, pct: 0 })
    expect(D.skillProgress({ id: 'x', phases: [] }, {})).toEqual({ total: 0, done: 0, pct: 0 })
  })

  it('learnDone liczy ukończone sesje 20h', () => {
    expect(D.learnDone(sk, { python: { sessions: { 1: true, 2: false, 3: true } } })).toBe(2)
    expect(D.learnDone(sk, {})).toBe(0)
  })

  it('ladderFor: własna drabina > węzeł grafu > null', () => {
    const nodes = [{ id: 'python', ladder: [{ lvl: 0, name: 'Zero' }, { lvl: 1, name: 'Skrypty' }] }]
    expect(D.ladderFor({ id: 'python' }, nodes)).toHaveLength(2)
    expect(D.ladderFor({ id: 'python', ladder: [{ lvl: 0, name: 'Own' }] }, nodes)).toHaveLength(1)
    expect(D.ladderFor({ id: 'foto' }, nodes)).toBeNull()
  })

  it('currentLadderLvl mapuje pct na poziom drabiny', () => {
    const lad = [{ name: 'L0' }, { name: 'L1' }, { name: 'L2' }]
    expect(D.currentLadderLvl(sk, lad, {})).toBe(0) // 0%
    expect(D.currentLadderLvl(sk, lad, checked)).toBe(1) // 50%
    const all = {}
    sk.phases.forEach((p) => p.tasks.forEach((t) => (all[D.taskKey('python', t)] = true)))
    expect(D.currentLadderLvl(sk, lad, all)).toBe(2) // 100%
  })

  it('dueReviews sortuje wg pilności (najbardziej zaległe najpierw) i podaje overdue', () => {
    const learn = { python: { sessions: { 1: true, 2: true } } }
    // box 1 → interwał 1 dzień. last 5 dni temu → overdue 4; last 1 dzień temu → overdue 0.
    const reviews = {
      'python#1': { last: '2026-07-01', box: 1 },
      'python#2': { last: '2026-06-27', box: 1 },
    }
    const due = D.dueReviews([sk], learn, reviews, NOW)
    expect(due.map((r) => r.n)).toEqual([2, 1])
    expect(due[0].overdue).toBe(4)
    expect(due[1].overdue).toBe(0)
  })
})

describe('derive — nodeProgressMap (4 stany)', () => {
  // python jest w SKILL_TO_NODE (python→python); qgis→gis
  const nodes = [
    { id: 'python' },
    { id: 'qgis' },
    { id: 'geopandas' }, // niezmapowany, prereq: python
    { id: 'wolny' }, // niezmapowany, bez prereków
  ]
  const edges = [
    { from: 'python', to: 'geopandas', rel: 'prereq' },
    { from: 'wolny', to: 'qgis', rel: 'enables' }, // nie-prereq nie blokuje
  ]
  const pySkill = (nTasks, nDone) => ({
    id: 'python',
    phases: [{ title: 'F', tasks: Array.from({ length: nTasks }, (_, i) => 't' + i) }],
  })
  const checkedFor = (sk, n) => {
    const out = {}
    sk.phases[0].tasks.slice(0, n).forEach((t) => (out[D.taskKey(sk.id, t)] = true))
    return out
  }

  it('done przy ≥80%, started przy >0%, available przy 0%', () => {
    const sk = pySkill(5)
    expect(D.nodeProgressMap(nodes, edges, [sk], checkedFor(sk, 4)).python).toBe('done') // 80%
    expect(D.nodeProgressMap(nodes, edges, [sk], checkedFor(sk, 1)).python).toBe('started')
    expect(D.nodeProgressMap(nodes, edges, [sk], {}).python).toBe('available')
  })

  it('locked gdy zmapowany prerekwizyt nie-done; available gdy done', () => {
    const sk = pySkill(5)
    expect(D.nodeProgressMap(nodes, edges, [sk], {}).geopandas).toBe('locked')
    expect(D.nodeProgressMap(nodes, edges, [sk], checkedFor(sk, 5)).geopandas).toBe('available')
  })

  it('niezmapowane prereki i relacje nie-prereq nie blokują', () => {
    const st = D.nodeProgressMap(nodes, edges, [], {})
    expect(st.wolny).toBe('available')
    expect(st.qgis).toBe('available')
    expect(st.geopandas).toBe('available') // python niezmapowany (brak skilla w liście)
  })
})
