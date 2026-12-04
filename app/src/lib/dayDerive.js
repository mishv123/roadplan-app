export const DEMO_URL = 'https://developer.mozilla.org/'
export const DEMO_LINE = 'Zrób jedno zadanie demo: policz sumę liczb parzystych z listy.'

const WEEKDAYS = [
  'niedziela',
  'poniedziałek',
  'wtorek',
  'środa',
  'czwartek',
  'piątek',
  'sobota',
]
const MONTHS = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
]

export function isSunday(now = new Date()) {
  return now.getDay() === 0
}

export function formatDatePl(now = new Date()) {
  const day = WEEKDAYS[now.getDay()]
  const cap = day.charAt(0).toUpperCase() + day.slice(1)
  return cap + ', ' + now.getDate() + ' ' + MONTHS[now.getMonth()]
}

export function addCalendarDays(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

export function todayLines(rhythm, cialoLine, balanceLine, stackLine) {
  const r = rhythm || {}
  const lines = [
    {
      axis: 'stack',
      num: '1',
      kicker: 'Stack',
      text: (r.stack && String(r.stack).trim()) || stackLine?.text || DEMO_LINE,
      href: (r.stack && String(r.stack).trim()) ? '/stack' : (stackLine?.href || DEMO_URL),
      empty: false,
    },
    {
      axis: 'balans',
      num: '2',
      kicker: 'Balans',
      text: (r.balans && String(r.balans).trim()) || balanceLine?.text || '',
      href: (r.balans && String(r.balans).trim()) || balanceLine?.text ? '/balans' : '',
      empty: !(r.balans && String(r.balans).trim()) && !balanceLine?.text,
    },
    {
      axis: 'cialo',
      num: '3',
      kicker: 'Ciało',
      text: (r.cialo && String(r.cialo).trim()) || cialoLine || '',
      href: '/cialo',
      empty: !(r.cialo && String(r.cialo).trim()) && !cialoLine,
    },
  ]
  const visible = arguments.length >= 3 ? lines.filter((line) => !line.empty) : lines
  return visible.map((line, index) => ({ ...line, num: String(index + 1) }))
}

export function firstBalanceCurrent(priorities = {}, balanceNow = {}, areas = []) {
  for (const priority of ['primary', 'secondary', 'light']) {
    for (const area of areas || []) {
      const value = String(balanceNow?.[area.id] || '').trim()
      if (priorities?.[area.id] === priority && value) return { text: value, href: '/balans', areaId: area.id }
    }
  }
  return null
}

export function cialoDefaultLine(planId, firstEx) {
  const plan = planId || 'A'
  const name = firstEx && firstEx.n ? firstEx.n.split('/')[0].trim() : 'sesja'
  const dose = firstEx && firstEx.dose ? firstEx.dose : ''
  return dose ? 'Sesja ' + plan + '. ' + name + ', ' + dose + '.' : 'Sesja ' + plan + '.'
}
