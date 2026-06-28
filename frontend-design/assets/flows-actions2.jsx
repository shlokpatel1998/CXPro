/* assets/flows-actions2.jsx — bulk actions · turnover package · delete/archive ·
   copilot. The destructive flow uses a type-to-confirm gate. */

// ════════════════════════════════════════════════════════════════════════════
// BULK ACTIONS — centered modal; kind = 'owner' | 'phase' | 'checklists'
// ════════════════════════════════════════════════════════════════════════════
function BulkActionModal({ st, ids, kind, onClose, onApplied }) {
  const toast = useToast();
  const [k, setK] = React.useState(kind || 'owner');
  const [owner, setOwner] = React.useState('u-bl');
  const [phase, setPhase] = React.useState('pre-functional');
  const [tplId, setTplId] = React.useState(ASSET_TEMPLATES[0].id);
  const [busy, setBusy] = React.useState(false);
  const tpl = ASSET_TEMPLATES.find((t) => t.id === tplId);
  const assets = st.db.assets.filter((a) => ids.includes(a.id));

  const apply = async () => {
    setBusy(true); await fakeSave(750); setBusy(false);
    if (k === 'owner') { st.bulkUpdate(ids, { assigneeId: owner }); toast({ title: `Owner assigned to ${ids.length} assets`, body: USERS.find((u) => u.id === owner).name, endpoint: 'PATCH /api/assets/bulk' }); }
    else if (k === 'phase') { st.bulkUpdate(ids, { phase }); toast({ title: `${ids.length} assets moved`, body: `→ ${phase}`, endpoint: 'PATCH /api/assets/bulk' }); }
    else { ids.forEach((id) => st.attachTemplate(id, tpl, { checklists: tpl.checklists, tests: tpl.tests, devices: [] })); toast({ title: 'Checklists generated', body: `${tpl.checklists.length * ids.length} checklists across ${ids.length} assets`, endpoint: 'POST /api/assets/bulk/apply-template' }); }
    onApplied && onApplied();
    onClose();
  };

  return (
    <Modal width={500} icon="⚏" title={`Bulk · ${ids.length} assets`} subtitle="Apply one change to every selected asset" onClose={onClose}
      footer={<><div style={{ flex: 1 }} /><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={apply} icon="✓">Apply to {ids.length}</BusyBtn></>}>
      <Field label="action">
        <Seg value={k} onChange={setK} options={[['owner', 'Assign owner'], ['phase', 'Move phase'], ['checklists', '✦ Checklists']]} />
      </Field>

      <div style={{ marginTop: 16 }}>
        {k === 'owner' ? <Field label="assignee" required><Select value={owner} onChange={setOwner} options={USERS.map((u) => [u.id, u.name])} /></Field> : null}
        {k === 'phase' ? <Field label="move to phase" required><Select value={phase} onChange={setPhase} options={ENUMS.Phase} /></Field> : null}
        {k === 'checklists' ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 9, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)', marginBottom: 12 }}>
              <WIcon glyph="✦" color="ai" /><WT size={12} color="ink-soft" style={{ flex: 1 }}>CxAI applies the matching template per asset type and skips ones already covered.</WT>
            </div>
            <Field label="template" required><Select value={tplId} onChange={setTplId} options={ASSET_TEMPLATES.map((t) => [t.id, t.name])} /></Field>
            <WT size={11.5} color="ink-soft" style={{ marginTop: 8 }}>≈ {tpl.checklists.length} checklists × {ids.length} assets = <b>{tpl.checklists.length * ids.length}</b> created</WT>
          </>
        ) : null}
      </div>

      <div style={{ marginTop: 16, padding: 11, borderRadius: 8, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }}>
        <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>targets · {ids.length}</WT>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{assets.slice(0, 12).map((a) => <WPill key={a.id} tone="ink" size="sm">{a.tag}</WPill>)}{assets.length > 12 ? <WT size={11} color="ink-soft">+{assets.length - 12}</WT> : null}</div>
      </div>

      <div style={{ marginTop: 16 }}>
        <SpecNote method={k === 'checklists' ? 'POST' : 'PATCH'} path={k === 'checklists' ? '/api/assets/bulk/apply-template' : '/api/assets/bulk'}
          fields={k === 'checklists'
            ? [['assetIds', 'uuid[]', true], ['templateId', 'fk<AssetTemplate>', true]]
            : [['assetIds', 'uuid[]', true], [k === 'owner' ? 'assigneeId' : 'phase', k === 'owner' ? 'fk<User>' : 'enum<Phase>', true]]}
          note="Returns per-asset result so partial failures surface individually. Run async + emit a job id for large selections." />
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// TURNOVER PACKAGE — drawer; assemble the owner handover bundle
// ════════════════════════════════════════════════════════════════════════════
function TurnoverDrawer({ st, asset, onClose }) {
  const toast = useToast();
  const items = st.turnoverFor(asset.id);
  const baseItems = items.length ? items : ENUMS.TurnoverCategory.map((c, i) => ({ id: 'tmp-' + i, category: c, status: 'missing' }));
  const verified = baseItems.filter((t) => t.status === 'verified').length;
  const pct = Math.round((verified / baseItems.length) * 100);
  const [opts, setOpts] = React.useState({ drawings: true, warranties: true, testReports: true, spares: false });
  const [busy, setBusy] = React.useState(false);
  const missing = baseItems.filter((t) => t.status === 'missing');

  const assemble = async () => {
    setBusy(true); await fakeSave(900); setBusy(false);
    toast({ title: 'Turnover package assembled', body: `${asset.tag} · ${verified}/${baseItems.length} verified · PDF + ZIP generated`, endpoint: `POST /api/assets/${asset.id}/turnover-package` });
    onClose();
  };

  return (
    <Drawer width={580} icon="⤓" title="Assemble turnover package" subtitle={`Owner handover bundle · ${asset.tag}`} onClose={onClose}
      footer={<><div style={{ flex: 1 }}>{missing.length ? <WT size={11.5} color="warn">{missing.length} item{missing.length > 1 ? 's' : ''} still missing</WT> : <WT size={11.5} color="ok">All items received</WT>}</div><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={assemble} hero icon="⤓">Generate package</BusyBtn></>}>
      <WBox style={{ padding: 14, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 9 }}><WT size={12.5} weight={500}>Completeness</WT><WT size={13} mono weight={600} color="ai">{pct}%</WT></div>
        <WBar value={pct} color="ai" height={8} />
      </WBox>

      <FormSection label="contents">
        <div style={{ border: '1px solid var(--ui-line)', borderRadius: 8, overflow: 'hidden' }}>
          {baseItems.map((t, i) => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 13px', borderBottom: i < baseItems.length - 1 ? '1px solid var(--ui-line)' : 'none' }}>
              <span style={{ width: 17, height: 17, borderRadius: 5, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: t.status === 'verified' ? 'var(--ui-ok)' : t.status === 'received' ? 'var(--ui-primary-soft)' : 'var(--ui-panel-3)', border: `1px solid ${t.status === 'verified' ? 'var(--ui-ok)' : t.status === 'received' ? 'var(--ui-primary)' : 'var(--ui-line-strong)'}`, color: t.status === 'verified' ? '#fff' : 'var(--ui-primary)', fontSize: 10 }}>{t.status === 'verified' ? '✓' : t.status === 'received' ? '·' : ''}</span>
              <WT size={12.5} style={{ flex: 1 }}>{t.category}</WT>
              <StatusPill status={t.status} size={10} />
            </div>
          ))}
        </div>
      </FormSection>

      <FormSection label="options">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <CheckRow on={opts.drawings} onChange={(x) => setOpts((s) => ({ ...s, drawings: x }))} sub="latest as-built revisions">Include linked drawings</CheckRow>
          <CheckRow on={opts.warranties} onChange={(x) => setOpts((s) => ({ ...s, warranties: x }))} sub="certificates + start dates">Include warranties</CheckRow>
          <CheckRow on={opts.testReports} onChange={(x) => setOpts((s) => ({ ...s, testReports: x }))} sub="signed functional + IST">Include test reports</CheckRow>
          <CheckRow on={opts.spares} onChange={(x) => setOpts((s) => ({ ...s, spares: x }))} sub="attic stock inventory">Include spares list</CheckRow>
        </div>
      </FormSection>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 9, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)', marginBottom: 16 }}>
        <WIcon glyph="✦" color="ai" /><WT size={11.5} color="ink-soft" style={{ flex: 1 }}>CxAI verifies each document against the spec and flags gaps before you hand it to the owner.</WT>
      </div>

      <SpecNote method="POST" path={`/api/assets/${asset.id}/turnover-package`} fields={[['include.drawings', 'bool', true], ['include.warranties', 'bool', true], ['include.testReports', 'bool', true], ['include.spares', 'bool', true], ['format', 'enum<pdf|zip>', false, "default 'pdf'"]]} note="Long-running: returns a job id, then a File when ready. turnover_items are read server-side." />
    </Drawer>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// DELETE / ARCHIVE — destructive confirm with type-to-confirm gate
