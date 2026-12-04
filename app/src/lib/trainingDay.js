import { START_WEEK, REGULAR_WEEK } from '../store/trainingStore.js'
import { PPL_STRENGTH } from '../data/bodyPlans.js'

export const WEEKDAYS = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela']
export const DAY_MODES = { strength: 'Siła', mobility: 'Mobilność', cardio: 'Mobilność', recovery: 'Mobilność' }

export function trainingWeek(preferences) {
  return preferences?.week || (preferences?.phase === 'regular' ? REGULAR_WEEK : START_WEEK)
}

export function todayTraining(preferences, date = new Date()) {
  return trainingWeek(preferences)[(date.getDay() + 6) % 7] || 'mobility'
}

const CYCLE = ['a', 'b']

function calendarDate(value) {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate())
  return new Date(`${value || '2026-01-05'}T12:00:00`)
}

function daysBetween(left, right) {
  const utc = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.floor((utc(left) - utc(right)) / 86400000)
}

export function strengthPlanForDate(preferences = {}, date = new Date()) {
  const day = calendarDate(date)
  const start = calendarDate(preferences.cycleStart || '2026-01-05')
  const diff = daysBetween(day, start)
  if (!Number.isFinite(diff) || diff < 0 || todayTraining(preferences, day) !== 'strength') return null
  const weekOffset = Math.floor(diff / 7)
  const dayOffset = diff % 7
  const week = trainingWeek(preferences)
  const position = week.slice(0, dayOffset + 1).filter((mode) => mode === 'strength').length - 1
  const perWeek = week.filter((mode) => mode === 'strength').length
  const id = CYCLE[(weekOffset * perWeek + position) % CYCLE.length]
  return PPL_STRENGTH.find((plan) => plan.id === id) || PPL_STRENGTH[0] || null
}

export function trainingTodayAction(preferences = {}, date = new Date()) {
  const mode = todayTraining(preferences, calendarDate(date))
  const plan = mode === 'strength' ? strengthPlanForDate(preferences, date) : null
  if (plan) return { mode: 'strength', label: `Rozpocznij ${plan.name}`, plan }
  const hour = date instanceof Date ? date.getHours() : 12
  const routineId = hour < 11 ? 'morning' : hour >= 18 ? 'evening' : 'break'
  const labels = { morning: 'Rano', evening: 'Wieczorem', break: 'Anty-stiffness' }
  return { mode: 'mobility', routineId, label: `Otwórz: ${labels[routineId]}` }
}

export function trainingDateWithCurrentTime(date = new Date(), now = new Date()) {
  const day = calendarDate(date)
  const today = calendarDate(now)
  if (day.getTime() !== today.getTime()) return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12)
  return now
}

export function adjacentStrength(week) {
  return (week || []).some((type, i) => type === 'strength' && week[(i + 1) % 7] === 'strength')
}
