import { describe, it, expect, vi, beforeEach } from 'vitest'

let mockReplace: ReturnType<typeof vi.fn>
let mockSearchParamsString: string

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}))

import { useUrlFilters, type FilterKey, type SavedView } from './useUrlFilters'

function callHook() {
  return useUrlFilters()
}

describe('useUrlFilters', () => {
  beforeEach(() => {
    mockReplace = vi.fn()
    mockSearchParamsString = ''
  })

  it('empty params yields empty filters object', () => {
    mockSearchParamsString = ''
    const { filters } = callHook()
    expect(filters).toEqual({})
  })

  it('round-trip status key', () => {
    mockSearchParamsString = 'status=active'
    const { filters } = callHook()
    expect(filters.status).toBe('active')
  })

  it('round-trip space key', () => {
    mockSearchParamsString = 'space=space-1'
    const { filters } = callHook()
    expect(filters.space).toBe('space-1')
  })

  it('round-trip system key', () => {
    mockSearchParamsString = 'system=sys-1'
    const { filters } = callHook()
    expect(filters.system).toBe('sys-1')
  })

  it('round-trip type key', () => {
    mockSearchParamsString = 'type=at-1'
    const { filters } = callHook()
    expect(filters.type).toBe('at-1')
  })

  it('round-trip parent key', () => {
    mockSearchParamsString = 'parent=asset-parent'
    const { filters } = callHook()
    expect(filters.parent).toBe('asset-parent')
  })

  it('setFilter writes key via router.replace', () => {
    mockSearchParamsString = ''
    const { setFilter } = callHook()
    setFilter('status', 'retired')
    expect(mockReplace).toHaveBeenCalledWith(expect.stringContaining('status=retired'))
  })

  it('setFilter merges with existing params', () => {
    mockSearchParamsString = 'space=space-1'
    const { setFilter } = callHook()
    setFilter('status', 'active')
    const called = mockReplace.mock.calls[0][0] as string
    expect(called).toContain('space=space-1')
    expect(called).toContain('status=active')
  })

  it('clearFilter removes a single key', () => {
    mockSearchParamsString = 'status=active&space=space-1'
    const { clearFilter } = callHook()
    clearFilter('status')
    const called = mockReplace.mock.calls[0][0] as string
    expect(called).not.toContain('status')
    expect(called).toContain('space=space-1')
  })

  it('clearAll removes all five filter keys', () => {
    mockSearchParamsString = 'status=active&space=s1&system=sys1&type=at1&parent=p1'
    const { clearAll } = callHook()
    clearAll()
    const called = mockReplace.mock.calls[0][0] as string
    for (const key of ['status', 'space', 'system', 'type', 'parent'] as FilterKey[]) {
      expect(called).not.toContain(key)
    }
  })

  it('unknown params are preserved on setFilter', () => {
    mockSearchParamsString = 'unknown=keep&status=active'
    const { setFilter } = callHook()
    setFilter('space', 'space-2')
    const called = mockReplace.mock.calls[0][0] as string
    expect(called).toContain('unknown=keep')
  })

  it('unknown params are preserved on clearFilter', () => {
    mockSearchParamsString = 'unknown=keep&status=active'
    const { clearFilter } = callHook()
    clearFilter('status')
    const called = mockReplace.mock.calls[0][0] as string
    expect(called).toContain('unknown=keep')
  })

  it('unknown params are preserved on clearAll', () => {
    mockSearchParamsString = 'unknown=keep&status=active&space=s1'
    const { clearAll } = callHook()
    clearAll()
    const called = mockReplace.mock.calls[0][0] as string
    expect(called).toContain('unknown=keep')
    expect(called).not.toContain('status')
    expect(called).not.toContain('space')
  })

  describe('savedViews presets', () => {
    const PRESETS: SavedView[] = [
      { id: 'all', label: 'All assets', filters: {} },
      { id: 'register', label: 'Asset register', filters: { status: 'tagged', type: 'at-1' } },
      { id: 'commissioning', label: 'In commissioning', filters: { status: 'active' } },
    ]

    it('applyPreset writes preset filters to URL and clears prior filters', () => {
      mockSearchParamsString = 'status=retired&space=s1'
      const { applyPreset } = callHook()
      applyPreset(PRESETS[1])
      const called = mockReplace.mock.calls[0][0] as string
      expect(called).toContain('status=tagged')
      expect(called).toContain('type=at-1')
      expect(called).not.toContain('space')
      expect(called).not.toContain('retired')
    })

    it('applyPreset with empty filters clears all filter keys', () => {
      mockSearchParamsString = 'status=active&type=at-1'
      const { applyPreset } = callHook()
      applyPreset(PRESETS[0])
      const called = mockReplace.mock.calls[0][0] as string
      expect(called).not.toContain('status')
      expect(called).not.toContain('type')
    })

    it('activePresetId detects matching preset', () => {
      mockSearchParamsString = 'status=active'
      const { activePresetId } = callHook()
      expect(activePresetId(PRESETS)).toBe('commissioning')
    })

    it('activePresetId returns null when no preset matches', () => {
      mockSearchParamsString = 'status=unknown'
      const { activePresetId } = callHook()
      expect(activePresetId(PRESETS)).toBeNull()
    })

    it('activePresetId detects the all-assets preset when no filters set', () => {
      mockSearchParamsString = ''
      const { activePresetId } = callHook()
      expect(activePresetId(PRESETS)).toBe('all')
    })

    it('switching presets clears prior preset filters', () => {
      mockSearchParamsString = 'status=tagged&type=at-1'
      const { applyPreset } = callHook()
      applyPreset(PRESETS[2])
      const called = mockReplace.mock.calls[0][0] as string
      expect(called).toContain('status=active')
      expect(called).not.toContain('type')
    })
  })
})