// ════════════════════════════════════════════════════════════════════════════
function DeleteAssetModal({ st, asset, onClose, onDeleted }) {
  const toast = useToast();
  const [mode, setMode] = React.useState('archive'); // archive | delete
  const [confirmText, setConfirmText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const devices = st.devicesFor(asset.id).length;
  const checklists = st.checklistsFor(asset.id).length;
  const issues = st.issuesFor(asset.id).length;
  const gateOk = mode === 'archive' || confirmText.trim().toLowerCase() === asset.tag.toLowerCase();

  const run = async () => {
    if (!gateOk) return;
    setBusy(true); await fakeSave(700); setBusy(false);
    if (mode === 'archive') { st.updateAsset(asset.id, { status: 'awaiting', archived: true }); toast({ title: `${asset.tag} archived`, body: 'Hidden from the register; recoverable', endpoint: `PATCH /api/assets/${asset.id}` }); onClose(); }
    else { st.deleteAsset(asset.id); toast({ title: `${asset.tag} deleted`, body: 'Asset and its sub-records removed', tone: 'warn', endpoint: `DELETE /api/assets/${asset.id}` }); onDeleted(); }
  };

  return (
    <Modal width={460} icon={mode === 'delete' ? '🗑' : '⌦'} tone="warn" title={`Archive or delete ${asset.tag}`} subtitle="Choose how to remove this asset" onClose={onClose}
      footer={<><div style={{ flex: 1 }} /><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={run} tone="warn" disabled={!gateOk} icon={mode === 'delete' ? '🗑' : '⌦'}>{mode === 'delete' ? 'Delete permanently' : 'Archive'}</BusyBtn></>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <CheckRow on={mode === 'archive'} onChange={() => setMode('archive')} sub="Hidden from register, recoverable, keeps all records">Archive (recommended)</CheckRow>
        <CheckRow on={mode === 'delete'} onChange={() => setMode('delete')} sub={`Permanently removes the asset + ${devices} devices, ${checklists} checklists, ${issues} issues`}>Delete permanently</CheckRow>
      </div>

      {mode === 'delete' ? (
        <div style={{ marginTop: 16, padding: 12, borderRadius: 9, background: 'var(--ui-warn-soft)', border: '1px solid var(--ui-warn-line)' }}>
          <WT size={12} color="warn" weight={500} style={{ marginBottom: 8 }}>This cannot be undone. Type <b data-mono>{asset.tag}</b> to confirm.</WT>
          <TextInput value={confirmText} onChange={setConfirmText} placeholder={asset.tag} mono invalid={confirmText.length > 0 && !gateOk} />
        </div>
      ) : null}

      <div style={{ marginTop: 16 }}>
        <SpecNote method={mode === 'delete' ? 'DELETE' : 'PATCH'} path={`/api/assets/${asset.id}`} fields={mode === 'delete' ? [['cascade', 'bool', false, 'removes sub_assets, checklists, issues, turnover'], ['confirmTag', 'string', true, 'must equal asset.tag']] : [['archived', 'bool', true]]} note={mode === 'delete' ? 'Hard delete cascades. Prefer soft-delete (archived=true) in production.' : 'Soft delete — set archived=true; row is retained.'} />
      </div>
    </Modal>
  );
}

// ── Copilot (lightweight side note) ─────────────────────────────────────────
function CopilotModal({ st, asset, onClose, fire }) {
  const open = st.openIssueCount(asset.id);
  return (
    <Drawer width={460} icon="✦" tone="ai" title="CxAI · copilot" subtitle={asset.tag} onClose={onClose}
      footer={<><div style={{ flex: 1 }} /><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Close</WBtn></Press></>}>
      <WBox style={{ padding: 14, borderColor: 'var(--ui-ai-line)', marginBottom: 14 }}>
        <WSectionLabel tone="ai" dot>summary</WSectionLabel>
        <WT size={13} style={{ marginTop: 10, lineHeight: 1.5 }}>{asset.tag} is in <b>{asset.phase}</b> with {open} open issue{open === 1 ? '' : 's'}. Ask me to draft an RFI, generate the turnover package, or find similar assets.</WT>
      </WBox>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[['Draft an RFI from the open issue', () => { onClose(); fire('logIssue', {}); }], ['Assemble the turnover package', () => { onClose(); fire('turnover'); }], ['Attach the standard template', () => { onClose(); fire('attachTemplate', {}); }]].map(([label, act], i) => (
          <Press key={i} onClick={act} style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 13px', borderRadius: 9, border: '1px solid var(--ui-ai-line)', background: 'var(--ui-ai-soft)', width: '100%' }}>
              <WIcon glyph="✦" color="ai" /><WT size={12.5} weight={500} style={{ flex: 1 }}>{label}</WT><WT size={13} color="ai">→</WT>
            </div>
          </Press>
        ))}
      </div>
    </Drawer>
  );
}

Object.assign(window, { BulkActionModal, TurnoverDrawer, DeleteAssetModal, CopilotModal });
