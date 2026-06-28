import { useState, useEffect } from 'react'
import { listAssetTypes, type AssetType } from '@/contexts/asset_registry/api'
import { listTemplates, type Template } from './api'

export type TemplateKind = 'asset' | 'checklist' | 'test'

export type TemplatesByKindItem = AssetType | Template

export interface UseTemplatesByKindParams {
  projectId: string
  kind: TemplateKind
  discipline?: string
  assetTypeId?: string
}

export interface UseTemplatesByKindResult {
  items: TemplatesByKindItem[]
  loading: boolean
  error: Error | null
}

const TEST_LEVELS = ['L1', 'L3', 'L4', 'L5'] as const

export async function fetchTemplatesByKind(
  projectId: string,
  kind: TemplateKind,
  discipline?: string,
  assetTypeId?: string
): Promise<TemplatesByKindItem[]> {
  if (kind === 'asset') {
    return listAssetTypes(projectId, { discipline })
  } else if (kind === 'checklist') {
    return listTemplates(projectId, {
      level: 'L2',
      asset_type_id: assetTypeId,
      discipline,
    })
  } else {
    const allTestItems: Template[] = []
    for (const level of TEST_LEVELS) {
      const templates = await listTemplates(projectId, {
        level,
        asset_type_id: assetTypeId,
        discipline,
      })
      allTestItems.push(...templates)
    }
    return allTestItems
  }
}

export function useTemplatesByKind({
  projectId,
  kind,
  discipline,
  assetTypeId,
}: UseTemplatesByKindParams): UseTemplatesByKindResult {
  const [items, setItems] = useState<TemplatesByKindItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetchTemplatesByKind(projectId, kind, discipline, assetTypeId)
      .then(result => {
        if (!cancelled) {
          setItems(result)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)))
          setItems([])
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [projectId, kind, discipline, assetTypeId])

  return { items, loading, error }
}
