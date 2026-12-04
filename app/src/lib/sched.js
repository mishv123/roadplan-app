// Edycja harmonogramów torów jako czyste funkcje.
// Model React: state.skills jest źródłem prawdy po materializacji (fallback SKILLS gdy pusto);
// edytujemy skille wprost, reset przywraca z domyślnych SKILLS.

import { SKILLS } from '../data/skills.js'

const DEFAULT_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]))

// Efektywna lista skilli: persystowane albo domyślne SKILLS.
export function effectiveSkills(skills) {
  return skills && skills.length ? skills : SKILLS
}

// Tory, które można harmonogramować (nie „manual").
export function schedulableSkills(skills) {
  return effectiveSkills(skills).filter((s) => s.sched && s.sched.type !== 'manual')
}

export function hasRamp(skill) {
  return Array.isArray(skill.ramp) && skill.ramp.length > 0
}

// Draft edytora z aktualnego skilla (kopia, bez mutacji).
export function schedDraftFrom(skill, catNote) {
  const sc = skill.sched || {}
  return {
    type: sc.type || 'flex',
    targetHours: sc.targetHours ?? 0,
    blockSize: sc.blockSize ?? 1,
    dailyLimit: sc.dailyLimit ?? '',
    load: skill.load || 'light',
    allowedDays: (sc.allowedDays || [0, 1, 2, 3, 4, 5, 6]).slice(),
    windows: (sc.windows || []).map((w) => ({ ...w })),
    slots: (sc.slots || []).map((s) => ({ ...s })),
    note: catNote || '',
  }
}

// Zapisz draft → nowa lista skilli (materializuje SKILLS gdy store pusty).
export function applySchedDraft(skills, skillId, draft) {
  return effectiveSkills(skills).map((s) => {
    if (s.id !== skillId) return s
    const sched = { ...s.sched, type: draft.type }
    if (draft.type === 'fixed') {
      sched.slots = draft.slots.map((x) => ({ ...x }))
      delete sched.windows
    } else {
      sched.targetHours = draft.targetHours
      sched.blockSize = draft.blockSize
      sched.allowedDays = draft.allowedDays.slice().sort((a, b) => a - b)
      sched.windows = draft.windows.map((w) => ({ ...w }))
      if (draft.dailyLimit === '' || draft.dailyLimit == null) delete sched.dailyLimit
      else sched.dailyLimit = Number(draft.dailyLimit)
      delete sched.slots
    }
    return { ...s, sched, load: draft.load }
  })
}

// --- Nadpisania harmonogramu jako jedyna własność użytkownika -----------------
//
// Wcześniej persystowaliśmy CAŁĄ listę skilli (patrz nagłówek pliku: „override
// jest wypieczony"). To działało, dopóki treść była statyczna — ale oznaczało,
// że po pierwszym zapisie zamrożona kopia z localStorage na zawsze wygrywała
// ze świeżym `data/skills.js`, więc żadna zmiana treści nie docierała do
// użytkownika. Od 2026-08-02 jest odwrotnie: treść zawsze świeża z SKILLS,
// a persystujemy wyłącznie to, co użytkownik faktycznie zmienił — `sched`
// i `load` per skill.

const sameJson = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

// Lista skilli → mapa nadpisań {skillId: {sched?, load?}}. Skille nieznane
// w SKILLS są pomijane: źródłem prawdy dla treści jest plik danych.
export function schedOverridesFrom(skills) {
  const out = {}
  for (const s of skills || []) {
    const def = DEFAULT_BY_ID[s.id]
    if (!def) continue
    const o = {}
    // Brak pola w zapisie = brak nadpisania. Bez tego warunku częściowy wpis
    // (np. `{id:'python', priority:4}` bez pól harmonogramu) wyzerowałby harmonogram,
    // bo `undefined` różni się od domyślnego i wyglądałby jak świadoma zmiana.
    if (s.sched !== undefined && !sameJson(s.sched, def.sched)) o.sched = s.sched
    if (s.load !== undefined && s.load !== def.load) o.load = s.load
    if (Object.keys(o).length) out[s.id] = o
  }
  return out
}

// Mapa nadpisań → efektywna lista skilli zbudowana na świeżym SKILLS.
export function applySchedOverrides(overrides) {
  if (!overrides || !Object.keys(overrides).length) return SKILLS
  return SKILLS.map((s) => (overrides[s.id] ? { ...s, ...overrides[s.id] } : s))
}

// Reset toru do domyślnego SKILLS (sched + load + ramp).
export function resetSchedForSkill(skills, skillId) {
  const def = DEFAULT_BY_ID[skillId]
  if (!def) return effectiveSkills(skills)
  return effectiveSkills(skills).map((s) =>
    s.id === skillId
      ? {
          ...s,
          sched: JSON.parse(JSON.stringify(def.sched)),
          load: def.load,
          ramp: def.ramp ? JSON.parse(JSON.stringify(def.ramp)) : undefined,
        }
      : s,
  )
}

// Czy tor odbiega od domyślnego (pokazuje przycisk „Reset").
export function isSchedModified(skills, skillId) {
  const def = DEFAULT_BY_ID[skillId]
  if (!def) return false
  const cur = effectiveSkills(skills).find((s) => s.id === skillId)
  if (!cur) return false
  return JSON.stringify(cur.sched) !== JSON.stringify(def.sched) || (cur.load || null) !== (def.load || null)
}

// Notatka toru w planerze (catNotes[id]) — pusta czyści wpis.
export function setCatNote(catNotes, skillId, note) {
  const next = { ...(catNotes || {}) }
  const v = (note || '').trim()
  if (v) next[skillId] = v
  else delete next[skillId]
  return next
}
