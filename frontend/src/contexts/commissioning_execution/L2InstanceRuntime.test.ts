import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockGetInstance = vi.fn()
const mockUpdateInstanceStatus = vi.fn()

vi.mock('./api', () => ({
  getInstance: (...args: unknown[]) => mockGetInstance(...args),
  updateInstanceStatus: (...args: unknown[]) => mockUpdateInstanceStatus(...args),
}))

import {
  performRecordResponse,
  performSign,
  deriveProgress,
  LockError,
  type RuntimeItem,
  type ItemResponse,
} from './L2InstanceRuntime'

const makeItem = (id: string, response: ItemResponse = null): RuntimeItem => ({
  id,
  label: `Item ${id}`,
  response,
  notes: '',
})

describe('deriveProgress', () => {
  it('counts zero for empty items', () => {
    const p = deriveProgress([])
    expect(p).toEqual({ complete: 0, fail: 0, na: 0, remaining: 0, total: 0 })
  })

  it('counts pass as complete', () => {
    const items = [makeItem('1', 'pass'), makeItem('2', null)]
    const p = deriveProgress(items)
    expect(p.complete).toBe(1)
    expect(p.remaining).toBe(1)
    expect(p.total).toBe(2)
  })

  it('counts fail separately from complete', () => {
    const items = [makeItem('1', 'fail'), makeItem('2', 'pass'), makeItem('3', 'na')]
    const p = deriveProgress(items)
    expect(p.complete).toBe(1)
    expect(p.fail).toBe(1)
    expect(p.na).toBe(1)
    expect(p.remaining).toBe(0)
    expect(p.total).toBe(3)
  })

  it('counts unanswered items as remaining', () => {
    const items = [makeItem('1'), makeItem('2'), makeItem('3')]
    const p = deriveProgress(items)
    expect(p.remaining).toBe(3)
    expect(p.total).toBe(3)
  })
})

describe('performRecordResponse', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('updates item response and persists status', async () => {
    const items = [makeItem('1'), makeItem('2')]
    let currentItems = [...items]
    const persistStatus = vi.fn().mockResolvedValue(undefined)

    await performRecordResponse('1', 'pass', {
      getItems: () => currentItems,
      setItems: (updated) => { currentItems = updated },
      getIsLocked: () => false,
      persistStatus,
    })

    expect(currentItems[0].response).toBe('pass')
    expect(persistStatus).toHaveBeenCalledWith('in_progress')
  })

  it('rolls back state on API error', async () => {
    const items = [makeItem('1'), makeItem('2')]
    let currentItems = [...items]
    const persistStatus = vi.fn().mockRejectedValue(new Error('server error'))

    await expect(performRecordResponse('1', 'pass', {
      getItems: () => currentItems,
      setItems: (updated) => { currentItems = updated },
      getIsLocked: () => false,
      persistStatus,
    })).rejects.toThrow('server error')

    expect(currentItems[0].response).toBeNull()
  })

  it('throws LockError when instance is locked', async () => {
    const items = [makeItem('1')]
    const persistStatus = vi.fn()

    await expect(performRecordResponse('1', 'pass', {
      getItems: () => items,
      setItems: vi.fn(),
      getIsLocked: () => true,
      persistStatus,
    })).rejects.toBeInstanceOf(LockError)

    expect(persistStatus).not.toHaveBeenCalled()
  })

  it('sets status to complete when all items answered', async () => {
    const items = [makeItem('1', 'pass'), makeItem('2')]
    let currentItems = [...items]
    const persistStatus = vi.fn().mockResolvedValue(undefined)

    await performRecordResponse('2', 'pass', {
      getItems: () => currentItems,
      setItems: (updated) => { currentItems = updated },
      getIsLocked: () => false,
      persistStatus,
    })

    expect(persistStatus).toHaveBeenCalledWith('complete')
  })

  it('progress counter updates across pass/fail/na', async () => {
    const items = [makeItem('1'), makeItem('2'), makeItem('3')]
    let currentItems = [...items]
    const persistStatus = vi.fn().mockResolvedValue(undefined)

    await performRecordResponse('1', 'pass', {
      getItems: () => currentItems,
      setItems: (u) => { currentItems = u },
      getIsLocked: () => false,
      persistStatus,
    })
    await performRecordResponse('2', 'fail', {
      getItems: () => currentItems,
      setItems: (u) => { currentItems = u },
      getIsLocked: () => false,
      persistStatus,
    })
    await performRecordResponse('3', 'na', {
      getItems: () => currentItems,
      setItems: (u) => { currentItems = u },
      getIsLocked: () => false,
      persistStatus,
    })

    const p = deriveProgress(currentItems)
    expect(p.complete).toBe(1)
    expect(p.fail).toBe(1)
    expect(p.na).toBe(1)
    expect(p.remaining).toBe(0)
  })
})

describe('performSign', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('records signature and sets locked', async () => {
    let isLocked = false
    let signature = null as { signerId: string; signedAt: string } | null
    const persistStatus = vi.fn().mockResolvedValue(undefined)

    await performSign('user-1', {
      getIsLocked: () => isLocked,
      setIsLocked: (v) => { isLocked = v },
      setSignature: (s) => { signature = s },
      persistStatus,
    })

    expect(isLocked).toBe(true)
    expect(signature?.signerId).toBe('user-1')
    expect(signature?.signedAt).toBeDefined()
    expect(persistStatus).toHaveBeenCalledWith('complete')
  })

  it('is idempotent: does nothing if already locked', async () => {
    const persistStatus = vi.fn()

    await performSign('user-1', {
      getIsLocked: () => true,
      setIsLocked: vi.fn(),
      setSignature: vi.fn(),
      persistStatus,
    })

    expect(persistStatus).not.toHaveBeenCalled()
  })

  it('rolls back lock on API error', async () => {
    let isLocked = false
    const persistStatus = vi.fn().mockRejectedValue(new Error('sign failed'))

    await expect(performSign('user-1', {
      getIsLocked: () => isLocked,
      setIsLocked: (v) => { isLocked = v },
      setSignature: vi.fn(),
      persistStatus,
    })).rejects.toThrow('sign failed')

    expect(isLocked).toBe(false)
  })
})
