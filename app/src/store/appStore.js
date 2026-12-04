import { create } from 'zustand'
import { openStore } from '../lib/migrate.js'
import { applySchedOverrides, schedOverridesFrom } from '../lib/sched.js'
import { MERGE_SCHEMA } from './schema.js'

// Odczyt + migracja przy imporcie modułu. `save` jest przypięty do wersji
// schematu i ODMAWIA zapisu, gdy w localStorage leży stan nowszy niż ten kod
// (stara zakładka, cofnięty deploy) — patrz lib/migrate.js.
const { state: saved, save } = openStore(MERGE_SCHEMA)

function buildInitialState(saved) {
  // Po migracji nadpisania harmonogramu leżą wprost pod `skillSchedOverrides`.
  // Wyciąganie ich ze starego zapisu całej tablicy `skills` przeniosło się do
  // kroku migracji v0→v1 (store/schema.js) — tu jest już tylko odczyt.
  const skillSchedOverrides = (saved && saved.skillSchedOverrides) || {}
  return {
    // TREŚĆ skilli jest zawsze świeża z data/skills.js — nigdy z localStorage.
    // Własnością użytkownika są wyłącznie nadpisania harmonogramu (sched/load),
    // nakładane na świeżą listę. Dzięki temu zmiany treści docierają do osoby,
    // która już używała aplikacji; wcześniej zamrożona kopia wygrywała na zawsze.
    skills: applySchedOverrides(skillSchedOverrides),
    skillSchedOverrides,
    taskChecked: saved && saved.taskChecked ? saved.taskChecked : {},
    events: saved && saved.events ? saved.events : [],
    // UWAGA na nazwę: `schedOverrides` ma ZUPEŁNIE
    // INNY kształt niż `skillSchedOverrides` (klucz = data, nie id skilla).
    // Nikt go nie czyta, ale przechodzi przez zapis nietknięte.
    schedOverrides: saved && saved.schedOverrides ? saved.schedOverrides : {},
    customCats: saved && Array.isArray(saved.customCats) ? saved.customCats : [],
    catNotes: saved && saved.catNotes ? saved.catNotes : {},
    config: saved && saved.config ? saved.config : {},
    gymLog: saved && saved.gymLog ? saved.gymLog : { current: 0, ex: {} },
    body: saved && saved.body ? saved.body : { routines: {}, metrics: {} },
    ui: saved && saved.ui ? saved.ui : {},
    learn: saved && saved.learn ? saved.learn : {},
    // Historia aktywności — czyta ją sześć funkcji w lib/derive.js:66-130.
    // Jedyna nieodtwarzalna rzecz w tym store, migracje jej nie dotykają.
    activity: saved && saved.activity ? saved.activity : {},
    reviews: saved && saved.reviews ? saved.reviews : {},
  }
}

function persist(state) {
  // `skills` NIE trafia do zapisu — to treść z data/skills.js, nie dane
  // użytkownika. Zapisujemy wyłącznie różnicę (sched/load), dzięki czemu
  // plan_merge_v1 jest ~114 kB lżejszy i nie zamraża treści. Patrz lib/sched.js.
  const { setState, skills, ...rest } = state
  save({ ...rest, skillSchedOverrides: schedOverridesFrom(skills) })
}

export const useAppStore = create((set) => ({
  ...buildInitialState(saved),
  setState: (partial) => set(partial),
}))

// persystencja w subskrypcji, nie w akcji — dzięki temu zapis przez natywne
// useAppStore.setState (idiom zustand) też trafia do localStorage
useAppStore.subscribe(persist)
