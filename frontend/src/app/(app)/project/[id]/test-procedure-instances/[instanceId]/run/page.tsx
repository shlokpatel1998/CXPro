'use client'

import { useParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  useL2InstanceRuntime,
  type RuntimeItem,
  type ItemResponse,
} from '@/contexts/commissioning_execution/L2InstanceRuntime'
import { getTemplate, type Template } from '@/contexts/commissioning_execution/api'
import {
  WFrame,
  WH,
  WT,
  WBtn,
  WLiveDot,
  WSectionLabel,
  WSkeleton,
  WEmpty,
  WStamp,
  WBar,
} from '@/lib/frontend-kit'

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function formatDate(isoStr: string): string {
  return new Date(isoStr).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isMobile
}

function ItemRow({
  item,
  index,
  onResponse,
  disabled,
}: {
  item: RuntimeItem
  index: number
  onResponse: (itemId: string, response: ItemResponse) => Promise<void>
  disabled: boolean
}) {
  const [localErr, setLocalErr] = useState<string | null>(null)

  async function handleResponse(r: ItemResponse) {
    setLocalErr(null)
    try {
      await onResponse(item.id, r)
    } catch (err) {
      if (err instanceof Error && err.name === 'LockError') {
        setLocalErr('This checklist is locked')
      } else {
        setLocalErr('Failed to save — try again')
      }
    }
  }

  const btnBase: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 34,
    height: 28,
    borderRadius: 5,
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: '1px solid var(--ui-line-strong)',
    fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
    fontSize: 11,
    fontWeight: 600,
    background: 'transparent',
    color: 'var(--ui-ink-soft)',
    opacity: disabled ? 0.45 : 1,
    transition: 'background 120ms ease, border-color 120ms ease',
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '40px 1.8fr 108px 1fr',
      padding: '8px 18px',
      borderBottom: '1px solid var(--ui-line)',
      alignItems: 'flex-start',
      gap: 8,
      background: item.response === 'fail' ? 'var(--ui-warn-soft)' : 'transparent',
    }}>
      <WT size={11} mono color="ink-faint" style={{ paddingTop: 6 }}>{index + 1}</WT>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <WT size={12.5}>{item.label}</WT>
        {localErr && <WT size={11} color="warn">{localErr}</WT>}
      </div>
      <div style={{ display: 'flex', gap: 4, paddingTop: 2 }}>
        <button
          style={{
            ...btnBase,
            background: item.response === 'pass' ? 'var(--ui-ok)' : 'transparent',
            borderColor: item.response === 'pass' ? 'var(--ui-ok)' : 'var(--ui-line-strong)',
            color: item.response === 'pass' ? '#fff' : 'var(--ui-ok)',
          }}
          disabled={disabled}
          onClick={() => handleResponse(item.response === 'pass' ? null : 'pass')}
          title="Pass"
        >✓</button>
        <button
          style={{
            ...btnBase,
            background: item.response === 'fail' ? 'var(--ui-warn)' : 'transparent',
            borderColor: item.response === 'fail' ? 'var(--ui-warn)' : 'var(--ui-line-strong)',
            color: item.response === 'fail' ? '#fff' : 'var(--ui-warn)',
          }}
          disabled={disabled}
          onClick={() => handleResponse(item.response === 'fail' ? null : 'fail')}
          title="Fail"
        >✕</button>
        <button
          style={{
            ...btnBase,
            background: item.response === 'na' ? 'var(--ui-ink-soft)' : 'transparent',
            borderColor: item.response === 'na' ? 'var(--ui-ink-soft)' : 'var(--ui-line-strong)',
            color: item.response === 'na' ? '#fff' : 'var(--ui-ink-soft)',
          }}
          disabled={disabled}
          onClick={() => handleResponse(item.response === 'na' ? null : 'na')}
          title="N/A"
        >/</button>
      </div>
      <textarea
        disabled={disabled}
        value={item.notes}
        placeholder="Notes…"
        style={{
          width: '100%',
          minHeight: 32,
          resize: 'vertical',
          fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
          fontSize: 12,
          color: 'var(--ui-ink)',
          background: 'transparent',
          border: '1px solid var(--ui-line)',
          borderRadius: 5,
          padding: '4px 8px',
          outline: 'none',
          opacity: disabled ? 0.45 : 1,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        readOnly
      />
    </div>
  )
}

