'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export type FilterKey = 'status' | 'space' | 'system' | 'type' | 'parent' | 'view'

const FILTER_KEYS: FilterKey[] = ['status', 'space', 'system', 'type', 'parent', 'view']

export interface AssetFilters {
  status?: string
  space?: string
  system?: string
  type?: string
  parent?: string
  view?: string
}

export interface SavedView {
  id: string
  label: string
  filters: AssetFilters
}

export interface UseUrlFiltersResult {
  filters: AssetFilters
  setFilter: (key: FilterKey, value: string) => void
  clearFilter: (key: FilterKey) => void
  clearAll: () => void
  applyPreset: (preset: SavedView) => void
  activePresetId: (presets: SavedView[]) => string | null
}

function filtersMatch(a: AssetFilters, b: AssetFilters): boolean {
  for (const key of FILTER_KEYS) {
    if ((a[key] ?? undefined) !== (b[key] ?? undefined)) return false
  }
  return true
}

export function useUrlFilters(): UseUrlFiltersResult {
  const router = useRouter()
  const searchParams = useSearchParams()

  const filters: AssetFilters = {}
  for (const key of FILTER_KEYS) {
    const val = searchParams.get(key)
    if (val !== null) {
      filters[key] = val
    }
  }

  function setFilter(key: FilterKey, value: string): void {
    const params = new URLSearchParams(searchParams.toString())
    params.set(key, value)
    router.replace(`?${params.toString()}`)
  }

  function clearFilter(key: FilterKey): void {
    const params = new URLSearchParams(searchParams.toString())
    params.delete(key)
    const qs = params.toString()
    router.replace(qs ? `?${qs}` : '?')
  }

  function clearAll(): void {
    const params = new URLSearchParams(searchParams.toString())
    for (const key of FILTER_KEYS) {
      params.delete(key)
    }
    const qs = params.toString()
    router.replace(qs ? `?${qs}` : '?')
  }

  function applyPreset(preset: SavedView): void {
    const params = new URLSearchParams(searchParams.toString())
    for (const key of FILTER_KEYS) {
      params.delete(key)
    }
    for (const key of FILTER_KEYS) {
      const val = preset.filters[key]
      if (val !== undefined) {
        params.set(key, val)
      }
    }
    const qs = params.toString()
    router.replace(qs ? `?${qs}` : '?')
  }

  function activePresetId(presets: SavedView[]): string | null {
    for (const preset of presets) {
      if (filtersMatch(filters, preset.filters)) return preset.id
    }
    return null
  }

  return { filters, setFilter, clearFilter, clearAll, applyPreset, activePresetId }
}
