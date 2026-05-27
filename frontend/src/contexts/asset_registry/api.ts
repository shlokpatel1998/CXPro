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

export interface System {
  id: string
  project_id: string
  parent_system_id: string | null
  name: string
  description: string | null
  created_at: string
}

export interface SystemMember {
  id: string
  project_id: string
  tag: string
  name: string | null
  status: string
  added_at: string
}

export async function createSystem(
  projectId: string,
  params: { name: string; description?: string | null; parent_system_id?: string | null }
): Promise<System> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/systems`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to create system'), { status: res.status, body })
  }
  return res.json()
}

export async function listSystems(
  projectId: string,
  options?: { parent_system_id?: string | null; include_descendants?: boolean }
): Promise<System[]> {
  const auth = await getAuthHeader()
  const url = new URL(`${API_BASE}/projects/${projectId}/systems`)
  if (options?.parent_system_id) {
    url.searchParams.set('parent_system_id', options.parent_system_id)
  }
  if (options?.include_descendants) {
    url.searchParams.set('include_descendants', 'true')
  }
  const res = await fetch(url.toString(), {
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to list systems'), { status: res.status, body })
  }
  return res.json()
}

export async function updateSystem(
  projectId: string,
  systemId: string,
  params: { name?: string; description?: string | null; parent_system_id?: string | null }
): Promise<System> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/systems/${systemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to update system'), { status: res.status, body })
  }
  return res.json()
}

export async function deleteSystem(projectId: string, systemId: string): Promise<void> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/systems/${systemId}`, {
    method: 'DELETE',
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to delete system'), { status: res.status, body })
  }
}

export async function addAssetToSystem(
  projectId: string,
  systemId: string,
  assetId: string
): Promise<{ asset_id: string; system_id: string; added_at: string }> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/systems/${systemId}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: auth },
    body: JSON.stringify({ asset_id: assetId }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to add asset to system'), { status: res.status, body })
  }
  return res.json()
}

export async function removeAssetFromSystem(
  projectId: string,
  systemId: string,
  assetId: string
): Promise<void> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/systems/${systemId}/members/${assetId}`, {
    method: 'DELETE',
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to remove asset from system'), { status: res.status, body })
  }
}

export async function listSystemMembers(
  projectId: string,
  systemId: string
): Promise<SystemMember[]> {
  const auth = await getAuthHeader()
  const res = await fetch(`${API_BASE}/projects/${projectId}/systems/${systemId}/members`, {
    headers: { Authorization: auth },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.detail ?? 'Failed to list system members'), { status: res.status, body })
  }
  return res.json()
}
