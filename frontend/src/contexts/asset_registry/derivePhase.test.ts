import { describe, it, expect } from 'vitest'
import { derivePhase, derivePhases } from './derivePhase'
import type { PhaseInstance } from './derivePhase'

describe('derivePhase', () => {
  it('returns pre-install for empty array', () => {
    expect(derivePhase([])).toBe('pre-install')
  })

  it('returns pre-install when only pending instances', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'pending' },
    ]
    expect(derivePhase(instances)).toBe('pre-install')
  })

  it('returns L2 for one L2 in_progress', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'in_progress' },
    ]
    expect(derivePhase(instances)).toBe('L2')
  })

  it('returns L2 for L2 complete + L3 pending', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'complete' },
      { level: 'L3', status: 'pending' },
    ]
    expect(derivePhase(instances)).toBe('L2')
  })

  it('returns L3 for L2 complete + L3 in_progress', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'complete' },
      { level: 'L3', status: 'in_progress' },
    ]
    expect(derivePhase(instances)).toBe('L3')
  })

  it('returns L4 for L4 complete + L2 in_progress', () => {
    const instances: PhaseInstance[] = [
      { level: 'L4', status: 'complete' },
      { level: 'L2', status: 'in_progress' },
    ]
    expect(derivePhase(instances)).toBe('L4')
  })

  it('returns L5 for L5 in_progress', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'complete' },
      { level: 'L3', status: 'complete' },
      { level: 'L5', status: 'in_progress' },
    ]
    expect(derivePhase(instances)).toBe('L5')
  })

  it('returns pre-install when all instances are cancelled/unknown status', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'cancelled' },
      { level: 'L3', status: 'not_started' },
    ]
    expect(derivePhase(instances)).toBe('pre-install')
  })

  it('returns L2 for L2 complete (no other active instances)', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'complete' },
    ]
    expect(derivePhase(instances)).toBe('L2')
  })

  it('ignores L1 when computing highest (L1 not in active set)', () => {
    const instances: PhaseInstance[] = [
      { level: 'L1', status: 'in_progress' },
    ]
    expect(derivePhase(instances)).toBe('pre-install')
  })
})

describe('derivePhases', () => {
  const noMeta = { nameplate_data: null }

  it('no instances — all phases upcoming', () => {
    const phases = derivePhases(noMeta, [])
    expect(phases).toHaveLength(6)
    expect(phases.map(p => p.name)).toEqual([
      'Design', 'Submittals', 'Install', 'Pre-functional', 'Functional', 'Operations',
    ])
    phases.forEach(p => expect(p.status).toBe('upcoming'))
  })

  it('mid-L2 — Install done, Pre-functional current, rest upcoming', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'in_progress' },
    ]
    const phases = derivePhases(noMeta, instances)
    const byName = Object.fromEntries(phases.map(p => [p.name, p.status]))
    expect(byName['Install']).toBe('done')
    expect(byName['Pre-functional']).toBe('current')
    expect(byName['Functional']).toBe('upcoming')
    expect(byName['Operations']).toBe('upcoming')
  })

  it('L3 active — Pre-functional done, Functional current', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'complete' },
      { level: 'L3', status: 'in_progress' },
    ]
    const phases = derivePhases(noMeta, instances)
    const byName = Object.fromEntries(phases.map(p => [p.name, p.status]))
    expect(byName['Pre-functional']).toBe('done')
    expect(byName['Functional']).toBe('current')
    expect(byName['Operations']).toBe('upcoming')
  })

  it('fully L5-complete — all post-install done', () => {
    const instances: PhaseInstance[] = [
      { level: 'L2', status: 'complete' },
      { level: 'L3', status: 'complete' },
      { level: 'L5', status: 'complete' },
    ]
    const phases = derivePhases(noMeta, instances)
    const byName = Object.fromEntries(phases.map(p => [p.name, p.status]))
    expect(byName['Pre-functional']).toBe('done')
    expect(byName['Functional']).toBe('done')
    expect(byName['Operations']).toBe('done')
  })

  it('unknown metadata fallbacks — pre-install phases use upcoming', () => {
    const asset = { nameplate_data: { some_other_field: 'value' } }
    const phases = derivePhases(asset, [])
    const byName = Object.fromEntries(phases.map(p => [p.name, p.status]))
    expect(byName['Design']).toBe('upcoming')
    expect(byName['Submittals']).toBe('upcoming')
    expect(byName['Install']).toBe('upcoming')
  })

  it('metadata dates surface on pre-install phases', () => {
    const asset = {
      nameplate_data: {
        design_at: '2024-01-15',
        submittals_at: '2024-03-01',
        install_at: '2024-06-01',
      },
    }
    const phases = derivePhases(asset, [])
    const byName = Object.fromEntries(phases.map(p => [p.name, p]))
    expect(byName['Design'].status).toBe('done')
    expect(byName['Design'].date).toBe('2024-01-15')
    expect(byName['Submittals'].status).toBe('done')
    expect(byName['Submittals'].date).toBe('2024-03-01')
    expect(byName['Install'].status).toBe('current')
    expect(byName['Install'].date).toBe('2024-06-01')
  })
})
