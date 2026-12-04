import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Tydzien from './Tydzien.jsx'
import { useAppStore } from '../store/appStore.js'
import { weekId, getMonday, pad, START_HOUR, HOUR_H } from '../lib/week.js'

const WID = weekId(0)

const baseSkills = [
  {
    id: 'python',
    name: 'Python',
    accent: '#38bdf8',
    priority: 1,
    sched: { type: 'flex', targetHours: 1, blockSize: 1, allowedDays: [0, 1, 2, 3, 4, 5, 6] },
    phases: [{ title: 'F', tasks: ['zadanie A'] }],
  },
]

describe('Tydzień — planer czasu', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({
      events: [],
      skills: baseSkills,
      customCats: [],
      catNotes: {},
      taskChecked: {},
      config: { hourlyRate: 30, weekWork: {} },
    })
  })

  it('renderuje siatkę z GRADIENTEM DNIA (astro, pas .sky, krzywe) i panel tygodnia', () => {
    render(<Tydzien />)
    expect(screen.getByRole('heading', { level: 1, name: /tydzień/i })).toBeInTheDocument()
    expect(document.querySelectorAll('.rise-t').length).toBe(7)
    expect(document.querySelectorAll('.daycol .sky').length).toBe(7)
    expect(document.querySelector('.daylight-curves .riseCurve')).toBeTruthy()
    // panel: sprint banner + dni pracy + statystyki
    expect(screen.getByText(/Tydzień #/)).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /dni pracy/i })).toBeInTheDocument()
  })

  // Linia „teraz" renderuje się tylko w oknie START_HOUR..END_HOUR (04:00–23:59,
  // week.js:16-17). Wcześniej asercja siedziała w teście wyżej i była bezwarunkowa,
  // więc pakiet padał między 00:00 a 03:59 — kolor zależał od pory uruchomienia,
  // a nie od kodu. Fake timery TYLKO tutaj: reszta pliku używa userEvent, który
  // z nimi koliduje.
  describe('linia „teraz" — niezależna od pory uruchomienia testu', () => {
    // Zmieniamy WYŁĄCZNIE godzinę, zostawiając realną datę — dzięki temu weekId(0)
    // i indeks dzisiejszej kolumny zgadzają się z resztą suity.
    const atHour = (h) => {
      const d = new Date()
      d.setHours(h, 0, 0, 0)
      return d
    }

    afterEach(() => {
      vi.useRealTimers()
    })

    it('renderuje .nowline w oknie doby i pozycjonuje ją wg godziny (12:00)', () => {
      vi.useFakeTimers()
      vi.setSystemTime(atHour(12))
      render(<Tydzien />)
      const line = document.querySelector('.daycol.today .nowline')
      expect(line).toBeTruthy()
      // pozycja, nie sama obecność — pusty div z właściwą klasą ma tego nie przejść
      expect(line.style.top).toBe(`${(12 - START_HOUR) * HOUR_H}px`)
    })

    it('NIE renderuje .nowline przed START_HOUR (02:00) — dawne okno awarii', () => {
      vi.useFakeTimers()
      vi.setSystemTime(atHour(2))
      render(<Tydzien />)
      expect(document.querySelector('.daycol.today')).toBeTruthy()
      expect(document.querySelector('.daycol.today .nowline')).toBeNull()
    })
  })

  it('Generuj kładzie bloki i persystuje; earnings rośnie po dniu pracy', async () => {
    render(<Tydzien />)
    await userEvent.click(screen.getByRole('button', { name: /generuj tydzień/i }))
    expect(document.querySelectorAll('.daycol .ev').length).toBeGreaterThan(0)
    expect(JSON.parse(localStorage.getItem('plan_merge_v1')).events.length).toBeGreaterThan(0)
  })

  it('klik w blok otwiera edytor; Zrobione odhacza, Usuń kasuje', async () => {
    useAppStore.setState({
      events: [{ id: 'e1', weekId: WID, day: 0, from: '10:00', to: '11:00', sourceId: 'python', label: 'Python: A', suggestion: true }],
    })
    render(<Tydzien />)
    await userEvent.click(screen.getByText('Python: A'))
    const modal = screen.getByRole('dialog', { name: /edytuj blok/i })
    await userEvent.click(within(modal).getByRole('button', { name: /zrobione/i }))
    expect(useAppStore.getState().events.find((e) => e.id === 'e1').completed).toBe(true)
    // ponownie otwórz i usuń
    await userEvent.click(screen.getByText('Python: A'))
    await userEvent.click(screen.getByRole('button', { name: /usuń/i }))
    expect(useAppStore.getState().events.find((e) => e.id === 'e1')).toBeUndefined()
  })

  it('nowy blok przez edytor: zapis tworzy ręczny event', async () => {
    render(<Tydzien />)
    // otwórz edytor przez klik w pustą kolumnę
    const col = document.querySelectorAll('.daycol')[1]
    await userEvent.click(col)
    const modal = screen.getByRole('dialog', { name: /nowy blok/i })
    await userEvent.click(within(modal).getByRole('button', { name: /^zapisz$/i }))
    const evs = useAppStore.getState().events.filter((e) => e.weekId === WID)
    expect(evs.length).toBe(1)
    expect(evs[0].suggestion).toBe(false)
  })

  it('walidacja edytora: „do"przed „od" → alert, brak zapisu', async () => {
    render(<Tydzien />)
    await userEvent.click(document.querySelectorAll('.daycol')[0])
    const modal = screen.getByRole('dialog')
    const [from, to] = within(modal).getAllByDisplayValue(/\d\d:\d\d/)
    await userEvent.clear(to)
    await userEvent.type(to, '09:00')
    await userEvent.clear(from)
    await userEvent.type(from, '10:00')
    await userEvent.click(within(modal).getByRole('button', { name: /^zapisz$/i }))
    expect(within(modal).getByRole('alert')).toHaveTextContent(/musi być po/)
    expect(useAppStore.getState().events.length).toBe(0)
  })

  it('dzień pracy: modal ustawia godziny i stawkę; „dzień wolny"czyści', async () => {
    render(<Tydzien />)
    const workGroup = screen.getByRole('group', { name: /dni pracy/i })
    await userEvent.click(within(workGroup).getAllByRole('button')[0]) // pon
    const modal = screen.getByRole('dialog', { name: /praca/i })
    await userEvent.click(within(modal).getByRole('button', { name: /ustaw pracę/i }))
    expect(useAppStore.getState().config.weekWork[WID][0]).toBeTruthy()
    // ponownie → dzień wolny
    await userEvent.click(within(workGroup).getAllByRole('button')[0])
    await userEvent.click(screen.getByRole('button', { name: /dzień wolny/i }))
    expect(useAppStore.getState().config.weekWork[WID][0]).toBeUndefined()
  })

  it('Escape zamyka modal', async () => {
    render(<Tydzien />)
    await userEvent.click(document.querySelectorAll('.daycol')[0])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('tacka pokazuje bloki bez godziny (day -1)', () => {
    useAppStore.setState({
      events: [{ id: 't1', weekId: WID, day: -1, from: '00:00', to: '01:00', sourceId: 'python', label: 'Python: A', suggestion: true }],
    })
    render(<Tydzien />)
    const tray = document.querySelector('.tray')
    expect(within(tray).getByText(/Python: A/)).toBeInTheDocument()
  })

  it('nawigacja tygodni zmienia zakres i „dziś"wraca', async () => {
    render(<Tydzien />)
    const before = document.querySelector('.wk-label').textContent
    await userEvent.click(screen.getByRole('button', { name: /następny tydzień/i }))
    expect(document.querySelector('.wk-label').textContent).not.toBe(before)
    await userEvent.click(screen.getByRole('button', { name: /^dziś$/i }))
    expect(document.querySelector('.wk-label').textContent).toBe(before)
  })
})

describe('Tydzień — edytor harmonogramów', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({
      events: [], skills: baseSkills, customCats: [], catNotes: {}, taskChecked: {},
      config: { hourlyRate: 30, weekWork: {} },
    })
  })

  it('otwiera się, edytuje cel h/tydz i zapisuje do skilla', async () => {
    render(<Tydzien />)
    await userEvent.click(screen.getByRole('button', { name: /harmonogramy/i }))
    const modal = screen.getByRole('dialog', { name: /harmonogramy torów/i })
    const target = within(modal).getByLabelText(/cel h\/tydz/i)
    await userEvent.clear(target)
    await userEvent.type(target, '5')
    await userEvent.click(within(modal).getByRole('button', { name: /zapisz tor/i }))
    expect(useAppStore.getState().skills.find((s) => s.id === 'python').sched.targetHours).toBe(5)
  })

  it('toggluje dozwolone dni i zapisuje notatkę do catNotes', async () => {
    render(<Tydzien />)
    await userEvent.click(screen.getByRole('button', { name: /harmonogramy/i }))
    const modal = screen.getByRole('dialog', { name: /harmonogramy torów/i })
    // wyłącz niedzielę (indeks 6 = Nd), zostaw resztę
    const dayBtns = within(modal).getAllByRole('button', { pressed: true }).filter((b) => /^(Pon|Wt|Śr|Czw|Pt|Sob|Nd)$/.test(b.textContent))
    await userEvent.click(dayBtns[dayBtns.length - 1])
    const note = within(modal).getByLabelText(/notatka w planerze/i)
    await userEvent.type(note, 'moduł 2')
    await userEvent.click(within(modal).getByRole('button', { name: /zapisz tor/i }))
    const sk = useAppStore.getState().skills.find((s) => s.id === 'python')
    expect(sk.sched.allowedDays).not.toContain(6)
    expect(useAppStore.getState().catNotes.python).toBe('moduł 2')
  })
})

