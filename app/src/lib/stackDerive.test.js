import { describe, expect, it } from 'vitest'
import { LEARNING_RESOURCES, LEARNING_TOPICS } from '../data/learningTracks.js'
import { dzienStackLine, evidenceSections, isUnlocked, pathSections, pillarNow, sourceSections, statusOf } from './stackDerive.js'

describe('stackDerive v2', () => {
  it('czysty stan daje jeden użyteczny pierwszy krok', () => {
    const pillars = pillarNow({})
    expect(pillars.map((pillar) => pillar.id)).toEqual(['programming'])
    expect(pillars[0].topic.id).toBe('prog-python-basics')
  })

  it('linia Dziś bierze filar i link do tematu; w_toku nie przesuwa', () => {
    const clean = dzienStackLine({})
    expect(clean.id).toBe('prog-python-basics')
    expect(clean.label).toBe('Python — podstawy (demo)')
    expect(clean.href).toBe('/stack?topic=prog-python-basics')
    expect(clean.text).toMatch(/Napisz krótki skrypt/)
    expect(dzienStackLine({ 'prog-python-basics': 'w_toku' }).id).toBe('prog-python-basics')
    const after = dzienStackLine({ 'prog-python-basics': 'sprawdzone_zadaniem' })
    expect(after.id).toBeNull()
  })

  it('temat bez twardych prerekwizytów jest odblokowany', () => {
    const topic = LEARNING_TOPICS[0]
    expect(isUnlocked(topic, {})).toBe(true)
  })

  it('horyzont nie trafia do Później', () => {
    const sections = pathSections({})
    expect(sections.find((section) => section.id === 'core').items[0].topics).toHaveLength(1)
    expect(sections.find((section) => section.id === 'later').items).toHaveLength(0)
  })

  it('źródła pokazują tylko materiały przypięte do tematów', () => {
    const sections = sourceSections(LEARNING_RESOURCES, LEARNING_TOPICS)
    expect(sections.flatMap((section) => section.rows).every((resource) => resource.topicIds?.length)).toBe(true)
    expect(sections.map((section) => section.name)).toEqual(['CORE', 'PRACTICE', 'REFERENCE'])
    const projects = evidenceSections().find((section) => section.id === 'projects').items
    expect(projects.filter((item) => item.id === 'demo-fragment')).toHaveLength(1)
  })

  it('nieznany lub uszkodzony status jest interpretowany jako do_nauki', () => {
    expect(statusOf({ x: 'dziwny' }, 'x')).toBe('do_nauki')
    expect(statusOf(null, 'x')).toBe('do_nauki')
  })

  it('role źródeł mają stałą kolejność pedagogiczną', () => {
    expect(sourceSections().map((section) => section.name)).toEqual(['CORE', 'PRACTICE', 'REFERENCE'])
  })
})
