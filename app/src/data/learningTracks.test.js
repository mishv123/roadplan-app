import { describe, expect, it } from 'vitest'
import { CAREER_MODULES, EVIDENCE_REQUIREMENTS, LEARNING_RESOURCES, LEARNING_TOPICS, LEARNING_TRACKS, SPECIALIZATIONS } from './learningTracks.js'
import { STUDY_PLAN } from './studyPlan.js'

describe('model Stacka', () => {
  it('ma jeden tor i jeden temat demo', () => {
    expect(LEARNING_TRACKS.map((track) => track.id)).toEqual(['programming'])
    expect(LEARNING_TOPICS).toHaveLength(1)
    expect(LEARNING_TOPICS[0].id).toBe('prog-python-basics')
    expect(STUDY_PLAN.find((block) => block.id === 'DEMO').subjects).toHaveLength(1)
  })

  it('temat spełnia publiczny kontrakt i ma jedną ścieżkę główną', () => {
    const trackIds = new Set(LEARNING_TRACKS.map((track) => track.id))
    const ids = new Set(LEARNING_TOPICS.map((topic) => topic.id))
    for (const topic of LEARNING_TOPICS) {
      for (const field of ['id', 'trackId', 'label', 'why', 'prerequisites', 'studyLinks', 'careerLinks', 'understand', 'task', 'proof', 'unlocks', 'horizon', 'sourceStatus', 'resourceIds', 'compendiumId']) {
        expect(topic, `${topic.id}.${field}`).toHaveProperty(field)
      }
      expect(trackIds.has(topic.trackId), topic.id).toBe(true)
      expect(['now', 'next-block', 'later', 'reference']).toContain(topic.horizon)
    }
    for (const resource of LEARNING_RESOURCES) {
      expect(resource.topicIds?.length, resource.id).toBeGreaterThan(0)
      expect(resource.topicIds.every((id) => ids.has(id)), resource.id).toBe(true)
    }
  })

  it('temat ma 3–7 punktów zakresu', () => {
    for (const topic of LEARNING_TOPICS) expect(topic.understand.length, topic.id).toBeGreaterThanOrEqual(3)
    for (const topic of LEARNING_TOPICS) expect(topic.understand.length, topic.id).toBeLessThanOrEqual(7)
  })

  it('unlocks i resourceIds wskazują istniejące rekordy', () => {
    const topicIds = new Set(LEARNING_TOPICS.map((topic) => topic.id))
    const resourceIds = new Set(LEARNING_RESOURCES.map((resource) => resource.id))
    for (const topic of LEARNING_TOPICS) {
      expect((topic.unlocks || []).every((id) => topicIds.has(id)), topic.id).toBe(true)
      expect((topic.resourceIds || []).every((id) => resourceIds.has(id)), topic.id).toBe(true)
    }
  })

  it('każdy studyLink wskazuje istniejący przedmiot właściwego bloku', () => {
    const subjectsByBlock = Object.fromEntries(STUDY_PLAN.map((block) => [block.id, new Set((block.subjects || []).map((subject) => subject.id))]))
    for (const topic of LEARNING_TOPICS) {
      for (const studyLink of topic.studyLinks || []) {
        expect(subjectsByBlock[studyLink.block]?.has(studyLink.subjectId), `${topic.id} -> ${studyLink.subjectId}`).toBe(true)
        expect(['required', 'supports', 'above-program']).toContain(studyLink.scope)
      }
    }
  })

  it('rozszerzenia i specjalizacje nie udają dodatkowych ścieżek głównych', () => {
    expect(CAREER_MODULES.length).toBeGreaterThan(0)
    expect(SPECIALIZATIONS.length).toBeGreaterThan(0)
    expect(CAREER_MODULES.every((module) => !LEARNING_TRACKS.some((track) => track.id === module.id))).toBe(true)
  })

  it('dowód to jeden przykładowy fragment projektu', () => {
    expect(EVIDENCE_REQUIREMENTS.map((item) => item.id)).toEqual(['demo-fragment'])
  })
})
