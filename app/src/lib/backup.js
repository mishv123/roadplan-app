// Eksport i import kopii zapasowej całego stanu aplikacji.
//
// Eviction localStorage jest ATOMOWA DLA CAŁEGO ORIGINU — nie ma scenariusza
// „stracę tylko log siłowni". Plik JSON jest jedyną rzeczą, która to przeżyje.
//
// Import przepuszcza każdy store przez TĘ SAMĄ funkcję `runMigrations` i te
// same kroki ze `store/schema.js`, których używa odczyt przy starcie. Osobna
// ścieżka importu oznaczałaby dwie definicje schematu, z których po roku tylko
// jedna byłaby aktualna.
import { runMigrations, splitVersion, writeStore, VERSION_FIELD } from './migrate.js'
import { ALL_SCHEMAS } from '../store/schema.js'

const APP = 'roadplan'

// Eksport bierze stan TAKI, JAKI LEŻY NA DYSKU — razem z jego wersją, bez
// migrowania. Migracja należy do importu; kopia ma być wiernym zrzutem.
export function exportBackup(storage = localStorage) {
  const stores = {}
  for (const desc of ALL_SCHEMAS) {
    let record = null
    try {
      const raw = storage.getItem(desc.key)
      record = raw ? JSON.parse(raw) : null
    } catch {
      record = null // uszkodzony zapis nie blokuje eksportu reszty
    }
    const split = splitVersion(record)
    if (!split) continue
    stores[desc.key] = { version: split.version, state: split.state }
  }
  return { app: APP, exportedAt: new Date().toISOString(), stores }
}

// -> { imported: [klucz], skipped: [{ key, reason }] }
// reason: 'unknown' | 'newer-refused' | 'malformed'
export function importBackup(data, storage = localStorage) {
  if (!data || typeof data !== 'object' || data.app !== APP || !data.stores) {
    // Odrzucenie w całości, przed jakimkolwiek zapisem — połowicznie wgrana
    // kopia jest gorsza niż brak kopii.
    throw new Error('Nieznany format kopii zapasowej')
  }

  const imported = []
  const skipped = []

  for (const [key, wpis] of Object.entries(data.stores)) {
    const desc = ALL_SCHEMAS.find((d) => d.key === key)
    if (!desc) {
      skipped.push({ key, reason: 'unknown' })
      continue
    }
    if (!wpis || typeof wpis !== 'object' || !wpis.state) {
      skipped.push({ key, reason: 'malformed' })
      continue
    }

    const from = typeof wpis.version === 'number' ? wpis.version : 0
    const { state, status } = runMigrations(wpis.state, from, desc.version, desc.steps)
    if (status !== 'ok') {
      // Kopia z nowszej wersji aplikacji: ten kod nie wie, co zrobić z jej
      // polami, więc ich nie okalecza.
      skipped.push({ key, reason: status })
      continue
    }

    const { [VERSION_FIELD]: _, ...czysty } = state
    writeStore(desc, czysty, storage)
    imported.push(key)
  }

  return { imported, skipped }
}
