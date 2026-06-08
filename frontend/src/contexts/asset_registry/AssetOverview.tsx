'use client'

import React from 'react'
import Link from 'next/link'
import type { Asset, AssetType, Space } from './api'
import type { Instance } from '@/contexts/commissioning_execution/api'
import { derivePhases } from './derivePhase'
import {
  WBox,
  WT,
  WSectionLabel,
  PhaseTracker,
} from '@/lib/frontend-kit'

interface Props {
  asset: Asset
  assetType: AssetType | undefined
  instances: Instance[]
  spaceMap: Map<string, Space>
  onPatch: (fields: Partial<Pick<Asset, 'manufacturer' | 'model' | 'serial' | 'vendor_name' | 'nameplate_data'>>) => Promise<void>
}

function ACard({ label, tone = 'primary', right, children, style = {} }: {
  label?: string
  tone?: 'primary' | 'ai' | 'warn' | 'ok'
  right?: React.ReactNode
  children: React.ReactNode
  style?: React.CSSProperties
}) {
  return (
    <WBox style={{ padding: 0, overflow: 'hidden', ...style }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        borderBottom: '1px solid var(--ui-line)',
        background: 'var(--ui-panel-2)',
      }}>
        {label ? <WSectionLabel tone={tone}>{label}</WSectionLabel> : null}
        {right ? right : null}
      </div>
      <div style={{ padding: 14 }}>{children}</div>
    </WBox>
  )
}

function AKV({ k, v, mono = false, link }: { k: string; v: React.ReactNode; mono?: boolean; link?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{k}</WT>
      {link ? (
        <Link href={link} style={{ fontSize: 13, fontWeight: 500, color: 'var(--ui-primary)', fontFamily: 'inherit', textDecoration: 'none' }}>
          {v}
        </Link>
      ) : (
        <WT size={13} mono={mono} weight={500}>{v}</WT>
      )}
    </div>
  )
}

export function AssetOverview({ asset, assetType, instances, spaceMap }: Props) {
  const phases = derivePhases(asset, instances)
  const space = asset.space_id ? spaceMap.get(asset.space_id) : undefined

  const kvRows: Array<{ k: string; v: React.ReactNode; mono?: boolean; link?: string }> = [
    { k: 'tag', v: asset.tag, mono: true },
    { k: 'type', v: assetType?.name ?? '—' },
    { k: 'manufacturer', v: asset.manufacturer ?? '—' },
    { k: 'model', v: asset.model ?? '—', mono: true },
    { k: 'serial no.', v: asset.serial ?? '—', mono: true },
    { k: 'vendor', v: asset.vendor_name ?? '—' },
    { k: 'space', v: space?.name ?? '—' },
    { k: 'system', v: '—' },
    ...(asset.parent_asset_id
      ? [{ k: 'parent asset', v: asset.parent_asset_id, link: `../assets/${asset.parent_asset_id}` }]
      : []),
  ]

  const currentPhase = phases.find(p => p.status === 'current')
  const doneCount = phases.filter(p => p.status === 'done').length
  const progressLabel = currentPhase
    ? `stage ${doneCount + 1} of ${phases.length} · ${currentPhase.name.toLowerCase()}`
    : `${doneCount} of ${phases.length} stages complete`

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, background: 'var(--ui-bg)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <WBox style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <WSectionLabel tone="primary">commissioning lifecycle</WSectionLabel>
            <WT size={11} mono color="ink-soft">{progressLabel}</WT>
          </div>
          <PhaseTracker phases={phases} />
        </WBox>

        <ACard label="identifying fields">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 18px' }}>
            {kvRows.map((kv, i) => (
              <AKV key={i} k={kv.k} v={kv.v} mono={kv.mono} link={kv.link} />
            ))}
          </div>
        </ACard>
      </div>
    </div>
  )
}
