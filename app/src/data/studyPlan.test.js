import { describe, expect, it } from 'vitest'
import { STUDY_PLAN } from './studyPlan.js'

describe('blok demo — osobne wymiary priorytetu', () => {
  it('przykładowy przedmiot zachowuje academicClass, prerequisiteLeverage i careerLeverage', () => {
    const subjects = STUDY_PLAN.find((block) => block.id === 'DEMO').subjects
    expect(subjects).toHaveLength(1)
    for (const subject of subjects) {
      expect(subject).toHaveProperty('academicClass')
      expect(subject).toHaveProperty('prerequisiteLeverage')
      expect(subject).toHaveProperty('careerLeverage')
    }
  })
})
