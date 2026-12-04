import { describe, it, expect, beforeEach, vi } from 'vitest'
import { VERSION_FIELD } from '../lib/migrate.js'

// Testy migracji idą PRZEZ localStorage: surowy string → utworzenie store'u →
// odczyt stanu i zapisu z powrotem. Test wołający `migrate()` wprost pomija
// deserializację i składanie stanu z defaultami, czyli nie sprawdza tego, co
// się realnie dzieje przy starcie aplikacji.

const STORES = [
  {
    nazwa: 'arcStore',
    key: 'plan_arcs_v1',
    modul: () => import('./arcStore.js'),
    hook: (m) => m.useArcStore,
    v0: { done: { gis: { 1: true } } },
    czytaj: (s) => s.done,
    zmien: (s) => s.toggle('python', 1),
  },
  {
    nazwa: 'techStore',
    key: 'plan_tech_v1',
    modul: () => import('./techStore.js'),
    hook: (m) => m.useTechStore,
    v0: { done: { qgis: { 2: true } } },
    czytaj: (s) => s.done,
    zmien: (s) => s.toggle('python', 1),
  },
  {
    nazwa: 'seqStore',
    key: 'plan_seq_v1',
    modul: () => import('./seqStore.js'),
    hook: (m) => m.useSeqStore,
    v0: { checked: { 's-1': { 0: true } } },
    czytaj: (s) => s.checked,
    zmien: (s) => s.toggle('s-2', 1),
  },
  {
    nazwa: 'bodyStore',
    key: 'plan_body_v1',
    modul: () => import('./bodyStore.js'),
    hook: (m) => m.useBodyStore,
    v0: { doses: { d3: 2000 }, cardio: [{ d: '2026-07-01', type: 'marsz', min: 30 }] },
    czytaj: (s) => s.doses,
    zmien: (s) => s.setDose('d3', 4000),
  },
  {
    nazwa: 'dayStore',
    key: 'plan_day_v1',
    ver: 4,
    modul: () => import('./dayStore.js'),
    hook: (m) => m.useDayStore,
    v0: { rhythm: { stack: 'Demo', balans: '', cialo: '' }, weekendReturn: '' },
    czytaj: (s) => s.rhythm,
    zmien: (s) => s.setRhythm({ balans: 'spacer' }),
  },
]

describe.each(STORES)('$nazwa — migracja $key', (cfg) => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  async function utworz() {
    return cfg.hook(await cfg.modul())
  }

  it('pusty localStorage → defaulty, zapis dostaje numer wersji', async () => {
    const store = await utworz()
    cfg.zmien(store.getState())
    expect(JSON.parse(localStorage.getItem(cfg.key))[VERSION_FIELD]).toBe(cfg.ver || 1)
  })

  it('zapis w wersji 0 (bez pola wersji) wczytuje się i dostaje wersję przy zapisie', async () => {
    localStorage.setItem(cfg.key, JSON.stringify(cfg.v0))
    const store = await utworz()
    const oczekiwane = cfg.czytaj(cfg.v0)
    expect(cfg.czytaj(store.getState())).toEqual(oczekiwane)

    cfg.zmien(store.getState())
    const raw = JSON.parse(localStorage.getItem(cfg.key))
    expect(raw[VERSION_FIELD]).toBe(cfg.ver || 1)
    // dane z wersji 0 nie znikają przy przejściu na wersję bieżącą
    for (const k of Object.keys(oczekiwane)) {
      expect(cfg.czytaj(raw), `klucz ${k} zgubiony w migracji`).toHaveProperty(k)
    }
  })

  it('zapis w wersji bieżącej wczytuje się bez zmian', async () => {
    localStorage.setItem(cfg.key, JSON.stringify({ ...cfg.v0, [VERSION_FIELD]: cfg.ver || 1 }))
    const store = await utworz()
    expect(cfg.czytaj(store.getState())).toEqual(cfg.czytaj(cfg.v0))
  })

  it('zapis NOWSZY niż kod nie zostaje nadpisany', async () => {
    const nowszy = { ...cfg.v0, poleZPrzyszlosci: { x: 1 }, [VERSION_FIELD]: 99 }
    localStorage.setItem(cfg.key, JSON.stringify(nowszy))
    const store = await utworz()
    cfg.zmien(store.getState())
    expect(JSON.parse(localStorage.getItem(cfg.key))).toEqual(nowszy)
  })

  it('uszkodzony JSON → defaulty, a zapis znów działa', async () => {
    localStorage.setItem(cfg.key, '{zepsute')
    const store = await utworz()
    cfg.zmien(store.getState())
    expect(JSON.parse(localStorage.getItem(cfg.key))[VERSION_FIELD]).toBe(cfg.ver || 1)
  })
})

describe('pathStore — migracja plan_path_v1 v1 → v2', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  async function createStore() {
    return (await import('./pathStore.js')).usePathStore
  }

  it.each([0, 1])('surowy zapis v%i przenosi done do legacyDone bez mastery', async (version) => {
    const raw = { done: { python: true, sql: false } }
    if (version === 1) raw[VERSION_FIELD] = 1
    localStorage.setItem('plan_path_v1', JSON.stringify(raw))
    const store = await createStore()
    expect(store.getState().legacyDone).toEqual({ python: true })
    expect(store.getState().statusById).toEqual({})
    store.getState().setStatus('db-erd', 'w_toku')
    expect(JSON.parse(localStorage.getItem('plan_path_v1'))).toEqual({
      statusById: { 'db-erd': 'w_toku' },
      legacyDone: { python: true },
      [VERSION_FIELD]: 2,
    })
  })

  it('wczytuje v2 i sprowadza nieznany status do do_nauki', async () => {
    localStorage.setItem('plan_path_v1', JSON.stringify({
      statusById: { 'db-erd': '???', 'gis-geodesy-crs': 'sprawdzone_zadaniem' },
      legacyDone: {},
      [VERSION_FIELD]: 2,
    }))
    const store = await createStore()
    expect(store.getState().statusById).toEqual({
      'db-erd': 'do_nauki',
      'gis-geodesy-crs': 'sprawdzone_zadaniem',
    })
  })

  it('uszkodzony JSON startuje od pustego v2', async () => {
    localStorage.setItem('plan_path_v1', '{zepsute')
    const store = await createStore()
    expect(store.getState().statusById).toEqual({})
    store.getState().setStatus('db-erd', 'w_toku')
    expect(JSON.parse(localStorage.getItem('plan_path_v1'))[VERSION_FIELD]).toBe(2)
  })

  it('odmawia nadpisania zapisu z przyszłej wersji', async () => {
    const future = { statusById: { future: 'new' }, pole: true, [VERSION_FIELD]: 99 }
    localStorage.setItem('plan_path_v1', JSON.stringify(future))
    const store = await createStore()
    expect(store.getState().statusById).toEqual({})
    store.getState().setStatus('db-erd', 'w_toku')
    expect(JSON.parse(localStorage.getItem('plan_path_v1'))).toEqual(future)
  })
})
