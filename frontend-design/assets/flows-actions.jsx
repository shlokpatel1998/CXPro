/* assets/flows-actions.jsx — device · attach-template · assign/open checklist ·
   log issue · bulk actions · turnover · delete. Each with validation, loading +
   success, optional AI assist, and a SpecNote backend contract. */

// ════════════════════════════════════════════════════════════════════════════
// DEVICE (add / edit sub-asset) — centered modal, short form
// ════════════════════════════════════════════════════════════════════════════
function DeviceModal({ st, assetId, device, onClose }) {
  const toast = useToast();
  const editing = !!(device && device.id);
  const [v, setV] = React.useState(() => ({ tag: '', description: '', deviceType: 'Damper', manufacturer: '', model: '', status: 'awaiting', phase: 'pre-functional', ...(device || {}) }));
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));

  const dup = v.tag.trim() && st.devicesFor(assetId).some((d) => d.tag.toLowerCase() === v.tag.trim().toLowerCase() && d.id !== (device && device.id));
  const errs = {};
  if (!v.tag.trim()) errs.tag = 'Tag is required';
  else if (dup) errs.tag = 'Tag already used on this asset';
  const showErr = (k) => (submitted ? errs[k] : null);

  const submit = async () => {
    setSubmitted(true);
    if (Object.keys(errs).length) return;
    setBusy(true); await fakeSave(550); setBusy(false);
    if (editing) { st.updateDevice(assetId, device.id, v); toast({ title: `${v.tag} updated`, endpoint: `PATCH /api/sub-assets/${device.id}` }); }
    else { st.addDevice(assetId, v); toast({ title: `${v.tag} added`, body: 'Sub-asset created', endpoint: `POST /api/assets/${assetId}/sub-assets` }); }
    onClose();
  };

  return (
    <Modal width={500} icon="◆" title={editing ? `Edit ${device.tag}` : 'Add sub-asset'} subtitle={editing ? 'Update device details' : 'Mount a device on this asset'} onClose={onClose}
      footer={<><div style={{ flex: 1 }} /><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={submit} icon={editing ? '✓' : '+'}>{editing ? 'Save' : 'Add device'}</BusyBtn></>}>
      <div style={grid2}>
        <Field label="tag" required error={showErr('tag')}><TextInput value={v.tag} onChange={(x) => set('tag', x)} placeholder="COIL-DX" mono invalid={!!showErr('tag')} /></Field>
        <Field label="device type" required><Select value={v.deviceType} onChange={(x) => set('deviceType', x)} options={ENUMS.DeviceType} /></Field>
        <Field label="description" wide><TextInput value={v.description} onChange={(x) => set('description', x)} placeholder="DX cooling coil" /></Field>
        <Field label="manufacturer"><TextInput value={v.manufacturer} onChange={(x) => set('manufacturer', x)} /></Field>
        <Field label="model"><TextInput value={v.model} onChange={(x) => set('model', x)} mono /></Field>
        <Field label="status"><Select value={v.status} onChange={(x) => set('status', x)} options={ENUMS.AssetStatus} /></Field>
        <Field label="phase"><Select value={v.phase} onChange={(x) => set('phase', x)} options={ENUMS.Phase} /></Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <SpecNote method={editing ? 'PATCH' : 'POST'} path={editing ? `/api/sub-assets/${device.id}` : `/api/assets/${assetId}/sub-assets`} entity="SubAsset" note="assetId is taken from the route; server returns the created sub-asset." />
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ATTACH TEMPLATE — drawer, instantiates checklists + tests (+ devices)
// ════════════════════════════════════════════════════════════════════════════
function AttachTemplateDrawer({ st, asset, onClose }) {
  const toast = useToast();
  const matches = ASSET_TEMPLATES.filter((t) => t.assetType === asset.type);
  const list = matches.length ? matches : ASSET_TEMPLATES;
  const [tplId, setTplId] = React.useState(list[0].id);
  const [inc, setInc] = React.useState({ checklists: true, tests: true, devices: false });
  const [busy, setBusy] = React.useState(false);
  const tpl = ASSET_TEMPLATES.find((t) => t.id === tplId);

  const counts = {
    checklists: inc.checklists ? tpl.checklists.length : 0,
    tests: inc.tests ? tpl.tests.length : 0,
    devices: inc.devices ? tpl.devices.reduce((s, [, , n]) => s + n, 0) : 0,
  };
  const total = counts.checklists + counts.tests + counts.devices;

  const attach = async () => {
    setBusy(true); await fakeSave(800); setBusy(false);
    const res = st.attachTemplate(asset.id, tpl, { checklists: inc.checklists ? tpl.checklists : [], tests: inc.tests ? tpl.tests : [], devices: inc.devices ? tpl.devices : [] });
    toast({ title: 'Template applied', body: `${res.checklists} checklists · ${res.tests} tests · ${res.devices} devices created`, endpoint: `POST /api/assets/${asset.id}/apply-template` });
    onClose();
  };

  return (
    <Drawer width={600} icon="⎘" title="Attach asset template" subtitle={`Instantiate the standard Cx set onto ${asset.tag}`} onClose={onClose}
      footer={<><div style={{ flex: 1 }}><WT size={11.5} color="ink-soft">{total} record{total === 1 ? '' : 's'} will be created</WT></div><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={attach} disabled={total === 0} icon="⎘">Apply template</BusyBtn></>}>
      <FormSection label={`templates for ${asset.type}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {list.map((t) => (
            <CheckRow key={t.id} on={tplId === t.id} onChange={() => setTplId(t.id)} sub={`${t.discipline} · ${t.checklists.length} checklists · ${t.tests.length} tests`}
              right={<WStamp k="" v={t.assetType} />}>{t.name}</CheckRow>
          ))}
        </div>
      </FormSection>

      <FormSection label="what gets created">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <CheckRow on={inc.checklists} onChange={(x) => setInc((s) => ({ ...s, checklists: x }))} sub={tpl.checklists.map((c) => c[0]).join(' · ')} right={<WPill tone="primary" size="sm">{tpl.checklists.length}</WPill>}>Checklists</CheckRow>
          <CheckRow on={inc.tests} onChange={(x) => setInc((s) => ({ ...s, tests: x }))} sub={tpl.tests.map((c) => c[0]).join(' · ')} right={<WPill tone="primary" size="sm">{tpl.tests.length}</WPill>}>Test scripts</CheckRow>
          <CheckRow on={inc.devices} onChange={(x) => setInc((s) => ({ ...s, devices: x }))} sub={tpl.devices.map(([p, , n]) => `${n}× ${p}`).join(' · ')} right={<WPill tone="ink" size="sm">{tpl.devices.reduce((s, [, , n]) => s + n, 0)}</WPill>}>Device defaults</CheckRow>
        </div>
      </FormSection>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 9, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)', marginBottom: 16 }}>
        <WIcon glyph="✦" color="ai" />
        <WT size={11.5} color="ink-soft" style={{ flex: 1 }}>CxAI maps the template's items to this asset's specs and pre-flags any that don't apply.</WT>
      </div>

      <SpecNote method="POST" path={`/api/assets/${asset.id}/apply-template`} fields={[['templateId', 'fk<AssetTemplate>', true], ['include.checklists', 'bool', true], ['include.tests', 'bool', true], ['include.devices', 'bool', true]]}
        note="Transaction: creates checklist_instances + test_scripts (+ sub_assets) in one call; returns created counts. Idempotency-Key recommended." />
    </Drawer>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ASSIGN CHECKLIST — centered modal
// ════════════════════════════════════════════════════════════════════════════
function AssignChecklistModal({ st, asset, onClose }) {
  const toast = useToast();
  const library = React.useMemo(() => {
    const seen = {}; const out = [];
    ASSET_TEMPLATES.forEach((t) => t.checklists.forEach(([code, name, n]) => { if (!seen[code]) { seen[code] = 1; out.push({ code, name, n }); } }));
    return out;
  }, []);
  const [pick, setPick] = React.useState(library[0].code);
  const [assignee, setAssignee] = React.useState('u-bl');
  const [witness, setWitness] = React.useState(true);
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const chosen = library.find((l) => l.code === pick);

  const submit = async () => {
    setSubmitted(true);
    if (!pick) return;
    setBusy(true); await fakeSave(600); setBusy(false);
    st.assignChecklist(asset.id, { name: chosen.name, code: chosen.code, assigneeId: assignee, witnessRequired: witness, itemCount: chosen.n });
    toast({ title: 'Checklist assigned', body: `${chosen.code} → ${USERS.find((u) => u.id === assignee).name}`, endpoint: `POST /api/assets/${asset.id}/checklists` });
    onClose();
  };

  return (
    <Modal width={500} icon="☑" title="Assign checklist" subtitle={`Attach a checklist to ${asset.tag}`} onClose={onClose}
      footer={<><div style={{ flex: 1 }} /><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={submit} icon="+">Assign</BusyBtn></>}>
      <Field label="checklist" required>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 220, overflow: 'auto' }} className="ax-scroll">
          {library.map((l) => (
            <CheckRow key={l.code} on={pick === l.code} onChange={() => setPick(l.code)} sub={`${l.n} items`} right={<WStamp k="" v={l.code} />}>{l.name}</CheckRow>
          ))}
        </div>
      </Field>
      <div style={{ ...grid2, marginTop: 14 }}>
        <Field label="assignee"><Select value={assignee} onChange={setAssignee} options={USERS.map((u) => [u.id, u.name])} /></Field>
        <Field label="witness"><div style={{ paddingTop: 6 }}><Toggle on={witness} onChange={setWitness} label="CxA witness required" /></div></Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <SpecNote method="POST" path={`/api/assets/${asset.id}/checklists`} entity="ChecklistInstance" note="Pass templateId to clone its items; itemCount/passCount are derived server-side." />
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// OPEN / RUN CHECKLIST — drawer runner with item results + witness sign-off
// ════════════════════════════════════════════════════════════════════════════
function ChecklistRunnerDrawer({ st, asset, checklist, onClose }) {
  const toast = useToast();
  const n = Math.min(8, Math.max(4, checklist.itemCount || 6));
  const refs = ['M-01', 'M-01', 'M-02', 'M-02', 'M-03', 'M-04', 'M-04', 'M-05'];
  const sampleItems = [
    'Shipping stops, bracing & packing removed', 'Nameplate / tag readable and correct', 'Asset location matches drawing',
    'Installation per spec; anchor bolts torqued', 'Access clearance per code', 'Coil piping connected & labeled',
    'Condensate drain trapped & flowing', 'Control wiring landed & terminated',
  ];
  const init = Array.from({ length: n }, (_, i) => (i < (checklist.passCount || 0) ? 'pass' : 'pending'));
  const [results, setResults] = React.useState(init);
  const [busy, setBusy] = React.useState(false);
  const [signed, setSigned] = React.useState(false);
  const passes = results.filter((r) => r === 'pass').length;
  const fails = results.filter((r) => r === 'fail').length;
  const RES = { pass: ['ok', '✓'], fail: ['warn', '✕'], flag: ['ai', '!'], pending: ['ink-soft', '○'] };

  const save = async () => {
    setBusy(true); await fakeSave(650); setBusy(false);
    const newPass = Math.min(checklist.itemCount, passes);
    if (checklist.id) {
      st.updateChecklist && st.updateChecklist(asset.id, checklist.id, { passCount: newPass, status: newPass >= checklist.itemCount ? 'passed' : 'in progress' });
    }
    toast({ title: 'Checklist progress saved', body: `${passes} pass · ${fails} fail${signed ? ' · witnessed' : ''}`, endpoint: `PATCH /api/checklists/${checklist.id || ':id'}/items` });
    onClose();
  };

  const footer = (
    <React.Fragment>
      <div style={{ flex: 1, display: 'flex', gap: 6 }}>
        <WPill tone="ok" size="sm">{passes} pass</WPill>
        {fails ? <WPill tone="warn" size="sm">{fails} fail</WPill> : null}
      </div>
      <Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Close</WBtn></Press>
      <BusyBtn busy={busy} onClick={save} icon="✓">Save progress</BusyBtn>
    </React.Fragment>
  );
  const specFields = [['items[].itemId', 'uuid', true], ['items[].result', 'enum result', true], ['items[].photoId', 'fk File', false], ['witnessSignature', 'json', false, 'userId + timestamp when witnessRequired']];

  return (
    <Drawer width={620} icon="☑" title={checklist.name} subtitle={`${checklist.code || 'checklist'} · ${asset.tag}`} onClose={onClose} footer={footer}>
      {checklist.witnessRequired ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 9, background: signed ? 'var(--ui-ok-soft)' : 'var(--ui-ai-soft)', border: `1px solid ${signed ? 'var(--ui-ok-line)' : 'var(--ui-ai-line)'}`, marginBottom: 16 }}>
          <WIcon glyph={signed ? '✓' : '✦'} color={signed ? 'ok' : 'ai'} />
          <WT size={12} color="ink-soft" style={{ flex: 1 }}>{signed ? 'Witnessed by J. Marsh (CxA) · just now' : 'CxA witness signature required to close this checklist.'}</WT>
          {!signed ? <Press onClick={() => setSigned(true)}><WBtn variant="outline" tone="ai" size="sm" icon="✎">sign as witness</WBtn></Press> : null}
        </div>
      ) : null}

      <div style={{ border: '1px solid var(--ui-line)', borderRadius: 8, overflow: 'hidden' }}>
        {results.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 13px', borderBottom: i < results.length - 1 ? '1px solid var(--ui-line)' : 'none' }}>
            <WT size={10.5} mono color="ink-soft" style={{ width: 38, flexShrink: 0 }}>{refs[i]}</WT>
            <WT size={12.5} style={{ flex: 1 }}>{sampleItems[i]}</WT>
            <div style={{ display: 'flex', gap: 4 }}>
              {['pass', 'fail', 'flag'].map((res) => {
                const meta = RES[res]; const on = r === res;
                return (
                  <Press key={res} onClick={() => setResults((s) => s.map((x, k) => (k === i ? res : x)))}>
                    <span style={{ width: 26, height: 24, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: on ? `var(--ui-${meta[0]}-soft)` : 'var(--ui-panel-3)', border: `1px solid ${on ? `var(--ui-${meta[0]}-line)` : 'var(--ui-line)'}`, color: on ? `var(--ui-${meta[0]})` : 'var(--ui-ink-faint)' }}>{meta[1]}</span>
                  </Press>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <WT size={11} color="ink-faint" style={{ marginTop: 8 }}>Showing {n} of {checklist.itemCount || n} items · field runner preview.</WT>
      <div style={{ marginTop: 16 }}>
        <SpecNote method="PATCH" path={`/api/checklists/${checklist.id || ':id'}/items`} fields={specFields} note="Bulk item update; closing requires all items resolved + witness signature when witnessRequired." />
      </div>
    </Drawer>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// LOG ISSUE — centered modal
// ════════════════════════════════════════════════════════════════════════════
function LogIssueModal({ st, asset, prefill, onClose }) {
  const toast = useToast();
  const draft = prefill && prefill.draftRfiFrom;
  const [v, setV] = React.useState(() => ({ severity: draft ? draft.severity : 'major', title: draft ? `RFI: ${draft.title}` : '', description: draft ? draft.description : '', subAssetId: (prefill && prefill.subAssetId) || '', assigneeId: 'u-bl', photoIds: [] }));
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const devices = st.devicesFor(asset.id);
  const errs = {};
  if (!v.title.trim()) errs.title = 'A short title is required';
  const showErr = (k) => (submitted ? errs[k] : null);

  const submit = async () => {
    setSubmitted(true);
    if (Object.keys(errs).length) return;
    setBusy(true); await fakeSave(600); setBusy(false);
    st.logIssue(asset.id, v);
    toast({ title: 'Issue logged', body: `${v.severity} · ${v.title}`, tone: v.severity === 'critical' ? 'warn' : 'ok', endpoint: 'POST /api/issues' });
    onClose();
  };

  return (
    <Modal width={520} icon="▲" tone="warn" title={draft ? 'Draft RFI from issue' : 'Log issue'} subtitle={`Against ${asset.tag}`} onClose={onClose}
      footer={<><div style={{ flex: 1 }} /><Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press><BusyBtn busy={busy} onClick={submit} tone="warn" icon="+">Log issue</BusyBtn></>}>
      <Field label="severity" required>
        <Seg value={v.severity} onChange={(x) => set('severity', x)} options={ENUMS.Severity.map((s) => [s, s])} />
      </Field>
      <div style={{ marginTop: 14 }}>
        <Field label="title" required error={showErr('title')}><TextInput value={v.title} onChange={(x) => set('title', x)} placeholder="COIL-DX refrigerant charge below spec" invalid={!!showErr('title')} /></Field>
      </div>
      <div style={{ marginTop: 14 }}>
        <Field label="description" hint="optional"><Textarea value={v.description} onChange={(x) => set('description', x)} placeholder="What's wrong, where, and what spec it violates…" rows={3} /></Field>
      </div>
      <div style={{ ...grid2, marginTop: 14 }}>
        <Field label="device" hint="optional"><Select value={v.subAssetId} onChange={(x) => set('subAssetId', x)} options={devices.map((d) => [d.id, `${d.tag} · ${d.description}`])} placeholder="— whole asset —" /></Field>
        <Field label="assign to"><Select value={v.assigneeId} onChange={(x) => set('assigneeId', x)} options={USERS.map((u) => [u.id, u.name])} /></Field>
      </div>
      <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
        <Press onClick={() => set('photoIds', [...v.photoIds, 'IMG_' + (2050 + v.photoIds.length)])}><WBtn variant="outline" tone="primary" size="sm" icon="▦">attach photo</WBtn></Press>
        <div style={{ display: 'flex', gap: 6 }}>{v.photoIds.map((p, i) => <WPill key={i} tone="primary" size="sm">{p}</WPill>)}</div>
        <div style={{ flex: 1 }} />
        <WAI compact>✦ classify & route</WAI>
      </div>
      <div style={{ marginTop: 16 }}>
        <SpecNote method="POST" path="/api/issues" entity="Issue" note="loggedById comes from the session; status defaults to 'open'. subAssetId is optional (null = whole asset)." />
      </div>
    </Modal>
  );
}

Object.assign(window, { DeviceModal, AttachTemplateDrawer, AssignChecklistModal, ChecklistRunnerDrawer, LogIssueModal });
