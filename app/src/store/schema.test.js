import { describe, expect, it } from 'vitest'
import { DAY_SCHEMA, TRAINING_SCHEMA } from './schema.js'
import { runMigrations } from '../lib/migrate.js'

describe('schematy antydopaminowego reworku', () => {
  it('migruje dzień v3 do v4 bez utraty rytmu, planu i priorytetów', () => {
    const state = { rhythm: { stack: 'x' }, weekendReturn: 'y', plan: { teraz: 'z' }, balancePriorities: { czytanie: 'primary' } }
    const migrated = runMigrations(state, 3, DAY_SCHEMA.version, DAY_SCHEMA.steps)
    expect(migrated.status).toBe('ok')
    expect(migrated.state).toMatchObject(state)
    expect(migrated.state.balanceNow).toEqual({})
  })

  it('mapuje trening v1 cardio/recovery na mobility i zachowuje sesje', () => {
    const state = { sessions: [{ id: 'old', date: '2026-09-01', items: [] }], preferences: { week: ['strength', 'cardio', 'recovery', 'strength', 'recovery', 'cardio', 'recovery'] } }
    const migrated = runMigrations(state, 1, TRAINING_SCHEMA.version, TRAINING_SCHEMA.steps)
    expect(migrated.status).toBe('ok')
    expect(migrated.state.sessions).toEqual(state.sessions)
    expect(migrated.state.preferences.week).toEqual(['strength', 'mobility', 'mobility', 'strength', 'mobility', 'mobility', 'mobility'])
    expect(migrated.state.preferences.cycleStart).toBe('2026-01-05')
  })
})
