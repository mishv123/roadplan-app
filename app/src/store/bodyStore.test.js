import { describe, it, expect, beforeEach, vi } from 'vitest'

const KEY = 'plan_body_v1'

describe('bodyStore', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('startuje z defaultami gdy brak danych', async () => {
    const { useBodyStore } = await import('./bodyStore.js')
    const s = useBodyStore.getState()
    expect(s.gym.sessions).toEqual([])
    expect(s.week).toBeNull()
    expect(s.doses).toEqual({})
  })

  it('logSet zapisuje bieżące + historię i persystuje', async () => {
    const { useBodyStore } = await import('./bodyStore.js')
    useBodyStore.getState().logSet('fa2', { w: 14, r: '10' })
    const ex = useBodyStore.getState().gym.ex.fa2
    expect(ex.w).toBe(14)
    expect(ex.hist).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(KEY)).gym.ex.fa2.hist[0].w).toBe(14)
    useBodyStore.getState().undoHist('fa2')
    expect(useBodyStore.getState().gym.ex.fa2.hist).toHaveLength(0)
  })

  it('logSession + togglePosture + toggleMilestone działają i persystują', async () => {
    const { useBodyStore } = await import('./bodyStore.js')
    useBodyStore.getState().logSession('A')
    expect(useBodyStore.getState().gym.sessions[0].plan).toBe('A')
    useBodyStore.getState().togglePosture('2026-07-06', 'm')
    expect(useBodyStore.getState().posture.days['2026-07-06'].m).toBe(true)
    useBodyStore.getState().togglePosture('2026-07-06', 'm')
    expect(useBodyStore.getState().posture.days['2026-07-06'].m).toBeUndefined()
    useBodyStore.getState().toggleMilestone('plank60')
    expect(useBodyStore.getState().core.milestones.plank60).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('logWeight nadpisuje wpis z tego samego dnia', async () => {
    const { useBodyStore } = await import('./bodyStore.js')
    useBodyStore.getState().logWeight(73.4)
    useBodyStore.getState().logWeight(73.1)
    expect(useBodyStore.getState().weight).toHaveLength(1)
    expect(useBodyStore.getState().weight[0].kg).toBe(73.1)
  })

  it('moveSlot materializuje szablon i przenosi slot', async () => {
    const { useBodyStore } = await import('./bodyStore.js')
    useBodyStore.getState().moveSlot('D1', 1, 'D2') // 'sila' z D1 do D2
    const w = useBodyStore.getState().week
    expect(w.D1).not.toContain('sila')
    expect(w.D2).toContain('sila')
    useBodyStore.getState().resetWeek()
    expect(useBodyStore.getState().week).toBeNull()
  })

  it('setDose nadpisuje i resetuje dawkę', async () => {
    const { useBodyStore } = await import('./bodyStore.js')
    useBodyStore.getState().setDose('fa1', '4×8-12')
    expect(useBodyStore.getState().doses.fa1).toBe('4×8-12')
    useBodyStore.getState().resetDose('fa1')
    expect(useBodyStore.getState().doses.fa1).toBeUndefined()
  })

  it('ładuje istniejący stan; uszkodzony JSON → defaulty; NIE dotyka plan_merge_v1', async () => {
    localStorage.setItem('plan_merge_v1', JSON.stringify({ gymLog: { current: 2 } }))
    localStorage.setItem(KEY, JSON.stringify({ weight: [{ d: '2026-07-05', kg: 73.5 }] }))
    const { useBodyStore } = await import('./bodyStore.js')
    expect(useBodyStore.getState().weight[0].kg).toBe(73.5)
    useBodyStore.getState().logWeight(73.2)
    expect(JSON.parse(localStorage.getItem('plan_merge_v1')).gymLog.current).toBe(2)
    vi.resetModules()
    localStorage.setItem(KEY, '{zepsute')
    const m2 = await import('./bodyStore.js')
    expect(m2.useBodyStore.getState().weight).toEqual([])
  })
})
