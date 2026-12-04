import { describe, it, expect, beforeEach } from 'vitest'
import { exportBackup, importBackup } from './backup.js'
import { VERSION_FIELD } from './migrate.js'
import { ALL_SCHEMAS } from '../store/schema.js'
import { STORE_KEY } from '../data/constants.js'

describe('backup', () => {
  beforeEach(() => localStorage.clear())

  it('eksport pakuje store\'y w kopertę { app, exportedAt, stores }', () => {
    localStorage.setItem('plan_arcs_v1', JSON.stringify({ done: { gis: { 1: true } }, [VERSION_FIELD]: 1 }))
    const kopia = exportBackup()

    expect(kopia.app).toBe('roadplan')
    expect(new Date(kopia.exportedAt).toString()).not.toBe('Invalid Date')
    expect(kopia.stores.plan_arcs_v1).toEqual({ version: 1, state: { done: { gis: { 1: true } } } })
    // numer wersji siedzi w kopercie, nie w stanie
    expect(kopia.stores.plan_arcs_v1.state[VERSION_FIELD]).toBeUndefined()
  })

  it('eksport pomija store\'y, których nie ma w localStorage', () => {
    const kopia = exportBackup()
    expect(Object.keys(kopia.stores)).toEqual([])
  })

  it('eksport zapisu bez pola wersji oznacza go jako wersję 0', () => {
    localStorage.setItem('plan_tech_v1', JSON.stringify({ done: { qgis: { 2: true } } }))
    expect(exportBackup().stores.plan_tech_v1.version).toBe(0)
  })

  it('round-trip: eksport → czysty localStorage → import zachowuje stan', () => {
    const dane = {
      [STORE_KEY]: { taskChecked: { a: true }, activity: { '2026-07-01': 3 } },
      plan_arcs_v1: { done: { gis: { 1: true } } },
      plan_body_v1: { doses: { d3: 2000 } },
      plan_seq_v1: { checked: { 's-1': { 0: true } } },
      plan_tech_v1: { done: { qgis: { 2: true } } },
    }
    for (const [k, v] of Object.entries(dane)) {
      localStorage.setItem(k, JSON.stringify({ ...v, [VERSION_FIELD]: 1 }))
    }
    const kopia = JSON.parse(JSON.stringify(exportBackup()))

    localStorage.clear()
    const raport = importBackup(kopia)

    expect(raport.skipped).toEqual([])
    expect(raport.imported.sort()).toEqual(Object.keys(dane).sort())
    for (const [k, v] of Object.entries(dane)) {
      const { [VERSION_FIELD]: v_, ...state } = JSON.parse(localStorage.getItem(k))
      expect(state, `store ${k} nie wrócił z kopii`).toEqual(v)
    }
  })

  it('import przepuszcza stan przez TĘ SAMĄ migrację co odczyt', () => {
    // Kopia z wersji 0 pełnego stanu: import musi wykonać dokładnie
    // to, co robi start aplikacji — skasować `skills` i martwe pola, zachować
    // `activity` — a nie wgrać surowy stan obok schematu.
    const activity = { '2026-07-01': 3 }
    const kopia = {
      app: 'roadplan',
      exportedAt: new Date().toISOString(),
      stores: {
        [STORE_KEY]: {
          version: 0,
          state: { skills: [{ id: 'python' }], purpose: { x: 1 }, activity, taskChecked: { a: true } },
        },
      },
    }
    expect(importBackup(kopia).imported).toEqual([STORE_KEY])

    const zapis = JSON.parse(localStorage.getItem(STORE_KEY))
    expect(zapis[VERSION_FIELD]).toBe(1)
    expect(zapis.skills).toBeUndefined()
    expect(zapis.purpose).toBeUndefined()
    expect(zapis.activity).toEqual(activity)
    expect(zapis.taskChecked).toEqual({ a: true })
  })

  it('import NIE wgrywa store\'a nowszego niż kod', () => {
    const kopia = {
      app: 'roadplan',
      exportedAt: new Date().toISOString(),
      stores: { plan_arcs_v1: { version: 99, state: { done: { gis: { 1: true } } } } },
    }
    const raport = importBackup(kopia)
    expect(raport.imported).toEqual([])
    expect(raport.skipped).toEqual([{ key: 'plan_arcs_v1', reason: 'newer-refused' }])
    expect(localStorage.getItem('plan_arcs_v1')).toBeNull()
  })

  it('import pomija nieznane klucze zamiast je wgrywać', () => {
    const kopia = {
      app: 'roadplan',
      exportedAt: new Date().toISOString(),
      stores: { plan_obce_v1: { version: 1, state: { x: 1 } } },
    }
    expect(importBackup(kopia).skipped).toEqual([{ key: 'plan_obce_v1', reason: 'unknown' }])
    expect(localStorage.getItem('plan_obce_v1')).toBeNull()
  })

  it('obcy albo uszkodzony plik jest odrzucany w całości', () => {
    expect(() => importBackup(null)).toThrow()
    expect(() => importBackup({ app: 'cos-innego', stores: {} })).toThrow()
    expect(() => importBackup({ app: 'roadplan' })).toThrow()
    expect(localStorage.length).toBe(0)
  })

  it('każdy store ze schema.js jest objęty eksportem', () => {
    for (const desc of ALL_SCHEMAS) {
      localStorage.setItem(desc.key, JSON.stringify({ cokolwiek: true, [VERSION_FIELD]: desc.version }))
    }
    const kopia = exportBackup()
    expect(Object.keys(kopia.stores).sort()).toEqual(ALL_SCHEMAS.map((d) => d.key).sort())
  })

  it('importuje day v3 do v4 bez utraty rytmu, planu i priorytetów', () => {
    const kopia = { app: 'roadplan', exportedAt: new Date().toISOString(), stores: {
      plan_day_v1: { version: 3, state: { rhythm: { stack: 'x' }, weekendReturn: 'y', plan: { teraz: 'z' }, balancePriorities: { czytanie: 'primary' } } },
    } }
    expect(importBackup(kopia).imported).toEqual(['plan_day_v1'])
    const saved = JSON.parse(localStorage.getItem('plan_day_v1'))
    expect(saved[VERSION_FIELD]).toBe(4)
    expect(saved.rhythm.stack).toBe('x')
    expect(saved.balanceNow).toEqual({})
  })

  it('importuje training v1 do v2, mapuje stare tryby i zachowuje sesje', () => {
    const kopia = { app: 'roadplan', exportedAt: new Date().toISOString(), stores: {
      plan_training_v1: { version: 1, state: { preferences: { week: ['strength', 'cardio', 'recovery', 'strength'] }, sessions: [{ id: 'old' }] } },
    } }
    expect(importBackup(kopia).imported).toEqual(['plan_training_v1'])
    const saved = JSON.parse(localStorage.getItem('plan_training_v1'))
    expect(saved[VERSION_FIELD]).toBe(2)
    expect(saved.preferences.week).toEqual(['strength', 'mobility', 'mobility', 'strength'])
    expect(saved.preferences.cycleStart).toBe('2026-01-05')
    expect(saved.sessions).toEqual([{ id: 'old' }])
  })
})
