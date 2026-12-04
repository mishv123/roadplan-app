// Kompendium kategorii — wykład otwierany ze ścieżki.
//
// Zdania o narzędziach niosą pole `zrodla`. Zdania pedagogiczne —
// pola `hook`, metafory, pointy — są autorskie i celowo nie mają identyfikatorów.
//
// Kategorie bez wpisu nie renderują nic. Blok bez danych też znika.

import { DEVTOOLS } from './compendium/devtools.js'
import { GIS } from './compendium/gis.js'
import { PYTHON } from './compendium/python.js'
import { SQL } from './compendium/sql.js'

export { ZRODLA, TWIERDZENIA, zrodlaDla, tezyDla } from './compendium/zrodla.js'

export const COMPENDIUM = {
  devtools: DEVTOOLS,
  python: PYTHON,
  sql: SQL,
  gis: GIS,
}

/** Kompendium kategorii albo null. Brak wpisu to poprawny stan, nie brak danych. */
export function compendiumOf(categoryId) {
  return COMPENDIUM[categoryId] || null
}

/** Czy kategoria ma kompendium — do decyzji, czy pokazać wejście. */
export function hasCompendium(categoryId) {
  return !!COMPENDIUM[categoryId]
}

/** Wszystkie identyfikatory twierdzeń użyte w kompendium — do sekcji „Skąd to wiadomo". */
export function wszystkieZrodla(k) {
  if (!k) return []
  const ids = [...(k.leadZrodla || []), ...(k.notThisZrodla || [])]
  const wiz = Array.isArray(k.eli5) ? k.eli5 : k.eli5 ? [k.eli5] : []
  for (const e of wiz) ids.push(...(e.zrodla || []))
  for (const pole of ['glossary', 'eighty', 'patterns', 'socratic', 'traps', 'terminy', 'skladnia', 'praktyka']) {
    for (const wpis of k[pole] || []) ids.push(...(wpis.zrodla || []))
  }
  return ids
}
