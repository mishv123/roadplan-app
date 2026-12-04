export const STORE_KEY = 'plan_merge_v1'

export const TIER_BANDS = [
  { tier: 'S', min: 1, max: 3, label: 'Fundament — codziennie / OS' },
  { tier: 'A', min: 4, max: 7, label: 'Główne tory' },
  { tier: 'B', min: 8, max: 10, label: 'Wzmacniacze' },
  { tier: 'C', min: 11, max: 99, label: 'Opcje · reset' },
]

export const SKILL_TO_NODE = {
  python: 'python',
  sql: 'sql',
  gis: 'qgis',
}

export const DAYS = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd']
export const DAY_START = '04:00'
export const DAY_END = '23:00'
export const START_HOUR = 4
export const END_HOUR = 24
export const HOUR_H = 44

export function tierOf(priority) {
  const band = TIER_BANDS.find((b) => priority >= b.min && priority <= b.max)
  return band ? band.tier : 'C'
}
