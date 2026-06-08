'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useTemplatesByKind, type TemplateKind } from '@/contexts/commissioning_execution/useTemplatesByKind'
import { type Template } from '@/contexts/commissioning_execution/api'
import { type AssetType } from '@/contexts/asset_registry/api'
import {
  WFrame,
  WH,
  WT,
  WSectionLabel,
  WSkeleton,
  WEmpty,
  WBox,
  WStamp,
} from '@/lib/frontend-kit'

const KIND_OPTIONS: { id: TemplateKind; label: string }[] = [
  { id: 'asset', label: 'Asset templates' },
  { id: 'checklist', label: 'Checklist templates' },
  { id: 'test', label: 'Test templates' },
]

const DISCIPLINES = ['Mechanical', 'Electrical', 'Controls', 'Life Safety', 'Security'] as const
type Discipline = typeof DISCIPLINES[number]

const DISC_TONE: Record<Discipline, string> = {
  Mechanical: 'primary',
  Electrical: 'ai',
  Controls: 'ok',
  'Life Safety': 'warn',
  Security: 'ink',
}

function KindSegmentedControl({
  activeKind,
  counts,
  onSelect,
}: {
  activeKind: TemplateKind
  counts: Record<TemplateKind, number>
  onSelect: (kind: TemplateKind) => void
}) {
  return (
    <div style={{
      display: 'inline-flex',
      gap: 2,
      padding: 3,
      borderRadius: 8,
      background: 'var(--ui-panel-3)',
      border: '1px solid var(--ui-line)',
    }}>
      {KIND_OPTIONS.map(({ id, label }) => {
        const on = id === activeKind
        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              padding: '6px 12px',
              borderRadius: 6,
              background: on ? 'var(--ui-panel)' : 'transparent',
              border: on ? '1px solid var(--ui-line)' : '1px solid transparent',
              boxShadow: on ? 'var(--ui-shadow)' : 'none',
              cursor: 'pointer',
            }}
          >
            <WT size={12.5} weight={on ? 600 : 400} color={on ? 'ink' : 'ink-soft'}>{label}</WT>
            <span style={{
              fontFamily: 'Geist Mono',
              fontSize: 10.5,
              fontWeight: 500,
              color: on ? 'var(--ui-primary)' : 'var(--ui-ink-faint)',
              padding: '1px 6px',
              borderRadius: 999,
              background: on ? 'var(--ui-primary-soft)' : 'var(--ui-panel-3)',
            }}>
              {counts[id]}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function DisciplineSidebar({
  activeDiscipline,
  onSelect,
}: {
  activeDiscipline: string | null
  onSelect: (discipline: string | null) => void
}) {
  return (
    <div style={{
      width: 200,
      flexShrink: 0,
      borderRight: '1px solid var(--ui-line)',
      background: 'var(--ui-panel-2)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'auto',
    }}>
      <div style={{ padding: '14px 12px 8px' }}>
        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>by discipline</WT>
      </div>
      <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
        <button
          onClick={() => onSelect(null)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '7px 10px',
            borderRadius: 6,
            marginBottom: 4,
            background: activeDiscipline === null ? 'var(--ui-primary-soft)' : 'transparent',
            border: activeDiscipline === null ? '1px solid var(--ui-primary-line)' : '1px solid transparent',
            cursor: 'pointer',
            width: '100%',
            textAlign: 'left',
          }}
        >
          <WT size={13} weight={activeDiscipline === null ? 500 : 400} color={activeDiscipline === null ? 'primary' : 'ink-soft'}>All disciplines</WT>
        </button>
        {DISCIPLINES.map((name) => {
          const on = name === activeDiscipline
          const tone = DISC_TONE[name]
          return (
            <button
              key={name}
              onClick={() => onSelect(name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '7px 10px',
                borderRadius: 6,
                background: on ? 'var(--ui-primary-soft)' : 'transparent',
                border: on ? '1px solid var(--ui-primary-line)' : '1px solid transparent',
                cursor: 'pointer',
                width: '100%',
                textAlign: 'left',
              }}
            >
              <span style={{
                width: 9,
                height: 9,
                borderRadius: 3,
                background: `var(--ui-${tone === 'ink' ? 'ink-faint' : tone})`,
                flexShrink: 0,
              }} />
              <WT size={13} weight={on ? 500 : 400} color={on ? 'primary' : 'ink'} style={{ flex: 1 }}>{name}</WT>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function isTemplate(item: Template | AssetType): item is Template {
  return 'level' in item
}

function TemplatesContent({ projectId }: { projectId: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawKind = searchParams.get('kind')
  const activeKind: TemplateKind = (rawKind === 'checklist' || rawKind === 'test') ? rawKind : 'asset'

  const rawDiscipline = searchParams.get('discipline')
  const activeDiscipline: string | null = rawDiscipline && (DISCIPLINES as readonly string[]).includes(rawDiscipline)
    ? rawDiscipline
    : null

  const { items, loading } = useTemplatesByKind({ projectId, kind: activeKind, discipline: activeDiscipline ?? undefined })

  const { items: assetItems, loading: loadingAsset } = useTemplatesByKind({ projectId, kind: 'asset', discipline: activeDiscipline ?? undefined })
  const { items: checklistItems, loading: loadingChecklist } = useTemplatesByKind({ projectId, kind: 'checklist', discipline: activeDiscipline ?? undefined })
  const { items: testItems, loading: loadingTest } = useTemplatesByKind({ projectId, kind: 'test', discipline: activeDiscipline ?? undefined })

  const counts: Record<TemplateKind, number> = {
    asset: loadingAsset ? 0 : assetItems.length,
    checklist: loadingChecklist ? 0 : checklistItems.length,
    test: loadingTest ? 0 : testItems.length,
  }

  function handleKindSelect(kind: TemplateKind) {
    const params = new URLSearchParams(searchParams.toString())
    if (kind === 'asset') {
      params.delete('kind')
    } else {
      params.set('kind', kind)
    }
    router.push(`?${params.toString()}`)
  }

  function handleDisciplineSelect(discipline: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (discipline === null) {
      params.delete('discipline')
    } else {
      params.set('discipline', discipline)
    }
    router.push(`?${params.toString()}`)
  }

  function handleRowClick(item: Template | AssetType) {
    if (activeKind === 'asset') {
      router.push(`/project/${projectId}/asset-types/${item.id}`)
    } else {
      router.push(`/project/${projectId}/test-procedure-templates/${item.id}`)
    }
  }

  return (
    <WFrame style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <div style={{
        padding: '16px 24px 14px',
        borderBottom: '1px solid var(--ui-line)',
        background: 'var(--ui-panel)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <WSectionLabel tone="primary">Templates</WSectionLabel>
            <WH size={26} style={{ marginTop: 8 }}>Templates</WH>
            <WT size={13} color="ink-soft" style={{ marginTop: 2 }}>
              Reusable configs for assets, checklists &amp; tests
            </WT>
          </div>
          <KindSegmentedControl
            activeKind={activeKind}
            counts={counts}
            onSelect={handleKindSelect}
          />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <DisciplineSidebar
          activeDiscipline={activeDiscipline}
          onSelect={handleDisciplineSelect}
        />

        <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
          {loading ? (
            <WBox style={{ padding: 0, overflow: 'hidden' }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ padding: '12px 16px', borderBottom: '1px solid var(--ui-line)', display: 'flex', gap: 16, alignItems: 'center' }}>
                  <WSkeleton width={40} />
                  <WSkeleton width={220} />
                  <WSkeleton width={80} />
                  <WSkeleton width={100} />
                </div>
              ))}
            </WBox>
          ) : items.length === 0 ? (
            <WEmpty
              title="No templates found"
              subtitle={`No ${activeKind} templates${activeDiscipline ? ` for ${activeDiscipline}` : ''} have been created yet.`}
            />
          ) : activeKind === 'asset' ? (
            <WBox style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr',
                padding: '8px 16px',
                borderBottom: '1px solid var(--ui-line)',
                background: 'var(--ui-panel-2)',
              }}>
                {['Name', 'Description'].map(h => (
                  <WT key={h} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</WT>
                ))}
              </div>
              {items.map((item, i) => {
                const at = item as AssetType
                return (
                  <div
                    key={at.id}
                    onClick={() => handleRowClick(at)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr',
                      padding: '10px 16px',
                      borderBottom: i < items.length - 1 ? '1px solid var(--ui-line)' : 'none',
                      alignItems: 'center',
                      cursor: 'pointer',
                      background: 'transparent',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <WT size={13} weight={500}>{at.name}</WT>
                    <WT size={12} color="ink-soft" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {at.description ?? '—'}
                    </WT>
                  </div>
                )
              })}
            </WBox>
          ) : (
            <WBox style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '80px 1.8fr 80px 1fr',
                padding: '8px 16px',
                borderBottom: '1px solid var(--ui-line)',
                background: 'var(--ui-panel-2)',
              }}>
                {['Level', 'Name', 'Steps', 'Description'].map(h => (
                  <WT key={h} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</WT>
                ))}
              </div>
              {items.map((item, i) => {
                if (!isTemplate(item)) return null
                const tmpl = item
                return (
                  <div
                    key={tmpl.id}
                    onClick={() => handleRowClick(tmpl)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '80px 1.8fr 80px 1fr',
                      padding: '10px 16px',
                      borderBottom: i < items.length - 1 ? '1px solid var(--ui-line)' : 'none',
                      alignItems: 'center',
                      cursor: 'pointer',
                      background: 'transparent',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--ui-panel-2)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <WStamp k="lv" v={tmpl.level} />
                    <WT size={13} weight={500}>{tmpl.name}</WT>
                    <WT size={12} color="ink-soft">{Array.isArray(tmpl.steps) ? tmpl.steps.length : '—'}</WT>
                    <WT size={12} color="ink-soft" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {tmpl.description ?? '—'}
                    </WT>
                  </div>
                )
              })}
            </WBox>
          )}
        </div>
      </div>
    </WFrame>
  )
}

function TemplatesPageInner() {
  const params = useParams()
  const router = useRouter()
  const projectId = params?.id as string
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

  return <TemplatesContent projectId={projectId} />
}

export default function TestProcedureTemplatesPage() {
  return (
    <Suspense>
      <TemplatesPageInner />
    </Suspense>
  )
}
