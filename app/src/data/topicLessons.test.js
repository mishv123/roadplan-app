import { describe, expect, it } from 'vitest'
import { LEARNING_TOPICS } from './learningTracks.js'
import { TOPIC_LESSONS } from './topicLessons.js'
import { TOPIC_SOURCES } from './topicSources.js'
import { COMPENDIUM } from '../lib/compendium.js'
import { atomyZ } from '../lib/compendium/karty.js'

describe('opracowania tematów Stacku', () => {
  it('każdy temat ma pełne opracowanie i istniejące źródła', () => {
    expect(Object.keys(TOPIC_LESSONS).length).toBeGreaterThanOrEqual(LEARNING_TOPICS.length)
    for (const topic of LEARNING_TOPICS) {
      const lesson = TOPIC_LESSONS[topic.id]
      expect(lesson, topic.id).toBeTruthy()
      for (const field of ['explanation', 'example', 'trap', 'question', 'answer']) expect(lesson[field], `${topic.id}.${field}`).toBeTruthy()
      expect(lesson.sources.length, `${topic.id}.sources`).toBeGreaterThan(0)
      lesson.sources.forEach((id) => expect(TOPIC_SOURCES[id], `${topic.id} -> ${id}`).toBeTruthy())
    }
  })

  it('każda przypięta podsekcja istnieje w kompendium', () => {
    for (const [topicId, lesson] of Object.entries(TOPIC_LESSONS)) {
      if (!lesson.section) continue
      const category = COMPENDIUM[lesson.section.category]
      expect(category, topicId).toBeTruthy()
      expect(atomyZ(category, lesson.section.category).some((atom) => atom.id === lesson.section.atom), topicId).toBe(true)
    }
  })
})
