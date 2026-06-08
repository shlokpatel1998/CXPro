'use client'

import { useParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  getAssetType,
  listAssets,
  type AssetType,
  type Asset,
} from '@/contexts/asset_registry/api'
import {
  listTemplates,
  listInstances,
  type Template,
  type TemplateLevel,
  type Instance,
} from '@/contexts/commissioning_execution/api'
import { derivePhase, type Phase } from '@/contexts/asset_registry/derivePhase'
import { useAssetTypeTemplateBundle } from '@/contexts/commissioning_execution/useAssetTypeTemplateBundle'
import { useBreadcrumbLabel } from '@/contexts/navigation/breadcrumbLabel'
import {
  WFrame,
  WH,
  WT,
  WPill,
  WSectionLabel,
  WSkeleton,
  WEmpty,
  WBox,
  WStamp,
  WBtn,
  WIcon,
} from '@/lib/frontend-kit'

const LEVEL_TONE: Record<TemplateLevel, 'ok' | 'ai' | 'ink' | 'primary' | 'warn'> = {
  L1: 'ink',
  L2: 'ok',
  L3: 'primary',
  L4: 'warn',
  L5: 'ai',
}

const LEVEL_LABEL: Record<TemplateLevel, string> = {
  L1: 'Factory Witness',
  L2: 'Checklist',
  L3: 'Start-Up',
  L4: 'FPT',
  L5: 'IST',
}

