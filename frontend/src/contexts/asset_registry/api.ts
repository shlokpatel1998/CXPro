import { supabase } from '@/lib/supabase'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const SPACE_KINDS = [
  'campus',
  'building',
  'floor',
  'wing',
  'department',
  'data_hall',
  'rack_row',
  'room',
] as const

export type SpaceKind = typeof SPACE_KINDS[number]

export const ALLOWED_PARENTS: Record<SpaceKind, Array<SpaceKind | null>> = {
  campus:     [null],
  building:   [null, 'campus'],
  floor:      ['building'],
  wing:       ['floor'],
  department: ['floor', 'wing'],
  data_hall:  ['floor', 'building'],
  rack_row:   ['data_hall'],
  room:       ['floor', 'wing', 'department', 'data_hall'],
}

export function isAllowedSpaceParent(parentKind: SpaceKind | null, childKind: SpaceKind): boolean {
  const allowed = ALLOWED_PARENTS[childKind]
  if (!allowed) return false
  return (allowed as Array<SpaceKind | null>).includes(parentKind)
}

export interface Space {
  id: string
  project_id: string
  parent_space_id: string | null
  kind: SpaceKind
  name: string
  ordinal: number | null
  created_at: string
}

async function getAuthHeader(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Not authenticated')
  return `Bearer ${session.access_token}`
}

export async function createSpace(
  projectId: string,
  params: { kind: SpaceKind; name: string; parent_space_id?: string | null; ordinal?: number | null }
): Promise<Space> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/spaces`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to create space'), { status: res.status, body })
  }
  return res.json()
}

export async function listSpaces(projectId: string, parentSpaceId?: string | null): Promise<Space[]> {
  const auth = await getAuthHeader()
  const url = new URL(`${API_BASE}/projects/${projectId}/spaces`)
  if (parentSpaceId !== undefined && parentSpaceId !== null) {
    url.searchParams.set('parent_space_id', parentSpaceId)
  }
  const res = await fetch(url.toString(), {
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to list spaces'), { status: res.status, body })
  }
  return res.json()
}

export async function getSpace(projectId: string, spaceId: string): Promise<Space> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/spaces/${spaceId}`, {
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to get space'), { status: res.status, body })
  }
  return res.json()
}

export async function updateSpace(
  projectId: string,
  spaceId: string,
  params: { name?: string; parent_space_id?: string | null; ordinal?: number | null }
): Promise<Space> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/spaces/${spaceId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to update space'), { status: res.status, body })
  }
  return res.json()
}

export async function deleteSpace(projectId: string, spaceId: string): Promise<void> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/spaces/${spaceId}`, {
    method: 'DELETE',
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to delete space'), { status: res.status, body })
  }
}

export interface AssetType {
  id: string
  project_id: string
  name: string
  description: string | null
  expected_attributes: Record<string, unknown>
  created_at: string
}

export async function createAssetType(
  projectId: string,
  params: { name: string; description?: string | null; expected_attributes?: Record<string, unknown> }
): Promise<AssetType> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/asset-types`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to create asset type'), { status: res.status, body })
  }
  return res.json()
}

export async function listAssetTypes(projectId: string): Promise<AssetType[]> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/asset-types`, {
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to list asset types'), { status: res.status, body })
  }
  return res.json()
}

export async function updateAssetType(
  projectId: string,
  assetTypeId: string,
  params: { name?: string; description?: string | null; expected_attributes?: Record<string, unknown> }
): Promise<AssetType> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/asset-types/${assetTypeId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to update asset type'), { status: res.status, body })
  }
  return res.json()
}

export async function deleteAssetType(projectId: string, assetTypeId: string): Promise<void> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/asset-types/${assetTypeId}`, {
    method: 'DELETE',
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to delete asset type'), { status: res.status, body })
  }
}
