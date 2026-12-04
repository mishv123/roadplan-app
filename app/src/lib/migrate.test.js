import { describe, it, expect, beforeEach } from 'vitest'
import { runMigrations, splitVersion, openStore, openStoreFresh, backupKeyFor, VERSION_FIELD } from './migrate.js'

const STEPS = [
  { to: 1, fn: (s) => ({ ...s, a: 1 }) },
  { to: 2, fn: (s) => ({ ...s, b: 2 }) },
  { to: 3, fn: (s) => ({ ...s, c: 3 }) },
]

describe('runMigrations', () => {
  it('z wersji 0 przechodzi CAŁĄ kaskadę, nie tylko ostatni skok', () => {
    const { state, status } = runMigrations({ x: true }, 0, 3, STEPS)
    expect(status).toBe('ok')
    // gdyby kaskada była `switchem` z jednym `case`, zostałoby samo `c`
    expect(state).toEqual({ x: true, a: 1, b: 2, c: 3 })
  })

  it('z wersji pośredniej robi tylko brakujące kroki', () => {
    const { state, status } = runMigrations({ x: true }, 1, 3, STEPS)
    expect(status).toBe('ok')
    expect(state.a).toBeUndefined()
    expect(state.b).toBe(2)
    expect(state.c).toBe(3)
  })

  it('z wersji bieżącej zwraca stan bez zmian', () => {
    const persisted = { x: true }
    const { state, status } = runMigrations(persisted, 3, 3, STEPS)
    expect(status).toBe('ok')
    expect(state).toBe(persisted)
  })

  it('zapis NOWSZY niż kod → newer-refused, stan nietknięty', () => {
    // Stara zakładka albo cofnięty deploy. Przepuszczenie takiego stanu przez
    // kaskadę i zapis z powrotem obcina pola, których ten kod jeszcze nie zna.
    const persisted = { x: true, poleZPrzyszlosci: 'nie zgub mnie' }
    const { state, status } = runMigrations(persisted, 9, 3, STEPS)
    expect(status).toBe('newer-refused')
    expect(state).toBe(persisted)
    expect(state.a).toBeUndefined()
  })

  it('brak zapisu → fresh', () => {
    expect(runMigrations(null, 0, 3, STEPS).status).toBe('fresh')
    expect(runMigrations(undefined, 0, 3, STEPS).status).toBe('fresh')
  })

  it('brak kroków nie wywala kaskady', () => {
    expect(runMigrations({ x: 1 }, 0, 1).state).toEqual({ x: 1 })
  })
})

describe('splitVersion', () => {
  it('rekord bez pola wersji to wersja 0 (zapis sprzed migracji)', () => {
    expect(splitVersion({ done: { a: true } })).toEqual({ version: 0, state: { done: { a: true } } })
  })

  it('wyciąga wersję i zdejmuje ją ze stanu', () => {
    expect(splitVersion({ done: {}, [VERSION_FIELD]: 2 })).toEqual({ version: 2, state: { done: {} } })
  })

  it('nie-obiekt → null', () => {
    expect(splitVersion(null)).toBeNull()
    expect(splitVersion('tekst')).toBeNull()
    expect(splitVersion([1, 2])).toBeNull()
  })
})

describe('openStore', () => {
  const KEY = 'test_store_v1'
  const DESC = { key: KEY, version: 2, steps: [{ to: 2, fn: (s) => ({ ...s, migrowane: true }) }] }

  beforeEach(() => localStorage.clear())

  it('pusty localStorage → status fresh, state null', () => {
    const { state, status } = openStore(DESC)
    expect(status).toBe('fresh')
    expect(state).toBeNull()
  })

  it('zapis w wersji 0 przechodzi migrację', () => {
    localStorage.setItem(KEY, JSON.stringify({ done: { a: true } }))
    const { state, status } = openStore(DESC)
    expect(status).toBe('ok')
    expect(state).toEqual({ done: { a: true }, migrowane: true })
  })

  it('zapis w wersji bieżącej nie jest ruszany', () => {
    localStorage.setItem(KEY, JSON.stringify({ done: { a: true }, [VERSION_FIELD]: 2 }))
    const { state, status } = openStore(DESC)
    expect(status).toBe('ok')
    expect(state.migrowane).toBeUndefined()
  })

  it('save dokleja numer wersji do zapisu', () => {
    const { save } = openStore(DESC)
    save({ done: { a: true } })
    expect(JSON.parse(localStorage.getItem(KEY))).toEqual({ done: { a: true }, [VERSION_FIELD]: 2 })
  })

  it('przy newer-refused save NIE nadpisuje nowszego zapisu', () => {
    const nowszy = { done: { a: true }, poleZPrzyszlosci: 1, [VERSION_FIELD]: 9 }
    localStorage.setItem(KEY, JSON.stringify(nowszy))
    const { state, status, save } = openStore(DESC)
    expect(status).toBe('newer-refused')
    expect(state.poleZPrzyszlosci).toBe(1)
    save({ done: {} })
    expect(JSON.parse(localStorage.getItem(KEY))).toEqual(nowszy)
  })

  it('uszkodzony JSON → fresh, a zapis znów działa', () => {
    localStorage.setItem(KEY, '{zepsute')
    const { state, status, save } = openStore(DESC)
    expect(status).toBe('fresh')
    expect(state).toBeNull()
    save({ done: {} })
    expect(JSON.parse(localStorage.getItem(KEY))[VERSION_FIELD]).toBe(2)
  })

  it('QuotaExceededError przy zapisie nie wywala aplikacji', () => {
    const { save } = openStore(DESC)
    const orig = localStorage.setItem
    localStorage.setItem = () => {
      throw new DOMException('pełno', 'QuotaExceededError')
    }
    expect(() => save({ done: {} })).not.toThrow()
    localStorage.setItem = orig
  })
})

describe('openStoreFresh (nowe klucze)', () => {
  const KEY = 'test_fresh_v1'
  const DESC = { key: KEY, version: 1, steps: [{ to: 1, fn: (s) => s }] }

  beforeEach(() => localStorage.clear())

  it('pusty localStorage → fresh, state null', () => {
    const { state, status } = openStoreFresh(DESC)
    expect(status).toBe('fresh')
    expect(state).toBeNull()
  })

  it('zapis nowszy niż kod → backup surowego stringa + defaulty, zapis działa', () => {
    const nowszy = JSON.stringify({ weeks: { x: 1 }, [VERSION_FIELD]: 7 })
    localStorage.setItem(KEY, nowszy)
    const { state, status, save } = openStoreFresh(DESC)
    expect(status).toBe('newer-backed-up')
    expect(state).toBeNull()
    expect(localStorage.getItem(backupKeyFor(KEY, 7))).toBe(nowszy)
    save({ weeks: {} })
    expect(JSON.parse(localStorage.getItem(KEY))[VERSION_FIELD]).toBe(1)
  })
})
