// Wspólny kontrakt migracji stanu persystowanego w localStorage.
//
// KSZTAŁT ZAPISU: płaski obiekt stanu + jedno dodatkowe pole `__v` z numerem
// wersji schematu. Rekord bez `__v` to wersja 0 — czyli każdy zapis zrobiony
// przez aplikację przed wprowadzeniem migracji. Płaskość jest celowa: zapisy
// użytkowników sprzed tej zmiany zostają czytelne bez rozpakowywania koperty.

export const VERSION_FIELD = '__v'

// runMigrations(persisted, fromVersion, currentVersion, steps) -> { state, status }
// status: 'ok' | 'fresh' | 'newer-refused'
// steps: [{ to: 2, fn: (s) => s }, { to: 3, fn: (s) => s }]
export function runMigrations(persisted, fromVersion, currentVersion, steps) {
  if (persisted === null || persisted === undefined) {
    return { state: persisted ?? null, status: 'fresh' }
  }

  // PRZED kaskadą. Zapis nowszy niż kod powstaje przy starej otwartej zakładce
  // albo cofniętym deployu. Puszczenie go dalej wygląda niegroźnie, ale każdy
  // czytnik stanu bierze tylko pola, które zna — i zapisuje z powrotem stan
  // okrojony o wszystko, czego ta wersja kodu jeszcze nie rozumie. Dane znikają
  // bezgłośnie.
  if (fromVersion > currentVersion) {
    return { state: persisted, status: 'newer-refused' }
  }

  // Pętla, nigdy `switch`. `switch` bez fallthrough wykonuje wyłącznie gałąź
  // odpowiadającą wersji wejściowej, więc zapis z wersji 0 przy trzech krokach
  // dostaje tylko pierwszy z nich i zostaje połamany w połowie drogi.
  let state = persisted
  for (const step of steps || []) {
    if (fromVersion < step.to) state = step.fn(state)
  }
  return { state, status: 'ok' }
}

// Rekord z localStorage → { version, state }. `null` gdy to nie jest obiekt
// (uszkodzony zapis, tablica, string) — wtedy traktujemy go jak brak zapisu.
export function splitVersion(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null
  const { [VERSION_FIELD]: v, ...state } = record
  return { version: typeof v === 'number' ? v : 0, state }
}

// Zapis stanu pod kopertą wersji. Jedyne miejsce, które dokleja `__v` i łyka
// QuotaExceededError — dzięki temu odczyt store'u i import kopii zapasowej
// kładą na dysk dokładnie ten sam kształt.
export function writeStore(desc, data, storage = localStorage) {
  try {
    storage.setItem(desc.key, JSON.stringify({ ...data, [VERSION_FIELD]: desc.version }))
  } catch {
    // localStorage pełny/niedostępny (QuotaExceededError) — ciche pominięcie,
    // zustand nie ma tu własnej obsługi, a wyjątek w subskrypcji ubija render.
  }
}

// Otwiera store: czyta, migruje i oddaje zapisywacz przypięty do tej samej
// wersji i tego samego klucza. Jedno miejsce na kopertę wersji, jedno na
// obsługę QuotaExceededError — inaczej pięć store'ów rozjeżdża się po roku.
//
// desc: { key, version, steps }
export function openStore(desc, storage = localStorage) {
  const { key, version, steps } = desc

  let record = null
  try {
    const raw = storage.getItem(key)
    record = raw ? JSON.parse(raw) : null
  } catch {
    record = null // uszkodzony JSON albo brak dostępu do storage
  }

  const split = splitVersion(record)
  const { state, status } = split
    ? runMigrations(split.state, split.version, version, steps)
    : { state: null, status: 'fresh' }

  function save(data) {
    // Zapis odmówiony: na dysku leży stan nowszy niż ten kod. Nadpisanie go
    // tym, co ta wersja umie zserializować, jest kasowaniem danych.
    if (status === 'newer-refused') return
    writeStore(desc, data, storage)
  }

  return { state, status, save }
}

// Wariant otwarcia dla NOWYCH kluczy (plan_week_v1): zapis nowszy niż kod
// (cofnięty build, starsza zakładka) ląduje jako surowy string pod
// `<klucz>.bak.v<n>`, a store startuje od defaultów — zgodnie z Gotchą 10.
// Różnica względem openStore: zapis NIE zamarza (oryginał leży w backupie),
// więc praca toczy się od razu na świeżym stanie z bieżącą wersją.
// Stare store'y zostają na openStore (strategia refuse + testy migracje.*).
export const BACKUP_SUFFIX = '.bak.v'

export function backupKeyFor(key, version) {
  return `${key}${BACKUP_SUFFIX}${version}`
}

export function openStoreFresh(desc, storage = localStorage) {
  const { key, version, steps } = desc

  let raw = null
  try {
    raw = storage.getItem(key)
  } catch {
    raw = null
  }

  let record = null
  try {
    record = raw ? JSON.parse(raw) : null
  } catch {
    record = null // uszkodzony JSON albo brak dostępu do storage
  }

  const split = splitVersion(record)
  const save = (data) => writeStore(desc, data, storage)
  if (!split) return { state: null, status: 'fresh', save }

  if (split.version > version) {
    try {
      storage.setItem(backupKeyFor(key, split.version), raw)
    } catch {
      // backup nie może uwalić startu (QuotaExceededError)
    }
    return { state: null, status: 'newer-backed-up', save }
  }

  const { state, status } = runMigrations(split.state, split.version, version, steps)
  return { state, status, save }
}
