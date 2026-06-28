/* assets/flows-asset.jsx — create / edit asset (drawer).
   Carries: required marks · inline validation · duplicate-tag conflict ·
   loading + success · AI assist · a SpecNote (the backend contract). */

const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 };

function AssetFormDrawer({ st, mode, asset, onClose, onDone }) {
  const toast = useToast();
  const initial = asset || {};
  const [v, setV] = React.useState(() => ({
    tag: '', type: 'AHU', discipline: 'Mechanical', description: '', status: 'awaiting', phase: 'design',
    building: '', level: '', room: '', grid: '', ownerOrgId: 'org-1', vendorOrgId: '', assigneeId: '',
    scheduledDate: '', nameplate: {}, ...initial,
  }));
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [aiFilled, setAiFilled] = React.useState(false);
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const setNp = (k, val) => setV((s) => ({ ...s, nameplate: { ...s.nameplate, [k]: val } }));

  const dupTag = v.tag.trim() && st.db.assets.some((a) => a.tag.toLowerCase() === v.tag.trim().toLowerCase() && a.id !== initial.id);
  const errs = {};
  if (!v.tag.trim()) errs.tag = 'Tag is required';
  else if (dupTag) errs.tag = `Tag “${v.tag.trim()}” already exists on this project`;
  if (!v.building.trim()) errs.building = 'Building is required';
  const showErr = (k) => (submitted ? errs[k] : null);

  const aiPrefill = () => {
    setV((s) => ({ ...s, type: 'AHU', discipline: 'Mechanical', description: s.description || 'Air handler · supply 28k cfm',
      nameplate: { manufacturer: 'Daikin Applied', model: 'Vision 042-CW', serial: 'STX-0042-118', supplyAirflow: '28,000 cfm', externalSP: '3.5 in. w.c.', motor: '75 hp · premium eff', electrical: '460 V / 3Ø / 92 A', coolingCoil: 'CHW · 12-row', filtration: 'MERV 13 + 14', weight: '9,840 lb' } }));
    setAiFilled(true);
    toast({ title: 'Nameplate extracted', body: 'Daikin Vision 042-CW · 10 fields filled — review before saving', endpoint: 'POST /ai/extract' });
  };

  const submit = async () => {
    setSubmitted(true);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await fakeSave();
    setBusy(false);
    const payload = { ...v, tag: v.tag.trim(), vendorOrgId: v.vendorOrgId || null, assigneeId: v.assigneeId || null };
    if (mode === 'create') {
      const { id: _omit, ...clean } = payload;
      const rec = st.createAsset(clean);
      toast({ title: `${rec.tag} created`, body: 'New asset added to the register', endpoint: 'POST /api/assets' });
      onDone(rec);
    } else {
      st.updateAsset(initial.id, payload);
      toast({ title: `${payload.tag} saved`, body: 'Changes written', endpoint: `PATCH /api/assets/${initial.id}` });
      onDone({ ...initial, ...payload });
    }
  };

  const npFields = [['manufacturer', 'Manufacturer'], ['model', 'Model'], ['serial', 'Serial no.'], ['supplyAirflow', 'Supply airflow'], ['externalSP', 'External SP'], ['motor', 'Motor'], ['electrical', 'Electrical'], ['coolingCoil', 'Cooling coil'], ['filtration', 'Filtration'], ['weight', 'Op. weight']];

  return (
    <Drawer width={660}
      title={mode === 'create' ? 'New asset' : `Edit ${asset.tag}`}
      subtitle={mode === 'create' ? 'Register a single asset manually' : 'Update identity, location & spec'}
      icon={mode === 'create' ? '+' : '✎'} onClose={onClose}
      footer={<>
        <div style={{ flex: 1 }}>{submitted && Object.keys(errs).length ? <WT size={11.5} color="warn">Fix {Object.keys(errs).length} field{Object.keys(errs).length > 1 ? 's' : ''} above</WT> : <WT size={11} mono color="ink-faint">esc to cancel</WT>}</div>
        <Press onClick={onClose}><WBtn variant="outline" tone="ink-soft">Cancel</WBtn></Press>
        <BusyBtn busy={busy} onClick={submit} icon={mode === 'create' ? '+' : '✓'}>{mode === 'create' ? 'Create asset' : 'Save changes'}</BusyBtn>
      </>}>

      {/* AI assist banner */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 12px', borderRadius: 9, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)', marginBottom: 16 }}>
        <WIcon glyph="✦" color="ai" />
        <div style={{ flex: 1 }}>
          <WT size={12.5} weight={500} color="ai">Drop a cut sheet or nameplate photo to autofill</WT>
          <WT size={11} color="ink-soft" style={{ marginTop: 1 }}>CxAI extracts spec fields — you stay in control and can edit everything.</WT>
        </div>
        <Press onClick={aiPrefill}><WBtn variant="outline" tone="ai" size="sm" icon="⤒">extract</WBtn></Press>
      </div>

      <FormSection label="identity">
        <div style={grid2}>
          <Field label="tag" required hint="unique" error={showErr('tag')}>
            <TextInput value={v.tag} onChange={(x) => set('tag', x)} placeholder="AHU-007" mono invalid={!!showErr('tag')}
              rightAdorn={v.tag.trim() && !dupTag ? <WPill tone="ok" size="sm">unique ✓</WPill> : dupTag ? <WPill tone="warn" size="sm">taken</WPill> : null} />
          </Field>
          <Field label="asset type" required><Select value={v.type} onChange={(x) => set('type', x)} options={ENUMS.AssetType} /></Field>
          <Field label="discipline" required><Select value={v.discipline} onChange={(x) => set('discipline', x)} options={ENUMS.Discipline} /></Field>
          <Field label="status"><Select value={v.status} onChange={(x) => set('status', x)} options={ENUMS.AssetStatus} /></Field>
          <Field label="description" wide><TextInput value={v.description} onChange={(x) => set('description', x)} placeholder="Hall B north · supply 28,000 cfm" /></Field>
        </div>
      </FormSection>

      <FormSection label="location">
        <div style={grid2}>
          <Field label="building" required error={showErr('building')}><TextInput value={v.building} onChange={(x) => set('building', x)} placeholder="B" invalid={!!showErr('building')} /></Field>
          <Field label="level"><TextInput value={v.level} onChange={(x) => set('level', x)} placeholder="Level 1" /></Field>
          <Field label="room"><TextInput value={v.room} onChange={(x) => set('room', x)} placeholder="Mech rm 1.04" /></Field>
          <Field label="BIM grid ref"><TextInput value={v.grid} onChange={(x) => set('grid', x)} placeholder="C-7" mono /></Field>
        </div>
      </FormSection>

      <FormSection label="responsibility & schedule">
        <div style={grid2}>
          <Field label="owner"><Select value={v.ownerOrgId} onChange={(x) => set('ownerOrgId', x)} options={ORGS.map((o) => [o.id, o.name])} /></Field>
          <Field label="vendor / sub"><Select value={v.vendorOrgId} onChange={(x) => set('vendorOrgId', x)} options={ORGS.map((o) => [o.id, o.name])} placeholder="— none —" /></Field>
          <Field label="assignee (CxA)"><Select value={v.assigneeId} onChange={(x) => set('assigneeId', x)} options={USERS.map((u) => [u.id, u.name])} placeholder="— unassigned —" /></Field>
          <Field label="phase"><Select value={v.phase} onChange={(x) => set('phase', x)} options={ENUMS.Phase} /></Field>
          <Field label="scheduled date"><TextInput value={v.scheduledDate} onChange={(x) => set('scheduledDate', x)} placeholder="2026-05-28" type="date" /></Field>
        </div>
      </FormSection>

      <FormSection label="nameplate & spec" right={aiFilled ? <WPill tone="ai" size="sm">✦ AI filled</WPill> : <WT size={10.5} color="ink-faint">optional</WT>}>
        <div style={grid2}>
          {npFields.map(([k, label]) => <Field key={k} label={label}><TextInput value={v.nameplate[k] || ''} onChange={(x) => setNp(k, x)} mono /></Field>)}
        </div>
      </FormSection>

      <SpecNote method={mode === 'create' ? 'POST' : 'PATCH'} path={mode === 'create' ? '/api/assets' : `/api/assets/${initial.id}`} entity="Asset"
        note="nameplate is an embedded JSON block (see Nameplate entity). Server enforces unique (projectId, tag); the 409 maps to the inline 'tag taken' error above." />
    </Drawer>
  );
}

function CreateAssetDrawer({ st, seed, onClose, onCreated }) { return <AssetFormDrawer st={st} mode="create" asset={seed || undefined} onClose={onClose} onDone={onCreated} />; }
function EditAssetDrawer({ st, asset, onClose, onSaved }) { return <AssetFormDrawer st={st} mode="edit" asset={asset} onClose={onClose} onDone={onSaved} />; }

Object.assign(window, { AssetFormDrawer, CreateAssetDrawer, EditAssetDrawer, grid2 });
