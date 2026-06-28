'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  listAssets,
  listAssetTypes,
  type Asset,
  type AssetType,
  type AssetStatus,
} from './api'
import { derivePhase, type PhaseInstance } from './derivePhase'
import { listInstances, type Instance } from '@/contexts/commissioning_execution/api'
import {
  WT,
  WPill,
  WSectionLabel,
  WSkeleton,
  WEmpty,
  WBox,
} from '@/lib/frontend-kit'

const STATUS_TONE: Record<AssetStatus, 'ok' | 'warn' | 'ink'> = {
  active: 'ok',
  retired: 'warn',
  decommissioned: 'warn',
}

const PHASE_LABEL: Record<string, string> = {
  'pre-install': 'Pre-install',
  L2: 'Pre-functional',
  L3: 'Functional',
  L4: 'Functional',
  L5: 'Operations',
}

interface Props {
  projectId: string
  assetId: string
}

export function AssetDevices({ projectId, assetId }: Props) {
  const router = useRouter()
  const [children, setChildren] = useState<Asset[]>([])
  const [typeMap, setTypeMap] = useState(new Map<string, AssetType>())
  const [instancesByAsset, setInstancesByAsset] = useState(new Map<string, Instance[]>())
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [childAssets, assetTypes, allInstances] = await Promise.all([
      listAssets(projectId, { parent_asset_id: assetId }),
      listAssetTypes(projectId),
      listInstances(projectId),
    ])
    setChildren(childAssets)
    setTypeMap(new Map(assetTypes.map(t => [t.id, t])))
    const byAsset = new Map<string, Instance[]>()
    for (const inst of allInstances) {
      if (inst.asset_id) {
        const arr = byAsset.get(inst.asset_id) ?? []
        arr.push(inst)
        byAsset.set(inst.asset_id, arr)
      }
    }
    setInstancesByAsset(byAsset)
    setLoading(false)
  }, [projectId, assetId])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, background: 'var(--ui-bg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <WSectionLabel tone="primary">
            {loading ? 'Sub-assets' : `${children.length} device${children.length !== 1 ? 's' : ''} · sub-assets`}
          </WSectionLabel>
        </div>
      </div>

      {loading ? (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ padding: '10px 14px', borderBottom: '1px solid var(--ui-line)', display: 'flex', gap: 16 }}>
              <WSkeleton width={60} />
              <WSkeleton width={140} />
              <WSkeleton width={90} />
              <WSkeleton width={80} />
              <WSkeleton width={80} />
            </div>
          ))}
        </WBox>
      ) : children.length === 0 ? (
        <WEmpty
          title="No sub-assets"
          subtitle="Child assets of this asset will appear here."
        />
      ) : (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '80px 1.2fr 110px 110px 110px',
            padding: '8px 14px',
            borderBottom: '1px solid var(--ui-line)',
            background: 'var(--ui-panel-2)',
          }}>
            {['Tag', 'Type', 'Status', 'Cx progress', 'Phase'].map(h => (
              <WT key={h} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</WT>
            ))}
          </div>
          {children.map((child, i) => {
            const childInstances: PhaseInstance[] = (instancesByAsset.get(child.id) ?? []).map(inst => ({
              level: inst.level,
              status: inst.status,
            }))
            const phase = derivePhase(childInstances)
            const phaseLabel = PHASE_LABEL[phase] ?? phase
            const activeCount = childInstances.filter(inst => inst.status === 'in_progress').length
            const cxProgress = childInstances.length === 0
              ? '—'
              : `${activeCount} active`

            return (
              <div
                key={child.id}
                data-testid="device-row"
                onClick={() => router.push(`/project/${projectId}/assets/${child.id}`)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 1.2fr 110px 110px 110px',
                  padding: '9px 14px',
                  borderBottom: i < children.length - 1 ? '1px solid var(--ui-line)' : 'none',
                  alignItems: 'center',
                  cursor: 'pointer',
                  background: 'transparent',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <WT size={12} mono weight={500}>{child.tag}</WT>
                <WT size={11.5} color="ink-soft">{typeMap.get(child.asset_type_id)?.name ?? '—'}</WT>
                <WPill tone={STATUS_TONE[child.status]} filled size="sm">{child.status}</WPill>
                <WT size={11.5} color="ink-soft">{cxProgress}</WT>
                <WT size={11.5} color="ink-soft">{phaseLabel}</WT>
              </div>
            )
          })}
        </WBox>
      )}
    </div>
  )
}
