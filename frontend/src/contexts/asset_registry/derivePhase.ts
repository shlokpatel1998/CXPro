export type Phase = 'pre-install' | 'L2' | 'L3' | 'L4' | 'L5'

export interface PhaseInstance {
  level: string
  status: string
}

const ACTIVE_STATUSES = new Set(['in_progress', 'complete'])
const LEVEL_ORDER: Record<string, number> = { L2: 2, L3: 3, L4: 4, L5: 5 }

export function derivePhase(instances: PhaseInstance[]): Phase {
  let highestRank = 0
  let highestLevel = ''
  for (const inst of instances) {
    if (ACTIVE_STATUSES.has(inst.status)) {
      const rank = LEVEL_ORDER[inst.level] ?? 0
      if (rank > highestRank) {
        highestRank = rank
        highestLevel = inst.level
      }
    }
  }
  if (highestRank === 0) return 'pre-install'
  return highestLevel as Phase
}

export type PhaseStatus = 'done' | 'current' | 'upcoming'

export interface FullPhase {
  name: string
  status: PhaseStatus
  date?: string
}

export interface AssetMeta {
  design_at?: string | null
  submittals_at?: string | null
  install_at?: string | null
  [key: string]: unknown
}

const LIFECYCLE_PHASES: ReadonlyArray<string> = [
  'Design',
  'Submittals',
  'Install',
  'Pre-functional',
  'Functional',
  'Operations',
]

function hasActiveLevel(instances: PhaseInstance[], levels: string[]): boolean {
  return instances.some(i => levels.includes(i.level) && ACTIVE_STATUSES.has(i.status))
}

function hasCompleteLevel(instances: PhaseInstance[], levels: string[]): boolean {
  return instances.some(i => levels.includes(i.level) && i.status === 'complete')
}

function firstDateForLevel(instances: PhaseInstance[], levels: string[]): string | undefined {
  const hit = instances.find(i => levels.includes(i.level) && ACTIVE_STATUSES.has(i.status))
  return (hit as (PhaseInstance & { completed_at?: string; updated_at?: string }) | undefined)?.completed_at
    ?? (hit as (PhaseInstance & { updated_at?: string }) | undefined)?.updated_at
}

export function derivePhases(
  asset: { nameplate_data?: AssetMeta | Record<string, unknown> | null },
  instances: PhaseInstance[],
): FullPhase[] {
  const meta = (asset.nameplate_data ?? {}) as AssetMeta

  const legacyPhase = derivePhase(instances)
  const anyPostInstallActive = legacyPhase !== 'pre-install'

  const preInstallPhases: FullPhase[] = [
    {
      name: 'Design',
      status: meta.design_at ? 'done' : 'upcoming',
      date: meta.design_at ?? undefined,
    },
    {
      name: 'Submittals',
      status: meta.submittals_at ? 'done' : 'upcoming',
      date: meta.submittals_at ?? undefined,
    },
    {
      name: 'Install',
      status: meta.install_at
        ? anyPostInstallActive ? 'done' : 'current'
        : anyPostInstallActive ? 'done' : 'upcoming',
      date: meta.install_at ?? undefined,
    },
  ]

  const l2Active = hasActiveLevel(instances, ['L2'])
  const l2Done = hasCompleteLevel(instances, ['L2'])
  const l3Active = hasActiveLevel(instances, ['L3'])
  const l3Done = hasCompleteLevel(instances, ['L3'])
  const l45Active = hasActiveLevel(instances, ['L4', 'L5'])
  const l45Done = hasCompleteLevel(instances, ['L4', 'L5'])

  let preFunctionalStatus: PhaseStatus = 'upcoming'
  if (l2Done && !l3Active) preFunctionalStatus = 'done'
  else if (l2Active) preFunctionalStatus = 'current'
  else if (!anyPostInstallActive) preFunctionalStatus = 'upcoming'

  if (l3Active || l3Done || l45Active || l45Done) preFunctionalStatus = 'done'

  let functionalStatus: PhaseStatus = 'upcoming'
  if (l3Done && !l45Active) functionalStatus = 'done'
  else if (l3Active) functionalStatus = 'current'

  if (l45Active || l45Done) functionalStatus = 'done'

  let operationsStatus: PhaseStatus = 'upcoming'
  if (l45Done) operationsStatus = 'done'
  else if (l45Active) operationsStatus = 'current'

  const postInstallPhases: FullPhase[] = [
    {
      name: 'Pre-functional',
      status: preFunctionalStatus,
      date: firstDateForLevel(instances, ['L2']),
    },
    {
      name: 'Functional',
      status: functionalStatus,
      date: firstDateForLevel(instances, ['L3']),
    },
    {
      name: 'Operations',
      status: operationsStatus,
      date: firstDateForLevel(instances, ['L4', 'L5']),
    },
  ]

  return [...preInstallPhases, ...postInstallPhases]
}

export { LIFECYCLE_PHASES }
