'use client'

import React from 'react'
import { WBox, WH, WT } from './index'

interface NotYetWiredEmptyStateProps {
  entity: string
  context: string
  className?: string
}

export function NotYetWiredEmptyState({ entity, context, className }: NotYetWiredEmptyStateProps) {
  return (
    <WBox className={className} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '48px 24px', textAlign: 'center' }}>
      <span style={{ fontSize: 28, opacity: 0.25, lineHeight: 1 }}>◇</span>
      <WH level={4} style={{ color: 'var(--ui-ink-soft)' }}>{entity} not yet wired</WH>
      <WT size={12} color="ink-faint">Coming with the {context} context.</WT>
    </WBox>
  )
}
