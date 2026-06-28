'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  listInstances,
  listTemplates,
  type Instance,
  type Template,
} from '@/contexts/commissioning_execution/api'
import {
  WT,
  WPill,
  WSectionLabel,
  WSkeleton,
  WEmpty,
  WBox,
} from '@/lib/frontend-kit'

const STATUS_TONE: Record<string, 'ok' | 'warn' | 'ink' | 'primary'> = {
  complete: 'ok',
  in_progress: 'primary',
  pending: 'ink',
}

const STATUS_LABEL: Record<string, string> = {
  complete: 'Complete',
  in_progress: 'In progress',
  pending: 'Pending',
}

const LEVEL_LABEL: Record<string, string> = {
  L1: 'Factory Witness',
  L3: 'Start-Up',
  L4: 'FPT',
  L5: 'IST',
}

const LEVEL_TONE: Record<string, 'ok' | 'warn' | 'ink' | 'primary'> = {
  L1: 'ink',
  L3: 'primary',
  L4: 'warn',
  L5: 'ok',
}

const TEST_LEVELS = new Set(['L1', 'L3', 'L4', 'L5'])

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

interface Props {
  projectId: string
  assetId: string
}

export function AssetTests({ projectId, assetId }: Props) {
  const router = useRouter()
  const [instances, setInstances] = useState<Instance[]>([])
  const [templateMap, setTemplateMap] = useState(new Map<string, Template>())
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [allInstances, templates] = await Promise.all([
      listInstances(projectId, { asset_id: assetId }),
      listTemplates(projectId),
    ])
    const tests = allInstances.filter(i => TEST_LEVELS.has(i.level))
    setInstances(tests)
    setTemplateMap(new Map(templates.map(t => [t.id, t])))
    setLoading(false)
  }, [projectId, assetId])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, background: 'var(--ui-bg)' }}>
      <div style={{ marginBottom: 12 }}>
        <WSectionLabel tone="primary">
          {loading ? 'Tests' : `${instances.length} test${instances.length !== 1 ? 's' : ''}`}
        </WSectionLabel>
      </div>

      {loading ? (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} style={{ padding: '10px 14px', borderBottom: '1px solid var(--ui-line)', display: 'flex', gap: 16 }}>
              <WSkeleton width={120} />
              <WSkeleton width={180} />
              <WSkeleton width={90} />
              <WSkeleton width={60} />
              <WSkeleton width={80} />
            </div>
          ))}
        </WBox>
      ) : instances.length === 0 ? (
        <WEmpty
          title="No tests yet"
          subtitle="L1, L3, L4, and L5 test procedure instances targeting this asset will appear here."
        />
      ) : (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '140px 1.4fr 120px 80px 140px',
            padding: '8px 14px',
            borderBottom: '1px solid var(--ui-line)',
            background: 'var(--ui-panel-2)',
          }}>
            {['Level', 'Template', 'Status', 'Items', 'Last edit'].map(h => (
              <WT key={h} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</WT>
            ))}
          </div>
          {instances.map((inst, i) => {
            const tmpl = templateMap.get(inst.template_id)
            const tone = STATUS_TONE[inst.status] ?? 'ink'
            const statusLabel = STATUS_LABEL[inst.status] ?? inst.status
            const levelLabel = LEVEL_LABEL[inst.level] ?? inst.level
            const levelTone = LEVEL_TONE[inst.level] ?? 'ink'
            const totalSteps = Array.isArray(tmpl?.steps) ? tmpl.steps.length : null
            const completionRatio = totalSteps !== null
              ? inst.status === 'complete'
                ? `${totalSteps} / ${totalSteps}`
                : inst.status === 'in_progress'
                  ? `— / ${totalSteps}`
                  : `0 / ${totalSteps}`
              : '—'
            return (
              <div
                key={inst.id}
                data-testid="test-row"
                onClick={() => router.push(`/project/${projectId}/test-procedure-instances/${inst.id}/run`)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1.4fr 120px 80px 140px',
                  padding: '9px 14px',
                  borderBottom: i < instances.length - 1 ? '1px solid var(--ui-line)' : 'none',
                  alignItems: 'center',
                  cursor: 'pointer',
                  background: 'transparent',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <WPill tone={levelTone} filled={false} size="sm">{levelLabel}</WPill>
                <WT size={13} weight={500}>{tmpl?.name ?? inst.template_id}</WT>
                <WPill tone={tone} filled size="sm">{statusLabel}</WPill>
                <WT size={11.5} color="ink-soft">{completionRatio}</WT>
                <WT size={11.5} color="ink-soft">{relativeTime(inst.created_at)}</WT>
              </div>
            )
          })}
        </WBox>
      )}
    </div>
  )
}
