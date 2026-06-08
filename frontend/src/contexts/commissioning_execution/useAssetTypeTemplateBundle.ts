import { useState, useEffect, useCallback } from 'react'
import { listTemplates, linkTemplateToAssetType, unlinkTemplateFromAssetType, type Template } from './api'

export interface UseAssetTypeTemplateBundleResult {
  templates: Template[]
  link: (templateId: string) => Promise<void>
  unlink: (templateId: string) => Promise<void>
  loading: boolean
  error: Error | null
}

export async function fetchBundledTemplates(
  projectId: string,
  assetTypeId: string
): Promise<Template[]> {
  return listTemplates(projectId, { asset_type_id: assetTypeId })
}

export async function performLink(
  projectId: string,
  templateId: string,
  assetTypeId: string
): Promise<void> {
  await linkTemplateToAssetType(projectId, templateId, assetTypeId)
}

export async function performUnlink(
  projectId: string,
  templateId: string,
  assetTypeId: string
): Promise<void> {
  await unlinkTemplateFromAssetType(projectId, templateId, assetTypeId)
}

export function useAssetTypeTemplateBundle(
  projectId: string,
  assetTypeId: string
): UseAssetTypeTemplateBundleResult {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetchBundledTemplates(projectId, assetTypeId)
      .then(result => {
        if (!cancelled) {
          setTemplates(result)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)))
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [projectId, assetTypeId])

  const link = useCallback(async (templateId: string) => {
    const alreadyLinked = templates.find(t => t.id === templateId)
    if (alreadyLinked) return

    const placeholder: Template = {
      id: templateId,
      project_id: projectId,
      name: '',
      level: 'L2',
      description: null,
      steps: [],
      created_at: new Date().toISOString(),
    }
    setTemplates(prev => [...prev, placeholder])
    setError(null)

    try {
      await performLink(projectId, templateId, assetTypeId)
      const updated = await fetchBundledTemplates(projectId, assetTypeId)
      setTemplates(updated)
    } catch (err) {
      setTemplates(prev => prev.filter(t => t.id !== templateId))
      setError(err instanceof Error ? err : new Error(String(err)))
    }
  }, [projectId, assetTypeId, templates])

  const unlink = useCallback(async (templateId: string) => {
    const removed = templates.find(t => t.id === templateId)
    setTemplates(prev => prev.filter(t => t.id !== templateId))
    setError(null)

    try {
      await performUnlink(projectId, templateId, assetTypeId)
    } catch (err) {
      if (removed) {
        setTemplates(prev => [...prev, removed])
      }
      setError(err instanceof Error ? err : new Error(String(err)))
    }
  }, [projectId, assetTypeId, templates])

  return { templates, link, unlink, loading, error }
}
