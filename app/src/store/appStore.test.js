import { describe, it, expect, beforeEach, vi } from 'vitest'
import { STORE_KEY } from '../data/constants.js'
import { SKILLS } from '../data/skills.js'
import { VERSION_FIELD } from '../lib/migrate.js'

describe('appStore', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('initializes with defaults when localStorage is empty', async () => {
    const { useAppStore } = await import('./appStore.js')
    const state = useAppStore.getState()
    expect(state.skills).toEqual(SKILLS) // seed domyślnych gdy brak zapisu
    expect(state.taskChecked).toEqual({})
    expect(state.config.weeklyGoalDays).toBeUndefined() // brak configu = pusty obiekt, patrz Step 5
  })

  it('merges existing localStorage data on init (migracja starego zapisu)', async () => {
    const oldShape = {
      skills: [{ id: 'python', priority: 4 }],
      taskChecked: { 'python|t1': true },
      config: { workDays: [0, 1, 2, 3, 4] },
    }
    localStorage.setItem(STORE_KEY, JSON.stringify(oldShape))
    const { useAppStore } = await import('./appStore.js')
    const state = useAppStore.getState()
    // Dane użytkownika wracają z zapisu…
    expect(state.taskChecked).toEqual(oldShape.taskChecked)
    expect(state.config).toEqual(oldShape.config)
    // …ale TREŚĆ skilli przychodzi ze świeżego data/skills.js, nie z localStorage.
    // Zapisane `priority: 4` jest ignorowane — inaczej zamrożona kopia blokowałaby
    // każdą przyszłą zmianę treści (patrz lib/sched.js).
    expect(state.skills).toEqual(SKILLS)
    // pola nieobecne w starym zapisie dostają defaulty, nie znikają
    expect(state.gymLog).toEqual({ current: 0, ex: {} })
  })

  it('treść skilli aktualizuje się z data/skills.js, a nadpisania harmonogramu przeżywają', async () => {
    const target = SKILLS.find((s) => s.sched && s.sched.type === 'flex')
    const custom = { ...target.sched, targetHours: (target.sched.targetHours ?? 0) + 7 }
    // Stary zapis: cała lista skilli, z jednym zmienionym harmonogramem
    // i podmienioną treścią (tak wyglądał fork sprzed 2026-08-02).
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({
        skills: SKILLS.map((s) =>
          s.id === target.id ? { ...s, sched: custom, name: 'NIEAKTUALNA NAZWA' } : s,
        ),
      }),
    )
    const { useAppStore } = await import('./appStore.js')
    const got = useAppStore.getState().skills.find((s) => s.id === target.id)

    expect(got.sched.targetHours).toBe(custom.targetHours) // nadpisanie użytkownika przeżyło
    expect(got.name).toBe(target.name) // treść wzięta ze świeżego pliku, nie z zapisu

    // …i po zapisie w localStorage leży sama różnica, nie kopia treści
    useAppStore.getState().setState({ taskChecked: { x: true } })
    const raw = JSON.parse(localStorage.getItem(STORE_KEY))
    expect(raw.skills).toBeUndefined()
    expect(raw.skillSchedOverrides[target.id].sched.targetHours).toBe(custom.targetHours)
  })

  it('persists to localStorage under STORE_KEY on state change', async () => {
    const { useAppStore } = await import('./appStore.js')
    useAppStore.getState().setState({ taskChecked: { foo: true } })
    const raw = JSON.parse(localStorage.getItem(STORE_KEY))
    expect(raw.taskChecked).toEqual({ foo: true })
  })

  it('nie gubi nietkniętych pól zapisu (round-trip pełnego stanu)', async () => {
    const fullOldState = {
      skills: [{ id: 'python', priority: 4 }],
      taskChecked: { 'python|t1': true },
      events: [{ id: 'e1', title: 'wizyta' }],
      schedOverrides: { '2026-07-01': { python: 'x' } },
      customCats: [{ id: 'c1', name: 'własna' }],
      catNotes: { c1: 'notatka' },
      config: { workDays: [0, 1, 2, 3, 4] },
      gymLog: { current: 2, ex: { squat: [5, 5, 5] } },
      body: { routines: { mobilnosc: true }, metrics: { weight: 80 } },
      ui: { view: 'tydzien' },
      learn: { python: { ladder: 2 } },
      activity: { '2026-07-01': 3 },
      reviews: { 'w-27': 'ok' },
      purpose: { python: 'po co' },
      intentions: { i1: 'zamiar' },
      celebrated: { python: true },
    }
    localStorage.setItem(STORE_KEY, JSON.stringify(fullOldState))
    const { useAppStore } = await import('./appStore.js')
    useAppStore.getState().setState({ taskChecked: { x: true } })
    const raw = JSON.parse(localStorage.getItem(STORE_KEY))
    // Pola świadomie USUWANE, nie „zgubione": `skills` to treść z pliku danych
    // (od 2026-08-02, zastąpione przez `skillSchedOverrides`), a purpose /
    // intentions /celebrated nie mają w repo ani jednego konsumenta — kasuje
    // je migracja v0→v1.
    const USUNIETE = ['skills', 'purpose', 'intentions', 'celebrated']
    for (const key of Object.keys(fullOldState)) {
      if (key === 'taskChecked') continue
      if (USUNIETE.includes(key)) continue
      expect(raw[key], `pole ${key} zgubione przy round-tripie`).toEqual(fullOldState[key])
    }
    for (const key of USUNIETE) {
      expect(raw[key], `martwe pole ${key} miało zniknąć w migracji`).toBeUndefined()
    }
    expect(raw.taskChecked).toEqual({ x: true })
    expect(raw.setState).toBeUndefined()
    expect(raw.skills, 'treść skilli nie może trafiać do localStorage').toBeUndefined()
    // martwe pole `schedOverrides` (klucz = data) przechodzi nietknięte
    // i NIE jest mylone z nowym `skillSchedOverrides` (klucz = id skilla)
    expect(raw.schedOverrides).toEqual(fullOldState.schedOverrides)
  })

  it('persystuje też zapisy przez natywne zustandowe useAppStore.setState', async () => {
    const { useAppStore } = await import('./appStore.js')
    useAppStore.setState({ taskChecked: { viaNative: true } })
    const raw = JSON.parse(localStorage.getItem(STORE_KEY))
    expect(raw).not.toBeNull()
    expect(raw.taskChecked).toEqual({ viaNative: true })
  })

  it('wraca do defaultów przy uszkodzonym JSON w localStorage', async () => {
    localStorage.setItem(STORE_KEY, '{nie json')
    const { useAppStore } = await import('./appStore.js')
    expect(useAppStore.getState().skills).toEqual(SKILLS) // uszkodzony JSON → defaulty (seed SKILLS)
    expect(useAppStore.getState().gymLog).toEqual({ current: 0, ex: {} })
  })
})

