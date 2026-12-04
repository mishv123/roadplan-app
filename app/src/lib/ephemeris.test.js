import { describe, it, expect } from 'vitest'
import {
  dayDelta,
  lightWindows,
  moonPhase,
  seasonMark,
  sunAltAt,
  sunArc,
  sunTimeAtAlt,
} from './ephemeris.js'
import { solarCalc } from './solar.js'

const d = (y, m, day, h = 12, min = 0) => new Date(y, m - 1, day, h, min, 0)

describe('dayDelta', () => {
  it('w sierpniu dzień się skraca, o kilka minut', () => {
    const r = dayDelta(d(2026, 8, 24))
    expect(r.deltaSec).toBeLessThan(0)
    expect(r.text).toMatch(/^Krócej o /)
    // Na 52°N pod koniec sierpnia to kilka minut na dobę.
    expect(Math.abs(r.deltaSec)).toBeGreaterThan(120)
    expect(Math.abs(r.deltaSec)).toBeLessThan(360)
  })

  it('w marcu dzień się wydłuża', () => {
    const r = dayDelta(d(2026, 3, 15))
    expect(r.deltaSec).toBeGreaterThan(0)
    expect(r.text).toMatch(/^Dłużej o /)
  })

  it('przy przesileniu letnim zmiana jest bliska zeru', () => {
    const r = dayDelta(d(2026, 6, 21))
    expect(Math.abs(r.deltaSec)).toBeLessThan(60)
  })
})

describe('moonPhase', () => {
  it('nazywa fazę i liczy oświetlenie zgodnie z frac', () => {
    const r = moonPhase(d(2026, 8, 24))
    expect(r.illum).toBeGreaterThanOrEqual(0)
    expect(r.illum).toBeLessThanOrEqual(1)
    expect(typeof r.name).toBe('string')
    expect(r.waxing).toBe(r.frac < 0.5)
  })

  it('po jednym cyklu synodycznym wraca do tej samej fazy', () => {
    const a = moonPhase(d(2026, 8, 1))
    const b = moonPhase(new Date(d(2026, 8, 1).getTime() + 29.530588853 * 86400000))
    expect(Math.abs(a.frac - b.frac)).toBeLessThan(0.01)
  })

  it('pełnia ma tarczę oświetloną, nów ciemną', () => {
    // Szukamy dnia pełni i nowiu w oknie jednego cyklu — bez wpisywania dat z pamięci.
    let pelnia = null
    let now_ = null
    for (let i = 0; i < 30; i++) {
      const p = moonPhase(d(2026, 8, 1 + i))
      if (p.name === 'pełnia') pelnia = p
      if (p.name === 'nów') now_ = p
    }
    expect(pelnia).not.toBeNull()
    expect(now_).not.toBeNull()
    expect(pelnia.illum).toBeGreaterThan(0.98)
    expect(now_.illum).toBeLessThan(0.02)
  })
})

describe('sunAltAt / sunTimeAtAlt', () => {
  it('maksimum wypada w południe słoneczne, nie o 12:00', () => {
    const astro = solarCalc(d(2026, 8, 24))
    const atTransit = sunAltAt(astro, astro.transitMin)
    const atNoon = sunAltAt(astro, 12 * 60)
    expect(atTransit).toBeGreaterThan(atNoon)
    expect(astro.transitMin).toBeGreaterThan(12 * 60)
  })

  it('o wschodzie Słońce stoi przy horyzoncie', () => {
    const astro = solarCalc(d(2026, 8, 24))
    const rise = astro.transitMin - astro.dayMinutesExact / 2
    expect(Math.abs(sunAltAt(astro, rise))).toBeLessThan(1)
  })

  it('próg -0.833° odtwarza wschód i zachód z solarCalc', () => {
    const astro = solarCalc(d(2026, 8, 24))
    const t = sunTimeAtAlt(astro, -0.833)
    const riseMin = Number(astro.rise.slice(0, 2)) * 60 + Number(astro.rise.slice(3))
    expect(Math.abs(t.rise - riseMin)).toBeLessThan(1.5)
  })
})

describe('sunArc', () => {
  it('rysuje łuk z markerem w ciągu dnia', () => {
    const r = sunArc(d(2026, 8, 24, 14, 0), { w: 180, h: 32 })
    expect(r.points.length).toBeGreaterThan(10)
    expect(r.d).toMatch(/^M /)
    expect(r.inDay).toBe(true)
    expect(r.nowX).toBeGreaterThan(0)
    expect(r.nowX).toBeLessThan(180)
    expect(r.altMax).toBeGreaterThan(r.altNow)
  })

  it('nocą nie stawia markera, ale łuk zostaje', () => {
    const r = sunArc(d(2026, 8, 24, 23, 0))
    expect(r.inDay).toBe(false)
    expect(r.nowX).toBeNull()
    expect(r.points.length).toBeGreaterThan(10)
  })

  it('szczyt łuku leży wyżej niż jego końce', () => {
    const r = sunArc(d(2026, 8, 24, 14, 0), { w: 180, h: 32 })
    const ys = r.points.map((p) => p.y)
    const mid = ys[Math.floor(ys.length / 2)]
    // Oś Y rośnie w dół — szczyt ma najmniejszy y.
    expect(mid).toBeLessThan(ys[0])
    expect(mid).toBeLessThan(ys[ys.length - 1])
  })
})

describe('seasonMark', () => {
  it('24 sierpnia najbliższa jest równonoc jesienna', () => {
    const r = seasonMark(d(2026, 8, 24))
    expect(r.name).toBe('równonoc jesienna')
    expect(r.days).toBe(29)
  })

  it('po grudniowym przesileniu przeskakuje na wiosnę następnego roku', () => {
    const r = seasonMark(d(2026, 12, 28))
    expect(r.name).toBe('równonoc wiosenna')
    expect(r.days).toBeGreaterThan(70)
  })
})

describe('lightWindows', () => {
  it('złota godzina kończy się po zachodzie, niebieska po niej', () => {
    const r = lightWindows(d(2026, 8, 24))
    expect(r.golden).toMatch(/^\d\d:\d\d–\d\d:\d\d$/)
    expect(r.blue).toMatch(/^\d\d:\d\d–\d\d:\d\d$/)
    const goldEnd = r.golden.split('–')[1]
    const blueStart = r.blue.split('–')[0]
    expect(blueStart).toBe(goldEnd)
  })
})

describe('dzień polarny', () => {
  const polar = d(2026, 6, 21)
  it('funkcje oddają null, gdy solarCalc nie ma wschodu', () => {
    // Wymuszamy brak astro przez podanie obiektu bez declDeg.
    expect(sunAltAt({ polar: 'polar' }, 600)).toBeNull()
    expect(sunTimeAtAlt(null, 6)).toBeNull()
    expect(sunArc(polar)).not.toBeNull() // punkt demo nie jest polarny — kontrola negatywna
  })
})