function TemplatePicker({
  projectId,
  assetTypeId,
  bundledIds,
  onSelect,
  onClose,
}: {
  projectId: string
  assetTypeId: string
  bundledIds: Set<string>
  onSelect: (templateId: string) => void
  onClose: () => void
}) {
  const [candidates, setCandidates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listTemplates(projectId)
      .then(all => {
        setCandidates(all.filter(t => !bundledIds.has(t.id)))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [projectId, bundledIds])

  const grouped = candidates.reduce<Record<string, Template[]>>((acc, t) => {
    if (!acc[t.level]) acc[t.level] = []
    acc[t.level].push(t)
    return acc
  }, {})

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div style={{
        width: 480, maxHeight: 560,
        background: 'var(--ui-panel)', borderRadius: 10,
        border: '1px solid var(--ui-line)',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <WH size={15} weight={600}>Attach template</WH>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <WIcon glyph="✕" color="ink-soft" size={13} />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {loading ? (
            <div style={{ padding: '16px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <WSkeleton width="100%" height="32px" />
              <WSkeleton width="100%" height="32px" />
              <WSkeleton width="80%" height="32px" />
            </div>
          ) : candidates.length === 0 ? (
            <div style={{ padding: 16 }}>
              <WEmpty title="No candidates" subtitle="All available templates are already bundled." />
            </div>
          ) : (
            (['L2', 'L1', 'L3', 'L4', 'L5'] as TemplateLevel[]).map(level => {
              const items = grouped[level]
              if (!items?.length) return null
              return (
                <div key={level}>
                  <div style={{ padding: '8px 16px 4px' }}>
                    <WSectionLabel tone={LEVEL_TONE[level]}>{LEVEL_LABEL[level]} templates</WSectionLabel>
                  </div>
                  {items.map(t => (
                    <div
                      key={t.id}
                      onClick={() => { onSelect(t.id); onClose() }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '9px 16px', cursor: 'pointer', background: 'transparent',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <WStamp k="lv" v={t.level} />
                      <WT size={13} style={{ flex: 1 }}>{t.name}</WT>
                      <WT size={11} color="ink-faint" mono>attach →</WT>
                    </div>
                  ))}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

function BundledTemplatesSection({
  projectId,
  assetTypeId,
}: {
  projectId: string
  assetTypeId: string
}) {
  const { templates, link, unlink, loading, error } = useAssetTypeTemplateBundle(projectId, assetTypeId)
  const [pickerOpen, setPickerOpen] = useState(false)

  const bundledIds = new Set(templates.map(t => t.id))

  const grouped = templates.reduce<Record<string, Template[]>>((acc, t) => {
    if (!acc[t.level]) acc[t.level] = []
    acc[t.level].push(t)
    return acc
  }, {})

  const levelOrder: TemplateLevel[] = ['L2', 'L1', 'L3', 'L4', 'L5']

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <WSectionLabel tone="primary">Bundled templates ({templates.length})</WSectionLabel>
        <WBtn
          variant="outline"
          tone="primary"
          size="sm"
          onClick={() => setPickerOpen(true)}
        >
          + Attach template
        </WBtn>
      </div>

      {error && (
        <div style={{ padding: '8px 12px', borderRadius: 6, background: 'var(--ui-warn-soft)', border: '1px solid var(--ui-warn-line)', marginBottom: 10 }}>
          <WT size={12} color="warn">{error.message}</WT>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <WSkeleton width="100%" height="36px" />
          <WSkeleton width="90%" height="36px" />
        </div>
      ) : templates.length === 0 ? (
        <WEmpty title="No bundled templates" subtitle="Attach checklist and test templates that every asset of this type should inherit." />
      ) : (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          {levelOrder.flatMap(level => {
            const items = grouped[level]
            if (!items?.length) return []
            return items.map((tmpl, i) => {
              const isLast = i === items.length - 1 && levelOrder.slice(levelOrder.indexOf(level) + 1).every(l => !grouped[l]?.length)
              return (
                <div
                  key={tmpl.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 14px',
                    borderBottom: isLast ? 'none' : '1px solid var(--ui-line)',
                  }}
                >
                  <WStamp k="lv" v={tmpl.level} />
                  <WT size={13} weight={500} style={{ flex: 1 }}>
                    {tmpl.name || <span style={{ color: 'var(--ui-ink-faint)', fontStyle: 'italic' }}>loading…</span>}
                  </WT>
                  <WPill tone={LEVEL_TONE[tmpl.level as TemplateLevel] ?? 'ink'} size="sm">
                    {LEVEL_LABEL[tmpl.level as TemplateLevel] ?? tmpl.level}
                  </WPill>
                  <button
                    onClick={() => unlink(tmpl.id)}
                    title="Remove template"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      padding: '2px 4px', borderRadius: 4, display: 'flex', alignItems: 'center',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-warn-soft)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    <WIcon glyph="✕" color="ink-soft" size={12} />
                  </button>
                </div>
              )
            })
          })}
        </WBox>
      )}

      {pickerOpen && (
        <TemplatePicker
          projectId={projectId}
          assetTypeId={assetTypeId}
          bundledIds={bundledIds}
          onSelect={link}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  )
}

const PHASE_LABEL: Record<Phase, string> = {
  'pre-install': 'Pre-install',
  'L2': 'Pre-functional',
  'L3': 'Start-Up',
  'L4': 'FPT',
  'L5': 'IST',
}

function AssetTypeDetailContent({ projectId, assetTypeId }: { projectId: string; assetTypeId: string }) {
  const router = useRouter()
  const { setEntityLabel } = useBreadcrumbLabel()
  const [assetType, setAssetType] = useState<AssetType | null>(null)
  const [assets, setAssets] = useState<Asset[]>([])
  const [instancesByAsset, setInstancesByAsset] = useState<Map<string, Instance[]>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      getAssetType(projectId, assetTypeId),
      listAssets(projectId, { asset_type_id: assetTypeId }),
      listInstances(projectId),
    ]).then(([atData, assetData, instanceData]) => {
      setAssetType(atData)
      setEntityLabel(atData.name)
      setAssets(assetData)
      const map = new Map<string, Instance[]>()
      for (const inst of instanceData) {
        if (!inst.asset_id) continue
        if (!map.has(inst.asset_id)) map.set(inst.asset_id, [])
        map.get(inst.asset_id)!.push(inst)
      }
      setInstancesByAsset(map)
      setLoading(false)
    }).catch(() => {
      setError('Failed to load asset type.')
      setLoading(false)
    })
  }, [projectId, assetTypeId, setEntityLabel])

  if (loading) {
    return (
      <WFrame style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel)' }}>
          <WSkeleton width={200} height="28px" />
        </div>
        <div style={{ padding: 18 }}>
          <WSkeleton width="100%" height="120px" />
        </div>
      </WFrame>
    )
  }

  if (error || !assetType) {
    return (
      <WFrame style={{ padding: 24 }}>
        <WEmpty title="Asset type not found" subtitle={error ?? 'This asset type may have been deleted.'} />
      </WFrame>
    )
  }

  return (
    <WFrame style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <div style={{
        padding: '14px 20px 12px',
        borderBottom: '1px solid var(--ui-line)',
        background: 'var(--ui-panel)',
        flexShrink: 0,
      }}>
        <WSectionLabel tone="primary">Setup · Asset Types</WSectionLabel>
        <WH size={22} style={{ marginTop: 4 }}>{assetType.name}</WH>
        {assetType.description && (
          <WT size={13} color="ink-soft" style={{ marginTop: 6 }}>{assetType.description}</WT>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <BundledTemplatesSection projectId={projectId} assetTypeId={assetTypeId} />

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <WSectionLabel tone="ink">Live assets ({assets.length})</WSectionLabel>
          </div>
          {assets.length === 0 ? (
            <WEmpty title="No live assets yet" subtitle="Assets registered with this type will appear here." />
          ) : (
            <WBox style={{ padding: 0, overflow: 'hidden' }}>
              {assets.map((asset, i) => (
                <div
                  key={asset.id}
                  onClick={() => router.push(`/project/${projectId}/assets/${asset.id}`)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 14px',
                    borderBottom: i < assets.length - 1 ? '1px solid var(--ui-line)' : 'none',
                    cursor: 'pointer',
                    background: 'transparent',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <WT size={12} mono weight={500} style={{ flex: 1 }}>{asset.tag}</WT>
                  <WPill tone={asset.status === 'active' ? 'ok' : 'warn'} size="sm">{asset.status}</WPill>
                  <WT size={12} color="ink-soft" style={{ minWidth: 90, textAlign: 'right' }}>
                    {PHASE_LABEL[derivePhase(instancesByAsset.get(asset.id) ?? [])]}
                  </WT>
                </div>
              ))}
            </WBox>
          )}
        </div>
      </div>
    </WFrame>
  )
}

function AssetTypeDetailPageInner() {
  const params = useParams()
  const router = useRouter()
  const projectId = params?.id as string
  const assetTypeId = params?.assetTypeId as string
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user) { router.push('/auth'); return }
      setReady(true)
    })
  }, [router])

  if (!ready) {
    return (
      <WFrame style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <WSkeleton width={200} />
      </WFrame>
    )
  }

  return <AssetTypeDetailContent projectId={projectId} assetTypeId={assetTypeId} />
}

export default function AssetTypeDetailPage() {
  return (
    <Suspense>
      <AssetTypeDetailPageInner />
    </Suspense>
  )
}