describe('appStore — migracja plan_merge_v1', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('zapis w wersji 0 z tablicą skills nie wraca do localStorage ze skillami', async () => {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ skills: SKILLS, taskChecked: { a: true } }),
    )
    const { useAppStore } = await import('./appStore.js')
    expect(useAppStore.getState().skills).toEqual(SKILLS) // treść z data/skills.js
    useAppStore.getState().setState({ taskChecked: { b: true } })
    expect(JSON.parse(localStorage.getItem(STORE_KEY)).skills).toBeUndefined()
  })

  it('activity przechodzi migrację v0→v1 NIETKNIĘTE', async () => {
    // Sześć funkcji w lib/derive.js:66-130 czyta tę mapę. Skasowanie jej jest
    // nieodwracalne — to jedyna historia aktywności, jaką aplikacja trzyma.
    const activity = { '2026-07-01': 3, '2026-07-02': 1, '2026-08-19': 5 }
    localStorage.setItem(STORE_KEY, JSON.stringify({ activity, skills: SKILLS }))
    const { useAppStore } = await import('./appStore.js')
    expect(useAppStore.getState().activity).toEqual(activity)
    useAppStore.getState().setState({ taskChecked: { x: true } })
    expect(JSON.parse(localStorage.getItem(STORE_KEY)).activity).toEqual(activity)
  })

  it('migracja v0→v1 kasuje martwe purpose/intentions/celebrated', async () => {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({
        purpose: { python: 'po co' },
        intentions: { i1: 'zamiar' },
        celebrated: { python: true },
        learn: { python: { ladder: 2 } },
      }),
    )
    const { useAppStore } = await import('./appStore.js')
    const state = useAppStore.getState()
    expect(state.purpose).toBeUndefined()
    expect(state.intentions).toBeUndefined()
    expect(state.celebrated).toBeUndefined()
    expect(state.learn).toEqual({ python: { ladder: 2 } }) // żywe pole zostaje
  })

  it('zapis dostaje numer wersji schematu', async () => {
    const { useAppStore } = await import('./appStore.js')
    useAppStore.getState().setState({ taskChecked: { x: true } })
    expect(JSON.parse(localStorage.getItem(STORE_KEY))[VERSION_FIELD]).toBe(1)
  })

  it('zapis w wersji bieżącej nie jest ponownie migrowany', async () => {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ taskChecked: { a: true }, [VERSION_FIELD]: 1 }),
    )
    const { useAppStore } = await import('./appStore.js')
    expect(useAppStore.getState().taskChecked).toEqual({ a: true })
  })

  it('zapis NOWSZY niż kod nie zostaje nadpisany', async () => {
    const nowszy = {
      taskChecked: { a: true },
      poleZPrzyszlosci: { plan: 'nie zgub mnie' },
      [VERSION_FIELD]: 99,
    }
    localStorage.setItem(STORE_KEY, JSON.stringify(nowszy))
    const { useAppStore } = await import('./appStore.js')
    useAppStore.getState().setState({ taskChecked: { b: true } })
    expect(JSON.parse(localStorage.getItem(STORE_KEY))).toEqual(nowszy)
  })
})
