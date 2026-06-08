import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockListAssetTypes = vi.fn()
const mockListTemplates = vi.fn()

vi.mock('@/contexts/asset_registry/api', () => ({
  listAssetTypes: (...args: unknown[]) => mockListAssetTypes(...args),
}))

vi.mock('./api', () => ({
  listTemplates: (...args: unknown[]) => mockListTemplates(...args),
}))

import { fetchTemplatesByKind } from './useTemplatesByKind'

describe('fetchTemplatesByKind — kind routing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockListAssetTypes.mockResolvedValue([])
    mockListTemplates.mockResolvedValue([])
  })

  it('kind=asset calls listAssetTypes with projectId', async () => {
    await fetchTemplatesByKind('proj-1', 'asset')
    expect(mockListAssetTypes).toHaveBeenCalledWith('proj-1', expect.objectContaining({}))
    expect(mockListTemplates).not.toHaveBeenCalled()
  })

  it('kind=checklist calls listTemplates with level L2', async () => {
    await fetchTemplatesByKind('proj-1', 'checklist')
    expect(mockListTemplates).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({ level: 'L2' })
    )
    expect(mockListAssetTypes).not.toHaveBeenCalled()
  })

  it('kind=test calls listTemplates for L1, L3, L4, L5 but not L2', async () => {
    await fetchTemplatesByKind('proj-1', 'test')
    const calls = mockListTemplates.mock.calls
    const levels = calls.map((c: unknown[]) => (c[1] as { level: string }).level)
    expect(levels).toContain('L1')
    expect(levels).toContain('L3')
    expect(levels).toContain('L4')
    expect(levels).toContain('L5')
    expect(levels).not.toContain('L2')
    expect(mockListAssetTypes).not.toHaveBeenCalled()
  })
})

describe('fetchTemplatesByKind — discipline filter composes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockListAssetTypes.mockResolvedValue([])
    mockListTemplates.mockResolvedValue([])
  })

  it('passes discipline to listAssetTypes when kind=asset', async () => {
    await fetchTemplatesByKind('proj-1', 'asset', 'Mechanical')
    expect(mockListAssetTypes).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({ discipline: 'Mechanical' })
    )
  })

  it('passes discipline to listTemplates when kind=checklist', async () => {
    await fetchTemplatesByKind('proj-1', 'checklist', 'Electrical')
    expect(mockListTemplates).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({ discipline: 'Electrical', level: 'L2' })
    )
  })

  it('passes discipline to all listTemplates calls when kind=test', async () => {
    await fetchTemplatesByKind('proj-1', 'test', 'Controls')
    const calls = mockListTemplates.mock.calls
    for (const call of calls) {
      expect((call[1] as { discipline: string }).discipline).toBe('Controls')
    }
  })
})

describe('fetchTemplatesByKind — assetTypeId filter composes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockListAssetTypes.mockResolvedValue([])
    mockListTemplates.mockResolvedValue([])
  })

  it('passes assetTypeId to listTemplates when kind=checklist', async () => {
    await fetchTemplatesByKind('proj-1', 'checklist', undefined, 'at-99')
    expect(mockListTemplates).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({ asset_type_id: 'at-99', level: 'L2' })
    )
  })

  it('passes assetTypeId to all listTemplates calls when kind=test', async () => {
    await fetchTemplatesByKind('proj-1', 'test', undefined, 'at-42')
    const calls = mockListTemplates.mock.calls
    for (const call of calls) {
      expect((call[1] as { asset_type_id: string }).asset_type_id).toBe('at-42')
    }
  })
})

describe('fetchTemplatesByKind — empty result', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockListAssetTypes.mockResolvedValue([])
    mockListTemplates.mockResolvedValue([])
  })

  it('returns empty array when listAssetTypes returns []', async () => {
    const result = await fetchTemplatesByKind('proj-1', 'asset')
    expect(result).toEqual([])
  })

  it('returns empty array when listTemplates returns [] for checklist', async () => {
    const result = await fetchTemplatesByKind('proj-1', 'checklist')
    expect(result).toEqual([])
  })

  it('returns empty array when listTemplates returns [] for all test levels', async () => {
    const result = await fetchTemplatesByKind('proj-1', 'test')
    expect(result).toEqual([])
  })
})
