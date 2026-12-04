import { describe, it, expect } from 'vitest'
import * as W from './week.js'

const NOW = new Date(2026, 6, 2, 10, 0) // czw. 2 lip 2026

describe('week — kalendarz', () => {
  it('weekId/getMonday: poniedziałek tygodnia', () => {
    expect(W.weekId(0, NOW)).toBe('2026-06-29')
    expect(W.weekId(1, NOW)).toBe('2026-07-06')
  })
  it('weekNumber to numer tygodnia ISO', () => {
    expect(W.weekNumber(0, NOW)).toBe(27) // poniedziałek 29.06.2026
  })
  it('t2m/m2t roundtrip', () => {
    expect(W.t2m('06:30')).toBe(390)
    expect(W.m2t(390)).toBe('06:30')
  })
})

describe('week — okna dnia i sloty', () => {
  const wid = '2026-06-29'
  const state = {
    config: { weekWork: { [wid]: { 1: { from: '08:00', to: '16:00' } } }, bufferAfterWork: 60 },
  }
  it('dzień wolny → pełne okno 04:00-23:00', () => {
    expect(W.dayWindows(state, wid, 0)).toEqual([{ from: '04:00', to: '23:00' }])
  })
  it('dzień pracy → okna przed zmianą (-30 min) i po pracy (+bufor)', () => {
    expect(W.dayWindows(state, wid, 1)).toEqual([
      { from: '04:00', to: '07:30' },
      { from: '17:00', to: '23:00' },
    ])
  })
  it('slotFree wykrywa kolizję i szanuje ignoreId', () => {
    const events = [{ id: 'a', weekId: wid, day: 2, from: '10:00', to: '11:00' }]
    expect(W.slotFree(events, wid, 2, '10:30', '11:30')).toBe(false)
    expect(W.slotFree(events, wid, 2, '11:00', '12:00')).toBe(true)
    expect(W.slotFree(events, wid, 2, '10:30', '11:30', 'a')).toBe(true)
  })
})

describe('week — generateWeek (czysty: nie mutuje wejścia)', () => {
  const wid = W.weekId(0, NOW)
  const baseState = () => ({
    events: [],
    customCats: [],
    catNotes: {},
    taskChecked: {},
    config: { weekWork: { [wid]: { 0: { from: '08:00', to: '16:00' } } } },
    skills: [
      {
        id: 'python',
        name: 'Python',
        priority: 1,
        sched: { type: 'flex', targetHours: 2, blockSize: 1, allowedDays: [0, 1] },
        phases: [{ title: 'F', tasks: ['zadanie A'] }],
      },
      {
        id: 'gym',
        name: 'Siłownia',
        priority: 2,
        sched: { type: 'fixed', slots: [{ day: 2, from: '18:00', to: '19:00' }] },
      },
    ],
  })

  it('kładzie pracę, fixed slot i flex do targetu; wejście nietknięte', () => {
    const st = baseState()
    const before = JSON.stringify(st.events)
    const events = W.generateWeek(st, 0, NOW)
    expect(JSON.stringify(st.events)).toBe(before) // brak mutacji
    const work = events.find((e) => e.sourceId === 'praca')
    expect(work).toMatchObject({ day: 0, from: '08:00', to: '16:00', sourceType: 'work' })
    const fixed = events.find((e) => e.sourceId === 'gym')
    expect(fixed).toMatchObject({ day: 2, from: '18:00', to: '19:00' })
    expect(W.placedHours(events, wid, 'python')).toBe(2)
    // etykieta z następnym zadaniem
    expect(events.find((e) => e.sourceId === 'python').label).toBe('Python: zadanie A')
  })

  it('flex omija godziny pracy (dzień 0 zajęty do 16:00 + okna)', () => {
    const events = W.generateWeek(baseState(), 0, NOW)
    const py = events.filter((e) => e.sourceId === 'python' && e.day === 0)
    py.forEach((e) => {
      const inWork = !(W.t2m(e.to) <= W.t2m('08:00') || W.t2m(e.from) >= W.t2m('16:00'))
      expect(inWork).toBe(false)
    })
  })

  it('brak miejsca → bloki lądują w tacce (day -1)', () => {
    const st = baseState()
    st.skills[0].sched.allowedDays = [0]
    st.skills[0].sched.dailyLimit = 1 // 1h/dzień, target 2h → 1h musi do tacki
    const events = W.generateWeek(st, 0, NOW)
    const tray = events.filter((e) => e.sourceId === 'python' && e.day === -1)
    expect(tray.length).toBe(1)
  })

  it('regeneracja czyści stare sugestie, zostawia ręczne eventy', () => {
    const st = baseState()
    st.events = [
      { id: 'manual', weekId: wid, day: 3, from: '10:00', to: '11:00', sourceId: 'python', suggestion: false },
    ]
    const events = W.generateWeek(st, 0, NOW)
    expect(events.find((e) => e.id === 'manual')).toBeTruthy()
    const again = W.generateWeek({ ...st, events }, 0, NOW)
    expect(again.filter((e) => e.id === 'manual').length).toBe(1)
    // liczba sugestii nie rośnie przy regeneracji
    expect(again.filter((e) => e.suggestion).length).toBe(events.filter((e) => e.suggestion).length)
  })
})

