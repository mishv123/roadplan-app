// Kształt ściągi (Python-pilot). SQL/GIS zostają na glossary/eighty.
// Kolejność pól = kolejność czytania. `pulapka` i `fiszka` są opcjonalne.

export const POLA_CZYTANIA = [
  'id',
  'haslo',
  'jednymZdaniem',
  'rozwiniecie',
  'skladnia',
  'przyklad',
  'dlaczegoTak',
  'pulapka',
  'pytanie',
  'fiszka',
  'zrodla',
]

export const POLA_OBOWIAZKOWE = POLA_CZYTANIA.filter((p) => p !== 'pulapka' && p !== 'fiszka')

export function jestSciaga(k) {
  return Array.isArray(k?.terminy)
}

export function sekcjeSciagi(k) {
  if (!jestSciaga(k)) return []
  return [...(k.terminy || []), ...(k.skladnia || []), ...(k.praktyka || [])]
}
