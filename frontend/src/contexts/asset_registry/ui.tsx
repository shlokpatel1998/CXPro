'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  type Space,
  type SpaceKind,
  type AssetType,
  SPACE_KINDS,
  ALLOWED_PARENTS,
  isAllowedSpaceParent,
  createSpace,
  listSpaces,
  updateSpace,
  deleteSpace,
  createAssetType,
  listAssetTypes,
  updateAssetType,
  deleteAssetType,
} from './api'

interface SpaceFormProps {
  projectId: string
  spaces: Space[]
  editingSpace?: Space | null
  onSuccess: () => void
  onCancel: () => void
}

export function SpaceForm({ projectId, spaces, editingSpace, onSuccess, onCancel }: SpaceFormProps) {
  const [kind, setKind] = useState<SpaceKind>(editingSpace?.kind ?? 'building')
  const [name, setName] = useState(editingSpace?.name ?? '')
  const [parentSpaceId, setParentSpaceId] = useState<string>(editingSpace?.parent_space_id ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedParent = spaces.find(s => s.id === parentSpaceId) ?? null
  const parentKind = selectedParent ? selectedParent.kind : null

  const parentValid = isAllowedSpaceParent(parentKind as SpaceKind | null, kind)
  const nameValid = name.trim().length > 0
  const canSubmit = nameValid && (parentSpaceId === '' ? isAllowedSpaceParent(null, kind) : parentValid) && !submitting

  const allowedParentSpaces = spaces.filter(s => {
    return (ALLOWED_PARENTS[kind] as Array<SpaceKind | null>).includes(s.kind as SpaceKind)
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    try {
      const parentId = parentSpaceId || null
      if (editingSpace) {
        await updateSpace(projectId, editingSpace.id, { name: name.trim(), parent_space_id: parentId })
      } else {
        await createSpace(projectId, { kind, name: name.trim(), parent_space_id: parentId })
      }
      onSuccess()
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { detail?: string } }
      if (e.status === 400 || e.status === 409) {
        setError(e.body?.detail ?? 'Invalid request')
      } else {
        setError('Unexpected error. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <style jsx>{`
        .sf-form { display: flex; flex-direction: column; gap: 16px; }
        .sf-field { display: flex; flex-direction: column; gap: 4px; }
        .sf-label { font-size: 0.75rem; font-weight: 500; color: var(--bp-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .sf-input, .sf-select { padding: 8px 12px; background: var(--bp-bg-secondary); border: 1px solid var(--bp-border); border-radius: 4px; color: var(--bp-text-primary); font-size: 0.875rem; width: 100%; box-sizing: border-box; }
        .sf-input:focus, .sf-select:focus { outline: none; border-color: var(--bp-accent); }
        .sf-error { font-size: 0.75rem; color: var(--bp-error-text, #ef4444); padding: 8px 12px; background: var(--bp-error-bg, #fee2e2); border-radius: 4px; }
        .sf-hint { font-size: 0.75rem; color: var(--bp-text-secondary); }
        .sf-hint-warn { font-size: 0.75rem; color: var(--bp-warning-text, #d97706); }
        .sf-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
        .sf-btn-primary { padding: 8px 16px; background: var(--bp-accent); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; font-weight: 500; }
        .sf-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .sf-btn-ghost { padding: 8px 16px; background: transparent; color: var(--bp-text-secondary); border: 1px solid var(--bp-border); border-radius: 4px; cursor: pointer; font-size: 0.875rem; }
      `}</style>
      <form className="sf-form" onSubmit={handleSubmit}>
        {!editingSpace && (
          <div className="sf-field">
            <label className="sf-label">Kind</label>
            <select
              className="sf-select"
              value={kind}
              onChange={e => { setKind(e.target.value as SpaceKind); setParentSpaceId('') }}
            >
              {SPACE_KINDS.map(k => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
        )}
        <div className="sf-field">
          <label className="sf-label">Name *</label>
          <input
            className="sf-input"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Space name"
            required
          />
        </div>
        <div className="sf-field">
          <label className="sf-label">Parent Space</label>
          <select
            className="sf-select"
            value={parentSpaceId}
            onChange={e => setParentSpaceId(e.target.value)}
          >
            <option value="">— None (top-level) —</option>
            {allowedParentSpaces.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.kind})</option>
            ))}
          </select>
          {parentSpaceId && !parentValid && (
            <span className="sf-hint-warn">
              Selected parent kind is not allowed for a {kind} space.
            </span>
          )}
          {parentSpaceId === '' && !isAllowedSpaceParent(null, kind) && (
            <span className="sf-hint-warn">
              A {kind} space must have a parent.
            </span>
          )}
        </div>
        {error && <div className="sf-error" role="alert">{error}</div>}
        <div className="sf-actions">
          <button type="button" className="sf-btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="submit" className="sf-btn-primary" disabled={!canSubmit}>
            {submitting ? 'Saving…' : editingSpace ? 'Save' : 'Create'}
          </button>
        </div>
      </form>
    </>
  )
}

interface DeleteDialogProps {
  space: Space
  onConfirm: () => void
  onCancel: () => void
  deleting: boolean
  deleteError: string | null
}

export function DeleteDialog({ space, onConfirm, onCancel, deleting, deleteError }: DeleteDialogProps) {
  return (
    <>
      <style jsx>{`
        .dd-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 100; }
        .dd-box { background: var(--bp-bg-primary, #fff); border-radius: 8px; padding: 24px; max-width: 400px; width: 90%; }
        .dd-title { font-size: 1rem; font-weight: 600; color: var(--bp-text-primary); margin-bottom: 8px; }
        .dd-body { font-size: 0.875rem; color: var(--bp-text-secondary); margin-bottom: 16px; }
        .dd-error { font-size: 0.75rem; color: var(--bp-error-text, #ef4444); padding: 8px 12px; background: var(--bp-error-bg, #fee2e2); border-radius: 4px; margin-bottom: 12px; }
        .dd-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .dd-btn-danger { padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; font-weight: 500; }
        .dd-btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }
        .dd-btn-ghost { padding: 8px 16px; background: transparent; color: var(--bp-text-secondary); border: 1px solid var(--bp-border); border-radius: 4px; cursor: pointer; font-size: 0.875rem; }
      `}</style>
      <div className="dd-overlay" role="dialog" aria-modal="true" aria-label="Confirm delete">
        <div className="dd-box">
          <div className="dd-title">Delete &quot;{space.name}&quot;?</div>
          <div className="dd-body">
            This action cannot be undone. Spaces with child spaces or asset references cannot be deleted.
          </div>
          {deleteError && <div className="dd-error" role="alert">{deleteError}</div>}
          <div className="dd-actions">
            <button className="dd-btn-ghost" onClick={onCancel} disabled={deleting}>Cancel</button>
            <button className="dd-btn-danger" onClick={onConfirm} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

interface SpaceTreeProps {
  projectId: string
}

export function SpaceTree({ projectId }: SpaceTreeProps) {
  const [spaces, setSpaces] = useState<Space[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingSpace, setEditingSpace] = useState<Space | null>(null)
  const [deletingSpace, setDeletingSpace] = useState<Space | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await listSpaces(projectId)
      setSpaces(data)
    } catch {
      setLoadError('Failed to load spaces.')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => { load() }, [load])

  function handleFormSuccess() {
    setShowForm(false)
    setEditingSpace(null)
    load()
  }

  function handleFormCancel() {
    setShowForm(false)
    setEditingSpace(null)
  }

  async function handleDeleteConfirm() {
    if (!deletingSpace) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await deleteSpace(projectId, deletingSpace.id)
      setDeletingSpace(null)
      load()
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { detail?: string } }
      if (e.status === 409) {
        setDeleteError(e.body?.detail ?? 'Cannot delete: space has children or asset references.')
      } else {
        setDeleteError('Unexpected error. Please try again.')
      }
    } finally {
      setDeleting(false)
    }
  }

  function buildTree(all: Space[]): Space[] {
    return all.filter(s => s.parent_space_id === null)
  }

  function getChildren(all: Space[], parentId: string): Space[] {
    return all.filter(s => s.parent_space_id === parentId)
  }

  function renderSpace(space: Space, depth: number): React.ReactNode {
    const children = getChildren(spaces, space.id)
    return (
      <div key={space.id} style={{ marginLeft: depth * 20 }}>
        <div className="st-row">
          <span className="st-kind-badge">{space.kind}</span>
          <span className="st-name">{space.name}</span>
          <div className="st-actions">
            <button
              className="st-btn-icon"
              title="Edit"
              onClick={() => { setEditingSpace(space); setShowForm(false) }}
            >
              ✎
            </button>
            <button
              className="st-btn-icon st-btn-danger"
              title="Delete"
              onClick={() => { setDeletingSpace(space); setDeleteError(null) }}
            >
              ✕
            </button>
          </div>
        </div>
        {children.map(child => renderSpace(child, depth + 1))}
      </div>
    )
  }

  const roots = buildTree(spaces)

  return (
    <>
      <style jsx>{`
        .st-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .st-title { font-size: 1.125rem; font-weight: 600; color: var(--bp-text-primary); }
        .st-btn-primary { padding: 8px 16px; background: var(--bp-accent); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; font-weight: 500; }
        .st-row { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 4px; background: var(--bp-bg-secondary); margin-bottom: 4px; }
        .st-kind-badge { font-size: 0.65rem; text-transform: uppercase; background: var(--bp-bg-tertiary); color: var(--bp-text-secondary); padding: 2px 6px; border-radius: 3px; }
        .st-name { flex: 1; font-size: 0.875rem; color: var(--bp-text-primary); }
        .st-actions { display: flex; gap: 4px; }
        .st-btn-icon { background: transparent; border: none; cursor: pointer; color: var(--bp-text-secondary); font-size: 1rem; padding: 2px 6px; border-radius: 3px; }
        .st-btn-icon:hover { background: var(--bp-bg-tertiary); }
        .st-btn-danger { color: #ef4444; }
        .st-empty { text-align: center; padding: 48px; color: var(--bp-text-secondary); font-size: 0.875rem; }
        .st-error { color: var(--bp-error-text, #ef4444); font-size: 0.875rem; margin-bottom: 8px; }
        .st-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
        .st-modal { background: var(--bp-bg-primary, #fff); border-radius: 8px; padding: 24px; max-width: 480px; width: 90%; }
        .st-modal-title { font-size: 1rem; font-weight: 600; color: var(--bp-text-primary); margin-bottom: 16px; }
        .st-spinner { text-align: center; padding: 48px; color: var(--bp-text-secondary); }
      `}</style>

      <div>
        <div className="st-header">
          <span className="st-title">Spaces</span>
          <button className="st-btn-primary" onClick={() => { setShowForm(true); setEditingSpace(null) }}>
            + Add Space
          </button>
        </div>

        {loadError && <div className="st-error" role="alert">{loadError}</div>}

        {loading ? (
          <div className="st-spinner">Loading…</div>
        ) : roots.length === 0 && !showForm ? (
          <div className="st-empty">No spaces yet. Add your first space above.</div>
        ) : (
          <div>
            {roots.map(s => renderSpace(s, 0))}
          </div>
        )}

        {(showForm || editingSpace) && (
          <div className="st-modal-overlay">
            <div className="st-modal">
              <div className="st-modal-title">{editingSpace ? 'Edit Space' : 'Add Space'}</div>
              <SpaceForm
                projectId={projectId}
                spaces={spaces}
                editingSpace={editingSpace}
                onSuccess={handleFormSuccess}
                onCancel={handleFormCancel}
              />
            </div>
          </div>
        )}

        {deletingSpace && (
          <DeleteDialog
            space={deletingSpace}
            onConfirm={handleDeleteConfirm}
            onCancel={() => { setDeletingSpace(null); setDeleteError(null) }}
            deleting={deleting}
            deleteError={deleteError}
          />
        )}
      </div>
    </>
  )
}

interface AssetTypeFormProps {
  projectId: string
  editingAssetType?: AssetType | null
  onSuccess: () => void
  onCancel: () => void
}

export function AssetTypeForm({ projectId, editingAssetType, onSuccess, onCancel }: AssetTypeFormProps) {
  const [name, setName] = useState(editingAssetType?.name ?? '')
  const [description, setDescription] = useState(editingAssetType?.description ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nameValid = name.trim().length > 0
  const canSubmit = nameValid && !submitting

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    try {
      if (editingAssetType) {
        await updateAssetType(projectId, editingAssetType.id, {
          name: name.trim(),
          description: description.trim() || null,
        })
      } else {
        await createAssetType(projectId, {
          name: name.trim(),
          description: description.trim() || null,
        })
      }
      onSuccess()
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { detail?: string } }
      if (e.status === 400 || e.status === 409) {
        setError(e.body?.detail ?? 'Invalid request')
      } else {
        setError('Unexpected error. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <style jsx>{`
        .atf-form { display: flex; flex-direction: column; gap: 16px; }
        .atf-field { display: flex; flex-direction: column; gap: 4px; }
        .atf-label { font-size: 0.75rem; font-weight: 500; color: var(--bp-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .atf-input, .atf-textarea { padding: 8px 12px; background: var(--bp-bg-secondary); border: 1px solid var(--bp-border); border-radius: 4px; color: var(--bp-text-primary); font-size: 0.875rem; width: 100%; box-sizing: border-box; }
        .atf-input:focus, .atf-textarea:focus { outline: none; border-color: var(--bp-accent); }
        .atf-textarea { resize: vertical; min-height: 72px; }
        .atf-error { font-size: 0.75rem; color: var(--bp-error-text, #ef4444); padding: 8px 12px; background: var(--bp-error-bg, #fee2e2); border-radius: 4px; }
        .atf-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
        .atf-btn-primary { padding: 8px 16px; background: var(--bp-accent); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; font-weight: 500; }
        .atf-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .atf-btn-ghost { padding: 8px 16px; background: transparent; color: var(--bp-text-secondary); border: 1px solid var(--bp-border); border-radius: 4px; cursor: pointer; font-size: 0.875rem; }
      `}</style>
      <form className="atf-form" onSubmit={handleSubmit}>
        <div className="atf-field">
          <label className="atf-label">Name *</label>
          <input
            className="atf-input"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Asset type name"
            required
          />
        </div>
        <div className="atf-field">
          <label className="atf-label">Description</label>
          <textarea
            className="atf-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Optional description"
          />
        </div>
        {error && <div className="atf-error" role="alert">{error}</div>}
        <div className="atf-actions">
          <button type="button" className="atf-btn-ghost" onClick={onCancel}>Cancel</button>
          <button type="submit" className="atf-btn-primary" disabled={!canSubmit}>
            {submitting ? 'Saving…' : editingAssetType ? 'Save' : 'Create'}
          </button>
        </div>
      </form>
    </>
  )
}

interface AssetTypeDeleteDialogProps {
  assetType: AssetType
  onConfirm: () => void
  onCancel: () => void
  deleting: boolean
  deleteError: string | null
}

export function AssetTypeDeleteDialog({ assetType, onConfirm, onCancel, deleting, deleteError }: AssetTypeDeleteDialogProps) {
  return (
    <>
      <style jsx>{`
        .atdd-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 100; }
        .atdd-box { background: var(--bp-bg-primary, #fff); border-radius: 8px; padding: 24px; max-width: 400px; width: 90%; }
        .atdd-title { font-size: 1rem; font-weight: 600; color: var(--bp-text-primary); margin-bottom: 8px; }
        .atdd-body { font-size: 0.875rem; color: var(--bp-text-secondary); margin-bottom: 16px; }
        .atdd-error { font-size: 0.75rem; color: var(--bp-error-text, #ef4444); padding: 8px 12px; background: var(--bp-error-bg, #fee2e2); border-radius: 4px; margin-bottom: 12px; }
        .atdd-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .atdd-btn-danger { padding: 8px 16px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; font-weight: 500; }
        .atdd-btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }
        .atdd-btn-ghost { padding: 8px 16px; background: transparent; color: var(--bp-text-secondary); border: 1px solid var(--bp-border); border-radius: 4px; cursor: pointer; font-size: 0.875rem; }
      `}</style>
      <div className="atdd-overlay" role="dialog" aria-modal="true" aria-label="Confirm delete asset type">
        <div className="atdd-box">
          <div className="atdd-title">Delete &quot;{assetType.name}&quot;?</div>
          <div className="atdd-body">
            This action cannot be undone. Asset types referenced by assets cannot be deleted.
          </div>
          {deleteError && <div className="atdd-error" role="alert">{deleteError}</div>}
          <div className="atdd-actions">
            <button className="atdd-btn-ghost" onClick={onCancel} disabled={deleting}>Cancel</button>
            <button className="atdd-btn-danger" onClick={onConfirm} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

interface AssetTypeListProps {
  projectId: string
}

export function AssetTypeList({ projectId }: AssetTypeListProps) {
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingAssetType, setEditingAssetType] = useState<AssetType | null>(null)
  const [deletingAssetType, setDeletingAssetType] = useState<AssetType | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await listAssetTypes(projectId)
      setAssetTypes(data)
    } catch {
      setLoadError('Failed to load asset types.')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => { load() }, [load])

  function handleFormSuccess() {
    setShowForm(false)
    setEditingAssetType(null)
    load()
  }

  function handleFormCancel() {
    setShowForm(false)
    setEditingAssetType(null)
  }

  async function handleDeleteConfirm() {
    if (!deletingAssetType) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await deleteAssetType(projectId, deletingAssetType.id)
      setDeletingAssetType(null)
      load()
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { detail?: string } }
      if (e.status === 409) {
        setDeleteError(e.body?.detail ?? 'Cannot delete: asset type is referenced by assets.')
      } else {
        setDeleteError('Unexpected error. Please try again.')
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <style jsx>{`
        .atl-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .atl-title { font-size: 1.125rem; font-weight: 600; color: var(--bp-text-primary); }
        .atl-btn-primary { padding: 8px 16px; background: var(--bp-accent); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875rem; font-weight: 500; }
        .atl-row { display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: 4px; background: var(--bp-bg-secondary); margin-bottom: 4px; }
        .atl-name { flex: 1; font-size: 0.875rem; font-weight: 500; color: var(--bp-text-primary); }
        .atl-desc { font-size: 0.75rem; color: var(--bp-text-secondary); flex: 2; }
        .atl-actions { display: flex; gap: 4px; }
        .atl-btn-icon { background: transparent; border: none; cursor: pointer; color: var(--bp-text-secondary); font-size: 1rem; padding: 2px 6px; border-radius: 3px; }
        .atl-btn-icon:hover { background: var(--bp-bg-tertiary); }
        .atl-btn-danger { color: #ef4444; }
        .atl-empty { text-align: center; padding: 48px; color: var(--bp-text-secondary); font-size: 0.875rem; }
        .atl-error { color: var(--bp-error-text, #ef4444); font-size: 0.875rem; margin-bottom: 8px; }
        .atl-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
        .atl-modal { background: var(--bp-bg-primary, #fff); border-radius: 8px; padding: 24px; max-width: 480px; width: 90%; }
        .atl-modal-title { font-size: 1rem; font-weight: 600; color: var(--bp-text-primary); margin-bottom: 16px; }
        .atl-spinner { text-align: center; padding: 48px; color: var(--bp-text-secondary); }
      `}</style>

      <div>
        <div className="atl-header">
          <span className="atl-title">Asset Types</span>
          <button className="atl-btn-primary" onClick={() => { setShowForm(true); setEditingAssetType(null) }}>
            + Add Asset Type
          </button>
        </div>

        {loadError && <div className="atl-error" role="alert">{loadError}</div>}

        {loading ? (
          <div className="atl-spinner">Loading…</div>
        ) : assetTypes.length === 0 && !showForm ? (
          <div className="atl-empty">No asset types yet. Add your first asset type above.</div>
        ) : (
          <div>
            {assetTypes.map(at => (
              <div key={at.id} className="atl-row">
                <span className="atl-name">{at.name}</span>
                <span className="atl-desc">{at.description ?? ''}</span>
                <div className="atl-actions">
                  <button
                    className="atl-btn-icon"
                    title="Edit"
                    onClick={() => { setEditingAssetType(at); setShowForm(false) }}
                  >
                    ✎
                  </button>
                  <button
                    className="atl-btn-icon atl-btn-danger"
                    title="Delete"
                    onClick={() => { setDeletingAssetType(at); setDeleteError(null) }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {(showForm || editingAssetType) && (
          <div className="atl-modal-overlay">
            <div className="atl-modal">
              <div className="atl-modal-title">{editingAssetType ? 'Edit Asset Type' : 'Add Asset Type'}</div>
              <AssetTypeForm
                projectId={projectId}
                editingAssetType={editingAssetType}
                onSuccess={handleFormSuccess}
                onCancel={handleFormCancel}
              />
            </div>
          </div>
        )}

        {deletingAssetType && (
          <AssetTypeDeleteDialog
            assetType={deletingAssetType}
            onConfirm={handleDeleteConfirm}
            onCancel={() => { setDeletingAssetType(null); setDeleteError(null) }}
            deleting={deleting}
            deleteError={deleteError}
          />
        )}
      </div>
    </>
  )
}