describe('week — moveEvent (drop na siatkę)', () => {
  it('snap do 30 min, zachowuje długość, klamruje do dnia', () => {
    const events = [{ id: 'x', weekId: 'w', day: 0, from: '10:00', to: '11:30' }]
    const moved = W.moveEvent(events, 'x', 4, W.t2m('13:47'))
    expect(moved[0]).toMatchObject({ day: 4, from: '14:00', to: '15:30' })
    const clamped = W.moveEvent(events, 'x', 4, W.t2m('23:45'))
    expect(clamped[0].to).toBe('24:00')
  })
})

describe('week — część 2: edytor /praca /statystyki /earnings /merge', () => {
  const wid = W.weekId(0, NOW)
  const base = () => ({
    events: [],
    customCats: [],
    catNotes: {},
    taskChecked: {},
    config: { hourlyRate: 30, weekWork: {} },
    skills: [
      { id: 'python', name: 'Python', accent: '#38bdf8', priority: 1, phases: [{ title: 'F', tasks: ['A'] }], sched: { type: 'flex', targetHours: 2 } },
    ],
  })

  it('upsertEvent: nowy blok ręczny (suggestion=false) z etykietą zadania', () => {
    const events = W.upsertEvent(base(), wid, { id: null, day: 1, from: '10:00', to: '11:00', sourceId: 'python' })
    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({ day: 1, from: '10:00', to: '11:00', suggestion: false, label: 'Python: A' })
  })

  it('upsertEvent: edycja istniejącego zachowuje id, aktualizuje pola', () => {
    const st = base()
    st.events = [{ id: 'x', weekId: wid, day: 0, from: '08:00', to: '09:00', sourceId: 'python', suggestion: true }]
    const events = W.upsertEvent(st, wid, { id: 'x', day: 3, from: '12:00', to: '13:30', sourceId: 'python' })
    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({ id: 'x', day: 3, from: '12:00', to: '13:30', suggestion: false })
  })

  it('setWorkDay: ustawia dzień pracy + blok pracy; usuwa → czyści', () => {
    const st = base()
    const set = W.setWorkDay(st, wid, 1, { from: '08:00', to: '16:00' })
    expect(set.config.weekWork[wid][1]).toEqual({ from: '08:00', to: '16:00' })
    expect(set.events.some((e) => e.sourceType === 'work' && e.day === 1)).toBe(true)
    const cleared = W.setWorkDay({ ...st, ...set }, wid, 1, null)
    expect(cleared.config.weekWork[wid][1]).toBeUndefined()
    expect(cleared.events.some((e) => e.sourceType === 'work' && e.day === 1)).toBe(false)
  })

  it('weekEarnings: bloki pracy × hourlyRate', () => {
    const st = base()
    st.events = [
      { id: 'w', weekId: wid, day: 0, from: '08:00', to: '16:00', sourceId: 'praca', sourceType: 'work' },
      { id: 'p', weekId: wid, day: 1, from: '10:00', to: '11:00', sourceId: 'python' },
    ]
    expect(W.weekEarnings(st, wid)).toBe(8 * 30) // 8h × 30 zł, python nie liczy
  })

  it('weekStats: planned vs target dla aktywnego toru', () => {
    const st = base()
    st.events = [{ id: 'p', weekId: wid, day: 0, from: '10:00', to: '11:00', sourceId: 'python', suggestion: true }]
    const stats = W.weekStats(st, 0, NOW)
    const py = stats.find((s) => s.sk.id === 'python')
    expect(py).toMatchObject({ planned: 1, target: 2, active: true })
  })

  it('mergeAdjacent: scala przylegające bloki tej samej kategorii', () => {
    const events = [
      { id: 'a', weekId: wid, day: 0, from: '10:00', to: '11:00', sourceId: 'python', suggestion: true, completed: false, sourceType: 'skill' },
      { id: 'b', weekId: wid, day: 0, from: '11:00', to: '12:00', sourceId: 'python', suggestion: true, completed: false, sourceType: 'skill' },
      { id: 'c', weekId: wid, day: 0, from: '14:00', to: '15:00', sourceId: 'python', suggestion: true, completed: false, sourceType: 'skill' },
    ]
    const merged = W.mergeAdjacent(events, wid).filter((e) => e.day === 0)
    expect(merged).toHaveLength(2) // a+b scalone, c osobno (luka)
    expect(merged[0]).toMatchObject({ from: '10:00', to: '12:00' })
  })

  it('skillActive/phaseOf: rampa i fazy tygodnia', () => {
    expect(W.skillActive({ ramp: [{ week: 3, target: 2 }] }, 5)).toBe(true)
    expect(W.skillActive({ ramp: [{ week: 8, target: 2 }] }, 5)).toBe(false)
    expect(W.phaseOf(1)).toMatch(/Faza 0 · Start/)
    expect(W.phaseOf(4)).toMatch(/Domknięcie/)
    expect(W.phaseOf(9)).toMatch(/Faza 0 · Start/)
  })
})
