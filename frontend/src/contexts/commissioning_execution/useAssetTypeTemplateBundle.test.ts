import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockListTemplates = vi.fn()
const mockLinkTemplateToAssetType = vi.fn()
const mockUnlinkTemplateFromAssetType = vi.fn()

vi.mock('./api', () => ({
  listTemplates: (...args: unknown[]) => mockListTemplates(...args),
  linkTemplateToAssetType: (...args: unknown[]) => mockLinkTemplateToAssetType(...args),
  unlinkTemplateFromAssetType: (...args: unknown[]) => mockUnlinkTemplateFromAssetType(...args),
}))

import {
  fetchBundledTemplates,
  performLink,
  performUnlink,
} from './useAssetTypeTemplateBundle'
import type { Template } from './api'

const makeTemplate = (id: string, level = 'L2'): Template => ({
  id,
  project_id: 'proj-1',
  name: `Template ${id}`,
  level: level as Template['level'],
  description: null,
  steps: [],
  created_at: '2026-01-01T00:00:00Z',
})

describe('fetchBundledTemplates', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('calls listTemplates with asset_type_id filter', async () => {
    mockListTemplates.mockResolvedValue([])
    await fetchBundledTemplates('proj-1', 'at-1')
    expect(mockListTemplates).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({ asset_type_id: 'at-1' })
    )
  })

  it('returns templates from listTemplates', async () => {
    const templates = [makeTemplate('t-1'), makeTemplate('t-2')]
    mockListTemplates.mockResolvedValue(templates)
    const result = await fetchBundledTemplates('proj-1', 'at-1')
    expect(result).toEqual(templates)
  })

  it('returns empty array when no templates linked', async () => {
    mockListTemplates.mockResolvedValue([])
    const result = await fetchBundledTemplates('proj-1', 'at-1')
    expect(result).toEqual([])
  })
})

describe('performLink', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('calls linkTemplateToAssetType with correct args', async () => {
    mockLinkTemplateToAssetType.mockResolvedValue({ asset_type_id: 'at-1', test_procedure_template_id: 't-1', created_at: '' })
    await performLink('proj-1', 't-1', 'at-1')
    expect(mockLinkTemplateToAssetType).toHaveBeenCalledWith('proj-1', 't-1', 'at-1')
  })

  it('throws when linkTemplateToAssetType rejects', async () => {
    mockLinkTemplateToAssetType.mockRejectedValue(new Error('link failed'))
    await expect(performLink('proj-1', 't-1', 'at-1')).rejects.toThrow('link failed')
  })
})

describe('performUnlink', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('calls unlinkTemplateFromAssetType with correct args', async () => {
    mockUnlinkTemplateFromAssetType.mockResolvedValue(undefined)
    await performUnlink('proj-1', 't-1', 'at-1')
    expect(mockUnlinkTemplateFromAssetType).toHaveBeenCalledWith('proj-1', 't-1', 'at-1')
  })

  it('throws when unlinkTemplateFromAssetType rejects', async () => {
    mockUnlinkTemplateFromAssetType.mockRejectedValue(new Error('unlink failed'))
    await expect(performUnlink('proj-1', 't-1', 'at-1')).rejects.toThrow('unlink failed')
  })
})

describe('optimistic add (link)', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('link succeeds: calls linkTemplateToAssetType then refreshes via listTemplates', async () => {
    const linked = makeTemplate('t-1')
    mockLinkTemplateToAssetType.mockResolvedValue({})
    mockListTemplates
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([linked])

    await performLink('proj-1', 't-1', 'at-1')
    expect(mockLinkTemplateToAssetType).toHaveBeenCalledWith('proj-1', 't-1', 'at-1')
  })

  it('link rolls back on API error: performLink throws', async () => {
    mockLinkTemplateToAssetType.mockRejectedValue(new Error('server error'))
    await expect(performLink('proj-1', 't-99', 'at-1')).rejects.toThrow('server error')
  })
})

describe('optimistic remove (unlink)', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('unlink succeeds: calls unlinkTemplateFromAssetType', async () => {
    mockUnlinkTemplateFromAssetType.mockResolvedValue(undefined)
    await performUnlink('proj-1', 't-1', 'at-1')
    expect(mockUnlinkTemplateFromAssetType).toHaveBeenCalledWith('proj-1', 't-1', 'at-1')
  })

  it('unlink rolls back on error: performUnlink throws', async () => {
    mockUnlinkTemplateFromAssetType.mockRejectedValue(new Error('delete failed'))
    await expect(performUnlink('proj-1', 't-1', 'at-1')).rejects.toThrow('delete failed')
  })
})

describe('re-add after remove', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('can link a template that was previously unlinked', async () => {
    mockUnlinkTemplateFromAssetType.mockResolvedValue(undefined)
    mockLinkTemplateToAssetType.mockResolvedValue({})
    mockListTemplates.mockResolvedValue([makeTemplate('t-1')])

    await performUnlink('proj-1', 't-1', 'at-1')
    expect(mockUnlinkTemplateFromAssetType).toHaveBeenCalledWith('proj-1', 't-1', 'at-1')

    await performLink('proj-1', 't-1', 'at-1')
    expect(mockLinkTemplateToAssetType).toHaveBeenCalledWith('proj-1', 't-1', 'at-1')
  })
})