function MobileResponseBtn({
  label,
  active,
  tone,
  disabled,
  onClick,
}: {
  label: string
  active: boolean
  tone: 'ok' | 'warn' | 'ink'
  disabled: boolean
  onClick: () => void
}) {
  const colorMap = { ok: 'var(--ui-ok)', warn: 'var(--ui-warn)', ink: 'var(--ui-ink-soft)' }
  const color = colorMap[tone]
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        flex: 1,
        minHeight: 56,
        borderRadius: 10,
        border: `2px solid ${active ? color : 'var(--ui-line-strong)'}`,
        background: active ? color : 'transparent',
        color: active ? '#fff' : color,
        fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
        fontSize: 15,
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'background 120ms ease, border-color 120ms ease',
      }}
    >{label}</button>
  )
}

function MobileChrome({
  items,
  progress,
  recordResponse,
  sign,
  isLocked,
  signature,
  userId,
  userName,
  templateName,
  assetTag,
  onBack,
}: {
  items: RuntimeItem[]
  progress: { complete: number; fail: number; na: number; remaining: number; total: number }
  recordResponse: (itemId: string, response: ItemResponse) => Promise<void>
  sign: (signerId: string) => Promise<void>
  isLocked: boolean
  signature: { signerId: string; signedAt: string } | null
  userId: string | null
  userName: string | null
  templateName: string
  assetTag: string
  onBack: () => void
}) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [localErr, setLocalErr] = useState<string | null>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [signError, setSignError] = useState<string | null>(null)
  const [signing, setSigning] = useState(false)

  const pct = progress.total > 0 ? Math.round(((progress.complete + progress.fail + progress.na) / progress.total) * 100) : 0
  const item = items[currentIdx] ?? null
  const isLast = currentIdx >= items.length - 1

  async function handleResponse(r: ItemResponse) {
    if (!item) return
    setLocalErr(null)
    try {
      await recordResponse(item.id, r)
    } catch (err) {
      if (err instanceof Error && err.name === 'LockError') {
        setLocalErr('This checklist is locked')
      } else {
        setLocalErr('Failed to save — try again')
      }
    }
  }

  async function handleSign() {
    if (!userId) return
    setSignError(null)
    setSigning(true)
    try {
      await sign(userId)
    } catch (err) {
      setSignError(err instanceof Error ? err.message : 'Failed to sign — try again')
    } finally {
      setSigning(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--ui-bg)' }}>
      {/* Locked banner */}
      {isLocked && signature && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 16px',
          background: 'var(--ui-ink-soft)', color: '#fff', flexShrink: 0,
        }}>
          <span style={{ fontSize: 14 }}>🔒</span>
          <WT size={12} style={{ color: '#fff', fontWeight: 600 }}>
            Locked by {signature.signerId === userId && userName ? userName : signature.signerId} on {formatDate(signature.signedAt)}
          </WT>
        </div>
      )}

      {/* Sticky progress bar */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
        padding: '10px 16px 8px',
        background: 'var(--ui-panel)',
        borderBottom: '1px solid var(--ui-line)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <WT size={12} weight={600}>{templateName}</WT>
          <WT size={11} color="ink-soft">{assetTag}</WT>
        </div>
        <WBar value={pct} style={{ height: 6 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <WT size={10.5} mono color="ink-faint">{pct}% complete</WT>
          <WT size={10.5} mono color="ink-soft">{progress.complete + progress.fail + progress.na} / {progress.total}</WT>
        </div>
      </div>

      {showSummary ? (
        /* Summary / sign view */
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          <WH size={18} weight={600} style={{ marginBottom: 12 }}>Summary</WH>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 20 }}>
            {([
              ['Pass', progress.complete, 'ok'],
              ['Fail', progress.fail, 'warn'],
              ['N/A', progress.na, 'ink-soft'],
              ['Remaining', progress.remaining, 'ink-faint'],
            ] as [string, number, string][]).map(([label, count, tone]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <WT size={14} color={tone as 'ok' | 'warn' | 'ink-soft' | 'ink-faint'}>{label}</WT>
                <WT size={14} mono color={tone as 'ok' | 'warn' | 'ink-soft' | 'ink-faint'}>{count}</WT>
              </div>
            ))}
          </div>
          {signError && <WT size={12} color="warn" style={{ marginBottom: 8 }}>{signError}</WT>}
          {!isLocked && (
            <button
              disabled={!userId || progress.remaining > 0 || signing}
              onClick={handleSign}
              style={{
                width: '100%', minHeight: 56, borderRadius: 10,
                background: !userId || progress.remaining > 0 || signing ? 'var(--ui-line-strong)' : 'var(--ui-primary)',
                color: '#fff', border: 'none',
                fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
                fontSize: 16, fontWeight: 700,
                cursor: !userId || progress.remaining > 0 || signing ? 'not-allowed' : 'pointer',
                opacity: !userId || progress.remaining > 0 || signing ? 0.5 : 1,
              }}
            >🔒 Sign &amp; Lock</button>
          )}
          <div style={{ marginTop: 16 }}>
            <WBtn variant="ghost" tone="primary" size="sm" onClick={() => setShowSummary(false)}>← Back to items</WBtn>
          </div>
        </div>
      ) : (
        /* One-item-at-a-time view */
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 16, gap: 16 }}>
          {item ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <WT size={11} mono color="ink-faint">Item {currentIdx + 1} of {items.length}</WT>
              </div>

              <WT size={16} weight={500} style={{ lineHeight: 1.4 }}>{item.label}</WT>

              {localErr && <WT size={12} color="warn">{localErr}</WT>}

              {/* Large Pass/Fail/N/A buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                <MobileResponseBtn
                  label="Pass ✓"
                  active={item.response === 'pass'}
                  tone="ok"
                  disabled={isLocked}
                  onClick={() => handleResponse(item.response === 'pass' ? null : 'pass')}
                />
                <MobileResponseBtn
                  label="Fail ✕"
                  active={item.response === 'fail'}
                  tone="warn"
                  disabled={isLocked}
                  onClick={() => handleResponse(item.response === 'fail' ? null : 'fail')}
                />
                <MobileResponseBtn
                  label="N/A"
                  active={item.response === 'na'}
                  tone="ink"
                  disabled={isLocked}
                  onClick={() => handleResponse(item.response === 'na' ? null : 'na')}
                />
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(i => i - 1)}
                  style={{
                    flex: 1, minHeight: 48, borderRadius: 10,
                    border: '1px solid var(--ui-line-strong)',
                    background: 'transparent',
                    fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
                    fontSize: 14, fontWeight: 600,
                    color: currentIdx === 0 ? 'var(--ui-ink-faint)' : 'var(--ui-ink)',
                    cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
                    opacity: currentIdx === 0 ? 0.4 : 1,
                  }}
                >← Prev</button>
                {isLast ? (
                  <button
                    onClick={() => setShowSummary(true)}
                    style={{
                      flex: 1, minHeight: 48, borderRadius: 10,
                      border: 'none',
                      background: 'var(--ui-primary)',
                      fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
                      fontSize: 14, fontWeight: 600, color: '#fff',
                      cursor: 'pointer',
                    }}
                  >Review &amp; Sign →</button>
                ) : (
                  <button
                    onClick={() => setCurrentIdx(i => i + 1)}
                    style={{
                      flex: 1, minHeight: 48, borderRadius: 10,
                      border: 'none',
                      background: 'var(--ui-primary)',
                      fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif',
                      fontSize: 14, fontWeight: 600, color: '#fff',
                      cursor: 'pointer',
                    }}
                  >Next →</button>
                )}
              </div>
            </>
          ) : (
            <WEmpty title="No items" subtitle="This checklist template has no steps configured." />
          )}
        </div>
      )}

      {/* Back nav */}
      <div style={{ padding: '8px 16px', borderTop: '1px solid var(--ui-line)', background: 'var(--ui-panel)', flexShrink: 0 }}>
        <WBtn variant="ghost" tone="primary" size="sm" onClick={onBack}>← back</WBtn>
      </div>
    </div>
  )
}

