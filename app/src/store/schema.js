// Jedno źródło prawdy o wersji schematu i krokach migracji każdego store'u.
//
// Osobny plik, bo czytają go DWA miejsca: store przy starcie i lib/backup.js
// przy imporcie kopii. Gdyby import miał własną definicję schematu, po roku
// byłyby dwie — i tylko jedna aktualna.
//
// Wersja jest PER STORE. Store'y zmieniają kształt niezależnie, więc wspólny
// licznik zmuszałby cztery pozostałe do pustych migracji przy każdej zmianie
// piątego.
import { STORE_KEY } from '../data/constants.js'
import { BALANCE_DEFAULT_PRIORITIES } from '../data/balanceAreas.js'
import { schedOverridesFrom } from '../lib/sched.js'

// v0 = każdy zapis sprzed wprowadzenia migracji: płaski obiekt bez pola wersji.

function mergeToV1(s) {
  // `skills` to treść z data/skills.js, nie własność użytkownika — do zapisu
  // wraca sama różnica harmonogramu. Wyciągamy ją ZANIM tablica wyleci, bo
  // stary zapis (sprzed 2026-08-02) trzymał nadpisania sched/load wyłącznie
  // wewnątrz niej.
  //
  // purpose / intentions / celebrated: zero konsumentów w views/ i lib/
  // (grep 2026-08-23) — martwy balast bez konsumentów.
  const { skills, purpose, intentions, celebrated, ...rest } = s
  const own = rest.skillSchedOverrides
  return {
    ...rest,
    skillSchedOverrides:
      own && Object.keys(own).length ? own : schedOverridesFrom(skills),
  }
}

export const MERGE_SCHEMA = {
  key: STORE_KEY,
  version: 1,
  steps: [{ to: 1, fn: mergeToV1 }],
}

// Pozostałe cztery store'y nie zmieniły KSZTAŁTU stanu — v0 → v1 dokłada samą
// kopertę wersji, więc krok jest tożsamościowy. Jest tu mimo to wypisany
// jawnie: dzięki temu następna zmiana schematu dopisuje `{ to: 2, fn }` obok,
// zamiast zaczynać kaskadę od zera.
const bezZmianyKsztaltu = [{ to: 1, fn: (s) => s }]

export const ARCS_SCHEMA = { key: 'plan_arcs_v1', version: 1, steps: bezZmianyKsztaltu }
export const BODY_SCHEMA = { key: 'plan_body_v1', version: 1, steps: bezZmianyKsztaltu }
export const SEQ_SCHEMA = { key: 'plan_seq_v1', version: 1, steps: bezZmianyKsztaltu }
export const TECH_SCHEMA = { key: 'plan_tech_v1', version: 1, steps: bezZmianyKsztaltu }
function dayToV2(prev) {
  const plan = (prev && prev.plan) || {}
  return { ...prev, plan: { teraz: '', dalej: '', zrobione: '', ...plan } }
}

function dayToV3(prev) {
  return {
    ...prev,
    balancePriorities: { ...BALANCE_DEFAULT_PRIORITIES, ...((prev && prev.balancePriorities) || {}) },
  }
}

function dayToV4(prev) {
  return { ...prev, balanceNow: { ...((prev && prev.balanceNow) || {}) } }
}

export const DAY_SCHEMA = { key: 'plan_day_v1', version: 4, steps: [{ to: 1, fn: (st) => st }, { to: 2, fn: dayToV2 }, { to: 3, fn: dayToV3 }, { to: 4, fn: dayToV4 }] }

export const PATH_STATUS_VALUES = ['do_nauki', 'w_toku', 'sprawdzone_zadaniem']

export function pathToV2(prev) {
  const state = prev && typeof prev === 'object' ? prev : {}
  const legacyDone = { ...((state && state.legacyDone) || {}) }
  for (const [id, checked] of Object.entries((state && state.done) || {})) {
    if (checked === true) legacyDone[id] = true
  }
  const statusById = Object.fromEntries(
    Object.entries((state && state.statusById) || {}).map(([id, status]) => [
      id,
      PATH_STATUS_VALUES.includes(status) ? status : 'do_nauki',
    ]),
  )
  return { statusById, legacyDone }
}

export const PATH_SCHEMA = {
  key: 'plan_path_v1',
  version: 2,
  steps: [{ to: 1, fn: (state) => state }, { to: 2, fn: pathToV2 }],
}
export const WEEK_SCHEMA = { key: 'plan_week_v1', version: 1, steps: bezZmianyKsztaltu }
function trainingToV2(prev) {
  const state = prev && typeof prev === 'object' ? prev : {}
  const preferences = state.preferences && typeof state.preferences === 'object' ? state.preferences : {}
  const legacyWeek = Array.isArray(preferences.week) ? preferences.week : null
  const mappedWeek = legacyWeek?.map((mode) => mode === 'strength' ? 'strength' : 'mobility') || null
  return {
    ...state,
    preferences: {
      ...preferences,
      week: mappedWeek,
      cycleStart: preferences.cycleStart || '2026-01-05',
    },
  }
}

export const TRAINING_SCHEMA = { key: 'plan_training_v1', version: 2, steps: [{ to: 1, fn: (st) => st }, { to: 2, fn: trainingToV2 }] }

// Kolejność bez znaczenia — każdy store migruje się niezależnie.
export const ALL_SCHEMAS = [
  MERGE_SCHEMA,
  ARCS_SCHEMA,
  BODY_SCHEMA,
  SEQ_SCHEMA,
  TECH_SCHEMA,
  DAY_SCHEMA,
  PATH_SCHEMA,
  WEEK_SCHEMA,
  TRAINING_SCHEMA,
]
