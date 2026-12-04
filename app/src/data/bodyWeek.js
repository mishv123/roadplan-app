// Przykładowy tydzień: dwie sesje siłowe i lekkie dni pomiędzy.
export const WEEK_TEMPLATE = {
  D1: ['mob', 'sila', 'str'],
  D2: ['cardio', 'str'],
  D3: ['mob', 'walk'],
  D4: ['sila'],
  D5: ['mob', 'walk'],
  D6: ['cardio'],
  D7: ['rest'],
}

export const SLOT_LABELS = {
  mob: `Mobilność (10 min)`,
  sila: `Siła`,
  str: `Rozciąganie (10 min)`,
  cardio: `Cardio 30–40 min`,
  walk: `Spacer`,
  rest: `Odpoczynek`,
}

export const WEEK_RULES = [
  `Min. 48 h między sesjami siłowymi.`,
  `Pominięty dzień nie tworzy zaległości.`,
  `Mobilność wykonuj także w dni bez treningu siłowego.`,
]