function RunPageContent() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string
  const instanceId = params.instanceId as string

  const [userId, setUserId] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)
  const [template, setTemplate] = useState<Template | null>(null)
  const [templateLoading, setTemplateLoading] = useState(true)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [signError, setSignError] = useState<string | null>(null)
  const [signing, setSigning] = useState(false)

  const isMobile = useIsMobile()

  const { items, progress, recordResponse, sign, isLocked, signature, instance, loading, error } =
    useL2InstanceRuntime(projectId, instanceId)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null)
      const meta = data.user?.user_metadata
      setUserName(meta?.full_name ?? data.user?.email ?? null)
    })
  }, [])

  useEffect(() => {
    if (!instance?.template_id) return
    setTemplateLoading(true)
    getTemplate(projectId, instance.template_id)
      .then(t => { setTemplate(t); setTemplateLoading(false) })
      .catch(() => setTemplateLoading(false))
  }, [projectId, instance?.template_id])

  const pct = progress.total > 0 ? Math.round(((progress.complete + progress.fail + progress.na) / progress.total) * 100) : 0

  async function handleSign() {
    if (!userId) return
    setSignError(null)
    setSigning(true)
    try {
      await sign(userId)
    } catch (err) {
      setSignError(err instanceof Error ? err.message : 'Failed to sign — try again')
    } finally {
      setSigning(false)
    }
  }

  if (loading || templateLoading) {
    return (
      <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--ui-line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <WSkeleton width={200} height="16px" />
          <WSkeleton width={320} height="22px" />
          <WSkeleton width={240} height="14px" />
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <WT color="ink-faint">Loading checklist…</WT>
        </div>
      </WFrame>
    )
  }

  if (error) {
    return (
      <WFrame style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--ui-bg)' }}>
        <WEmpty title="Failed to load checklist" subtitle={error.message} />
      </WFrame>
    )
  }

  const templateName = template?.name ?? 'Checklist'
  const assetTag = instance?.asset_id ? `Asset ${instance.asset_id.slice(0, 8)}` : '—'
  const statusLabel = isLocked ? 'locked' : instance?.status === 'in_progress' ? 'in progress' : instance?.status ?? 'pending'
  const statusTone = isLocked ? 'ink' : instance?.status === 'in_progress' ? 'primary' : 'ink'

  if (isMobile) {
    return (
      <WFrame style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
        <MobileChrome
          items={items}
          progress={progress}
          recordResponse={recordResponse}
          sign={sign}
          isLocked={isLocked}
          signature={signature}
          userId={userId}
          userName={userName}
          templateName={templateName}
          assetTag={assetTag}
          onBack={() => router.back()}
        />
      </WFrame>
    )
  }

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      {/* Locked banner */}
      {isLocked && signature && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 24px',
          background: 'var(--ui-ink-soft)',
          color: '#fff',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 16 }}>🔒</span>
          <WT size={13} style={{ color: '#fff', fontWeight: 600 }}>
            Locked by {signature.signerId === userId && userName ? userName : signature.signerId} on {formatDate(signature.signedAt)}
          </WT>
        </div>
      )}

      {/* Doc header */}
      <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel)', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <WStamp k="form" v={instanceId.slice(0, 8).toUpperCase()} />
              <WStamp k="level" v="L2" />
              {template && <WStamp k="tpl" v={template.name.toLowerCase().replace(/\s+/g, '.')} />}
            </div>
            <WH size={20} weight={600}>{templateName} · {assetTag}</WH>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 9px', borderRadius: 999,
                border: `1px solid var(--ui-${statusTone}-line)`,
                background: `var(--ui-${statusTone}-soft)`,
              }}>
                {!isLocked && <WLiveDot tone={statusTone} size={6} />}
                {isLocked && <span style={{ fontSize: 10 }}>🔒</span>}
                <WT size={10.5} mono color={statusTone} style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>{statusLabel}</WT>
              </span>
              <WT size={11.5} color="ink-soft">
                {progress.complete} pass · {progress.fail} fail · {progress.na} N/A · {progress.remaining} left · {pct}%
              </WT>
              {instance?.created_at && (
                <>
                  <WT size={11.5} color="ink-faint">·</WT>
                  <WT size={11.5} color="ink-soft">last edit · {formatRelativeTime(instance.created_at)}</WT>
                </>
              )}
            </div>
            {signError && (
              <WT size={11} color="warn" style={{ marginTop: 4 }}>{signError}</WT>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <WBar value={pct} style={{ width: 80, height: 6 }} />
            {!isLocked && (
              <WBtn
                tone="primary"
                size="sm"
                onClick={handleSign}
                disabled={!userId || progress.remaining > 0 || signing}
              >
                🔒 Sign &amp; lock
              </WBtn>
            )}
          </div>
        </div>
      </div>

      {/* Body: config rail + sheet */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 0 }}>
        {/* CONFIG RAIL */}
        <div style={{ borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 14, borderBottom: '1px solid var(--ui-line)' }}>
            <WSectionLabel tone="primary">checklist config</WSectionLabel>
          </div>

          {/* Progress breakdown */}
          <div style={{ padding: 14, borderBottom: '1px solid var(--ui-line)' }}>
            <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>progress</WT>
            <WBar value={pct} style={{ marginBottom: 10 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {([
                ['Pass', progress.complete, 'ok'],
                ['Fail', progress.fail, 'warn'],
                ['N/A', progress.na, 'ink-soft'],
                ['Remaining', progress.remaining, 'ink-faint'],
              ] as [string, number, string][]).map(([label, count, tone]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <WT size={12} color={tone as 'ink-soft' | 'ink-faint' | 'ok' | 'warn'}>{label}</WT>
                  <WT size={12} mono color={tone as 'ink-soft' | 'ink-faint' | 'ok' | 'warn'}>{count}</WT>
                </div>
              ))}
            </div>
          </div>

          {/* Items list / jump nav */}
          <div style={{ padding: 14, flex: 1, overflow: 'auto' }}>
            <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>items · {progress.total}</WT>
            {items.map((item, idx) => {
              const isSelected = selectedItemId === item.id
              const dot = item.response === 'pass' ? 'ok' : item.response === 'fail' ? 'warn' : item.response === 'na' ? 'ink' : undefined
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedItemId(isSelected ? null : item.id)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                    width: '100%', padding: '5px 8px', borderRadius: 6, marginBottom: 2,
                    background: isSelected ? 'var(--ui-primary-soft)' : 'transparent',
                    border: isSelected ? '1px solid var(--ui-primary-line)' : '1px solid transparent',
                    cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                    <WT size={10.5} mono color="ink-faint">{idx + 1}</WT>
                    <WT size={12} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</WT>
                  </div>
                  {dot && <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${dot})`, flexShrink: 0 }} />}
                </button>
              )
            })}
          </div>

          {/* Navigation back */}
          <div style={{ padding: 14, borderTop: '1px solid var(--ui-line)' }}>
            <WBtn variant="ghost" tone="primary" size="sm" onClick={() => router.back()}>← back</WBtn>
          </div>
        </div>

        {/* SHEET */}
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {/* Column headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '40px 1.8fr 108px 1fr',
            padding: '7px 18px',
            borderBottom: '1.5px solid var(--ui-line)',
            background: 'var(--ui-panel-2)',
            gap: 8,
            flexShrink: 0,
          }}>
            {['#', 'Description', 'Pass / Fail / N/A', 'Notes'].map((h, i) => (
              <WT key={i} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{h}</WT>
            ))}
          </div>

          {/* Items */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {items.length === 0 ? (
              <WEmpty title="No items" subtitle="This checklist template has no steps configured." />
            ) : (
              items.map((item, idx) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  index={idx}
                  onResponse={recordResponse}
                  disabled={isLocked}
                />
              ))
            )}
          </div>

          {/* Progress footer */}
          <div style={{
            padding: '8px 18px',
            borderTop: '1px solid var(--ui-line)',
            background: 'var(--ui-panel-2)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexShrink: 0,
          }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{pct}% complete</WT>
            <WBar value={pct} style={{ flex: 1, height: 4 }} />
            <WT size={11.5} mono color="ink-soft">{progress.complete + progress.fail + progress.na} / {progress.total}</WT>
          </div>
        </div>
      </div>
    </WFrame>
  )
}

export default function RunPage() {
  return (
    <Suspense>
      <RunPageContent />
    </Suspense>
  )
}