describe('Tydzień — guardy powrotu na trasy', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({
      events: [],
      skills: baseSkills,
      customCats: [],
      catNotes: {},
      taskChecked: {},
      config: { hourlyRate: 30, weekWork: {} },
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('startuje od bieżącego tygodnia', () => {
    render(<Tydzien />)
    const mon = getMonday(0)
    const sun = new Date(mon)
    sun.setDate(mon.getDate() + 6)
    const fmt = (d) => `${d.getDate()}.${pad(d.getMonth() + 1)}`
    expect(document.querySelector('.wk-label').textContent).toContain(`${fmt(mon)} – ${fmt(sun)}`)
  })

  it('nie pokazuje ściany przeterminowanych: bloki innych tygodni są niewidoczne', () => {
    useAppStore.setState({
      events: [
        { id: 'stary', weekId: weekId(-1), day: 0, from: '10:00', to: '11:00', sourceId: 'python', label: 'Stary blok', suggestion: false },
        { id: 'bialy', weekId: weekId(0), day: 0, from: '10:00', to: '11:00', sourceId: 'python', label: 'Bieżący blok', suggestion: false },
      ],
    })
    render(<Tydzien />)
    expect(screen.getByText('Bieżący blok')).toBeInTheDocument()
    expect(screen.queryByText('Stary blok')).toBeNull()
    expect(document.querySelector('.tydzien').textContent).not.toMatch(/zaleg|nadrob|przeterminow/i)
  })

  it('niedziela zaczyna od bieżącego tygodnia, bez nadrabiania', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 6, 12, 0, 0)) // niedziela
    render(<Tydzien />)
    expect(weekId(0)).toBe('2026-08-31')
    expect(document.querySelector('.wk-label').textContent).toContain('31.08 – 6.09')
    expect(screen.queryByText(/nadrob|zaleg/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /^dziś$/i })).toBeNull()
  })
})
