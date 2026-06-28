'use client'

import { useState, useEffect, useCallback } from 'react'
import { getInstance, updateInstanceStatus, type Instance } from './api'

export type ItemResponse = 'pass' | 'fail' | 'na' | null

export interface RuntimeItem {
  id: string
  label: string
  response: ItemResponse
  notes: string
}

export interface Progress {
  complete: number
  fail: number
  na: number
  remaining: number
  total: number
}

export interface Signature {
  signerId: string
  signedAt: string
}

export class LockError extends Error {
  constructor() {
    super('This checklist is locked')
    this.name = 'LockError'
  }
}

export interface L2InstanceRuntimeResult {
  items: RuntimeItem[]
  progress: Progress
  recordResponse: (itemId: string, response: ItemResponse) => Promise<void>
  sign: (signerId: string) => Promise<void>
  isLocked: boolean
  signature: Signature | null
  instance: Instance | null
  loading: boolean
  error: Error | null
}

export interface RecordResponseDeps {
  getItems: () => RuntimeItem[]
  setItems: (items: RuntimeItem[]) => void
  getIsLocked: () => boolean
  persistStatus: (status: string) => Promise<void>
}

export async function performRecordResponse(
  itemId: string,
  response: ItemResponse,
  deps: RecordResponseDeps
): Promise<void> {
  if (deps.getIsLocked()) {
    throw new LockError()
  }

  const prevItems = deps.getItems()
  const updated = prevItems.map(item =>
    item.id === itemId ? { ...item, response } : item
  )
  deps.setItems(updated)

  try {
    const hasAny = updated.some(i => i.response !== null)
    const allDone = updated.every(i => i.response !== null)
    const newStatus = allDone ? 'complete' : hasAny ? 'in_progress' : 'pending'
    await deps.persistStatus(newStatus)
  } catch (err) {
    deps.setItems(prevItems)
    throw err
  }
}

export interface SignDeps {
  getIsLocked: () => boolean
  setIsLocked: (locked: boolean) => void
  setSignature: (sig: Signature) => void
  persistStatus: (status: string) => Promise<void>
}

export async function performSign(signerId: string, deps: SignDeps): Promise<void> {
  if (deps.getIsLocked()) return

  const sig: Signature = { signerId, signedAt: new Date().toISOString() }
  deps.setIsLocked(true)
  deps.setSignature(sig)

  try {
    await deps.persistStatus('complete')
  } catch (err) {
    deps.setIsLocked(false)
    throw err
  }
}

export function deriveProgress(items: RuntimeItem[]): Progress {
  let complete = 0
  let fail = 0
  let na = 0
  let remaining = 0

  for (const item of items) {
    if (item.response === 'pass') complete++
    else if (item.response === 'fail') fail++
    else if (item.response === 'na') na++
    else remaining++
  }

  return { complete, fail, na, remaining, total: items.length }
}

function buildItems(steps: unknown[]): RuntimeItem[] {
  return steps.map((step, idx) => ({
    id: `item-${idx}`,
    label: typeof step === 'string' ? step : String(step),
    response: null,
    notes: '',
  }))
}

export function useL2InstanceRuntime(
  projectId: string,
  instanceId: string
): L2InstanceRuntimeResult {
  const [instance, setInstance] = useState<Instance | null>(null)
  const [items, setItems] = useState<RuntimeItem[]>([])
  const [isLocked, setIsLocked] = useState(false)
  const [signature, setSignature] = useState<Signature | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    getInstance(projectId, instanceId)
      .then(inst => {
        if (cancelled) return
        setInstance(inst)
        const steps = Array.isArray(inst) ? [] : []
        setItems(buildItems(steps))
        setIsLocked(inst.status === 'complete')
        setLoading(false)
      })
      .catch(err => {
        if (cancelled) return
        setError(err instanceof Error ? err : new Error(String(err)))
        setLoading(false)
      })

    return () => { cancelled = true }
  }, [projectId, instanceId])

  const persistStatus = useCallback(async (status: string) => {
    await updateInstanceStatus(projectId, instanceId, status)
  }, [projectId, instanceId])

  const itemsRef = { current: items }
  itemsRef.current = items
  const isLockedRef = { current: isLocked }
  isLockedRef.current = isLocked

  const recordResponse = useCallback(async (itemId: string, response: ItemResponse) => {
    await performRecordResponse(itemId, response, {
      getItems: () => itemsRef.current,
      setItems,
      getIsLocked: () => isLockedRef.current,
      persistStatus,
    })
  }, [persistStatus])

  const sign = useCallback(async (signerId: string) => {
    await performSign(signerId, {
      getIsLocked: () => isLockedRef.current,
      setIsLocked,
      setSignature,
      persistStatus,
    })
  }, [persistStatus])

  const progress = deriveProgress(items)

  return {
    items,
    progress,
    recordResponse,
    sign,
    isLocked,
    signature,
    instance,
    loading,
    error,
  }
}
