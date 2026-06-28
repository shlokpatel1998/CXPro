'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  listSystems,
  listAssets,
  getAsset,
  type System,
  type Asset,
} from './api'
import {
  WT,
  WSectionLabel,
  WSkeleton,
  WEmpty,
  WBox,
} from '@/lib/frontend-kit'

interface Props {
  projectId: string
  assetId: string
}

export function AssetLinked({ projectId, assetId }: Props) {
  const router = useRouter()
  const [systems, setSystems] = useState<System[]>([])
  const [siblings, setSiblings] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const asset = await getAsset(projectId, assetId)
    const [systemsData, siblingsData] = await Promise.all([
      listSystems(projectId, { asset_id: assetId }),
      asset.parent_asset_id
        ? listAssets(projectId, { parent_asset_id: asset.parent_asset_id })
        : Promise.resolve([] as Asset[]),
    ])
    setSystems(systemsData)
    setSiblings(siblingsData.filter(a => a.id !== assetId))
    setLoading(false)
  }, [projectId, assetId])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, background: 'var(--ui-bg)' }}>
      <div style={{ marginBottom: 20 }}>
        <WSectionLabel tone="primary" style={{ marginBottom: 8 }}>
          {loading ? 'Systems' : `${systems.length} system${systems.length !== 1 ? 's' : ''}`}
        </WSectionLabel>

        {loading ? (
          <WBox style={{ padding: 0, overflow: 'hidden' }}>
            {[...Array(2)].map((_, i) => (
              <div key={i} style={{ padding: '10px 14px', borderBottom: '1px solid var(--ui-line)', display: 'flex', gap: 16 }}>
                <WSkeleton width={180} />
                <WSkeleton width={120} />
              </div>
            ))}
          </WBox>
        ) : systems.length === 0 ? (
          <WEmpty
            title="Not a member of any system"
            subtitle="Systems this asset belongs to will appear here once assigned."
          />
        ) : (
          <WBox style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.4fr 1fr',
              padding: '8px 14px',
              borderBottom: '1px solid var(--ui-line)',
              background: 'var(--ui-panel-2)',
            }}>
              {['System', 'Description'].map(h => (
                <WT key={h} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</WT>
              ))}
            </div>
            {systems.map((system, i) => (
              <div
                key={system.id}
                data-testid="linked-system-row"
                onClick={() => router.push(`/project/${projectId}/systems/${system.id}`)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.4fr 1fr',
                  padding: '9px 14px',
                  borderBottom: i < systems.length - 1 ? '1px solid var(--ui-line)' : 'none',
                  alignItems: 'center',
                  cursor: 'pointer',
                  background: 'transparent',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <WT size={13} weight={500}>{system.name}</WT>
                <WT size={12} color="ink-soft">{system.description ?? '—'}</WT>
              </div>
            ))}
          </WBox>
        )}
      </div>

      <div>
        <WSectionLabel tone="primary" style={{ marginBottom: 8 }}>
          {loading ? 'Sibling assets' : `${siblings.length} sibling asset${siblings.length !== 1 ? 's' : ''}`}
        </WSectionLabel>

        {loading ? (
          <WBox style={{ padding: 0, overflow: 'hidden' }}>
            {[...Array(2)].map((_, i) => (
              <div key={i} style={{ padding: '10px 14px', borderBottom: '1px solid var(--ui-line)', display: 'flex', gap: 16 }}>
                <WSkeleton width={80} />
                <WSkeleton width={160} />
              </div>
            ))}
          </WBox>
        ) : siblings.length === 0 ? (
          <WEmpty
            title="No sibling assets"
            subtitle="Assets sharing the same parent will appear here."
          />
        ) : (
          <WBox style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr 100px',
              padding: '8px 14px',
              borderBottom: '1px solid var(--ui-line)',
              background: 'var(--ui-panel-2)',
            }}>
              {['Tag', 'Name', 'Status'].map(h => (
                <WT key={h} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</WT>
              ))}
            </div>
            {siblings.map((sibling, i) => (
              <div
                key={sibling.id}
                data-testid="linked-sibling-row"
                onClick={() => router.push(`/project/${projectId}/assets/${sibling.id}`)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 1fr 100px',
                  padding: '9px 14px',
                  borderBottom: i < siblings.length - 1 ? '1px solid var(--ui-line)' : 'none',
                  alignItems: 'center',
                  cursor: 'pointer',
                  background: 'transparent',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <WT size={12} mono weight={500}>{sibling.tag}</WT>
                <WT size={12} color="ink-soft">{sibling.name ?? '—'}</WT>
                <WT size={12} color="ink-soft">{sibling.status}</WT>
              </div>
            ))}
          </WBox>
        )}
      </div>
    </div>
  )
}
