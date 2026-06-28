/* screens/template-config.jsx — Asset template configurator.
   Click an asset template → configure its spec, sub-assets, bundled checklists & tests
   in one place. Left = config-section rail (the sidebar pattern they liked).
   Right = the live assets this template is attached to (changes propagate).
   section = details | checklists  (others stubbed in the rail) */

const CFG_SECTIONS = [
  ['details',    'Details',            null, '▤'],
  ['spec',       'Spec fields',        '12', '⊞'],
  ['devices',    'Sub-asset defaults', '14', '◆'],
  ['checklists', 'Checklists',          '3', '☑'],
  ['tests',      'Tests',               '5', '◎'],
  ['settings',   'Settings',           null, '⚙'],
];

const CFG_ASSETS = [
  ['AHU-007', 'in progress', false], ['AHU-008', 'commissioned', false], ['AHU-009', 'in progress', true],
  ['AHU-010', 'in progress', false], ['AHU-011', 'blocked', false], ['AHU-012', 'awaiting', false],
  ['AHU-013', 'commissioned', false], ['AHU-014', 'in progress', true],
];

// config-section rail
function ConfigRail({ active }) {
  return (
    <div style={{ width: 212, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <div style={{ padding: '14px 12px 8px' }}>
        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>configure</WT>
      </div>
      <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
        {CFG_SECTIONS.map(([id, label, count, glyph]) => {
          const on = id === active;
          return (
            <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', borderRadius: 6, background: on ? 'var(--ui-primary-soft)' : 'transparent', border: on ? '1px solid var(--ui-primary-line)' : '1px solid transparent' }}>
              <span style={{ width: 16, textAlign: 'center', fontFamily: 'Geist Mono', fontSize: 12, color: on ? 'var(--ui-primary)' : 'var(--ui-ink-faint)' }}>{glyph}</span>
              <WT size={13} weight={on ? 500 : 400} color={on ? 'primary' : 'ink'} style={{ flex: 1 }}>{label}</WT>
              {count ? <WT size={10.5} mono color={on ? 'primary' : 'ink-faint'}>{count}</WT> : null}
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: 'var(--ui-line)', margin: '12px 12px' }} />
      <div style={{ padding: '0 12px 16px' }}>
        <div style={{ padding: 11, borderRadius: 8, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)' }}>
          <WSectionLabel tone="ai" dot>copilot</WSectionLabel>
          <WT size={11.5} style={{ marginTop: 8, lineHeight: 1.4 }}>2 published AHUs are missing the new condensate check. Backfill it?</WT>
          <WBtn variant="outline" tone="ai" size="sm" style={{ marginTop: 8 }}>review &amp; apply</WBtn>
        </div>
      </div>
    </div>
  );
}

// attached-assets right rail (shared across sections)
function AttachedAssetsRail() {
  return (
    <div style={{ width: 264, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 16, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'auto' }}>
      <div style={{ padding: 11, borderRadius: 8, background: 'var(--ui-primary-soft)', border: '1px solid var(--ui-primary-line)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <WT size={24} mono weight={700} color="primary">18</WT>
          <WT size={12} color="ink-soft">assets use this template</WT>
        </div>
        <WT size={11} color="ink-soft" style={{ marginTop: 4, lineHeight: 1.4 }}>Publishing changes pushes to all 18 · <b style={{ color: 'var(--ui-ai)' }}>2 have local overrides</b> and won’t be touched.</WT>
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <WSectionLabel tone="primary">attached assets</WSectionLabel>
          <WT size={10.5} mono color="ink-faint">8 / 18</WT>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {CFG_ASSETS.map(([tag, st, override], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 9px', borderRadius: 6, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)' }}>
              <WT size={12} mono weight={600} style={{ flex: 1 }}>{tag}</WT>
              {override ? <WPill tone="ai" size="sm">override</WPill> : null}
              <AStatusPill status={st} size={9.5} />
            </div>
          ))}
        </div>
        <WBtn variant="ghost" tone="primary" size="sm" block style={{ marginTop: 8 }}>show all 18 →</WBtn>
      </div>
    </div>
  );
}

// ── KPI hero (shared) ───────────────────────────────────────────────────────
function TemplateHero() {
  return (
    <div style={{ padding: '16px 24px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel)', flexShrink: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
            <WStamp k="id" v="ahu.mech" />
            <WStamp k="disc" v="MECH" />
            <WStamp k="rev" v="v3.2" />
            <WStamp k="standard" v="ASHRAE Gdl 0" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <WH size={28}>AHU · Air Handler</WH>
            <WPill tone="ok" size="md">published</WPill>
          </div>
          <WT size={13} color="ink-soft" style={{ marginTop: 6 }}>Asset template · defines spec schema, default devices, and the checklists & tests every air handler inherits</WT>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <WBtn variant="outline" tone="primary" size="sm" icon="◷">version history</WBtn>
            <WBtn variant="outline" tone="primary" size="sm">save draft</WBtn>
            <WBtn tone="primary" hero icon="▲">publish to 18</WBtn>
          </div>
          <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>edited 2h ago by JM · draft ahead of v3.2</WT>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginTop: 16 }}>
        {[['checklists', '3', 'primary', '40 items total'], ['tests', '5', 'primary', '21 readings'], ['spec fields', '12', 'ink-soft', 'nameplate schema'], ['device defaults', '14', 'ink-soft', 'auto-created'], ['attached assets', '18', 'ok', 'across DC-12']].map(([k, v, c, sub], i) => (
        <WBox key={i} seed={`tk${i}`} style={{ padding: 12 }}>
          <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{k}</WT>
          <WH size={22} weight={600} style={{ marginTop: 4, color: c === 'ink-soft' ? 'var(--ui-ink)' : `var(--ui-${c})` }}>{v}</WH>
          <WT size={11} color="ink-soft" style={{ marginTop: 2 }}>{sub}</WT>
        </WBox>
        ))}
      </div>
    </div>
  );
}

// ── DETAILS section ─────────────────────────────────────────────────────────
function CfgDetails() {
  const specFields = [
    ['Manufacturer', 'text'], ['Model', 'text'], ['Serial no.', 'text'], ['Supply airflow', 'cfm'],
    ['External SP', 'in. w.c.'], ['Motor', 'hp'], ['Electrical', 'V/Ø/A'], ['Cooling coil', 'select'],
    ['Filtration', 'select'], ['Operating weight', 'lb'], ['Refrigerant', 'select'], ['Controls', 'select'],
  ];
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <ACard seed="td" label="template details" right={<WBtn variant="ghost" tone="primary" size="sm">edit</WBtn>}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px 18px' }}>
          <AKV k="display name" v="AHU · Air Handler" />
          <AKV k="discipline" v="Mechanical" />
          <AKV k="category" v="Air-side · rotating" />
          <AKV k="tag convention" v="AHU-###" mono />
          <AKV k="default phase gate" v="Pre-func → Func → IST" />
          <AKV k="owner approval" v="required at turnover" />
        </div>
      </ACard>

      <ACard seed="ts" label="spec / nameplate schema · 12 fields" tone="primary" right={<WBtn variant="ghost" tone="primary" size="sm" icon="+">add field</WBtn>}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {specFields.map(([f, t], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 6, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }}>
              <span style={{ fontFamily: 'Geist Mono', fontSize: 11, color: 'var(--ui-ink-faint)' }}>⠿</span>
              <WT size={12.5} weight={500} style={{ flex: 1 }}>{f}</WT>
              <WT size={10} mono color="ink-faint" style={{ padding: '1px 6px', borderRadius: 4, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)' }}>{t}</WT>
            </div>
          ))}
        </div>
      </ACard>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <ACard seed="bc" label="bundled checklists · 3" tone="ok" right={<WBtn variant="ghost" tone="primary" size="sm">manage</WBtn>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['Mechanical pre-functional', '18 items'], ['Mechanical functional', '22 items'], ['Smoke control test', '9 items']].map(([n, m], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 6, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }}>
                <WIcon glyph="☑" color="ok" size={13} />
                <WT size={12.5} weight={500} style={{ flex: 1 }}>{n}</WT>
                <WT size={11} mono color="ink-faint">{m}</WT>
              </div>
            ))}
          </div>
        </ACard>
        <ACard seed="bt" label="bundled tests · 5" tone="ai" right={<WBtn variant="ghost" tone="primary" size="sm">manage</WBtn>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['Airflow balancing & TAB', '5 readings'], ['VFD speed verification', '3 readings'], ['CHW coil control loop', '4 readings'], ['Economizer sequence', '6 readings'], ['Smoke / IST integration', '3 readings']].map(([n, m], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 6, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }}>
                <WIcon glyph="◎" color="ai" size={13} />
                <WT size={12.5} weight={500} style={{ flex: 1 }}>{n}</WT>
                <WT size={11} mono color="ink-faint">{m}</WT>
              </div>
            ))}
          </div>
        </ACard>
      </div>
    </div>
  );
}

// ── CHECKLISTS section (the modify-within experience) ───────────────────────
function CfgChecklists() {
  const items = [
    ['§', 'M-01 · Receiving & inspection', null, null, null],
    ['i', 'Shipping stops, bracing & packing removed', true, 'CxA', false],
    ['i', 'Nameplate / tag readable and matches schedule', true, 'CxA', true],
    ['§', 'M-02 · Installation', null, null, null],
    ['i', 'Asset location matches drawing M-204', true, 'CxA', false],
    ['i', 'Anchor bolts torqued to spec', true, 'CxA', false],
    ['i', 'Condensate drain trapped & flowing', true, 'CxA', true],
    ['add', 'add item to M-02', null, null, null],
  ];
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <WSectionLabel tone="ok">3 checklist templates bundled</WSectionLabel>
          <WH size={17} weight={600} style={{ marginTop: 6 }}>Checklists every AHU inherits</WH>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <WBtn variant="ghost" tone="ai" size="sm" icon="✦">suggest missing checks</WBtn>
          <WBtn variant="outline" tone="primary" size="sm" icon="⊞">attach existing</WBtn>
          <WBtn tone="primary" size="sm" icon="+">new checklist</WBtn>
        </div>
      </div>

      {/* collapsed bundled checklists */}
      {[['Mechanical pre-functional', 'v3.2', 18, true], ['Mechanical functional', 'v2.0', 22, false], ['Smoke control test', 'v1.2', 9, false]].map(([name, rev, n, open], i) => (
        <WBox key={i} seed={`cc${i}`} style={{ padding: 0, overflow: 'hidden', borderColor: open ? 'var(--ui-primary-line)' : 'var(--ui-line)' }}>
          {/* header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: open ? 'var(--ui-primary-soft)' : 'var(--ui-panel-2)', borderBottom: open ? '1px solid var(--ui-primary-line)' : 'none' }}>
            <span style={{ fontFamily: 'Geist Mono', fontSize: 12, color: 'var(--ui-ink-faint)' }}>⠿</span>
            <WIcon glyph={open ? '▾' : '▸'} color="ink-soft" size={12} />
            <WT size={14} weight={600} color={open ? 'primary' : 'ink'}>{name}</WT>
            <WStamp k="rev" v={rev} />
            <WT size={11} mono color="ink-soft">{n} items</WT>
            <div style={{ flex: 1 }} />
            <WPill tone="ink" size="sm">CxA witness</WPill>
            <WBtn variant="ghost" tone="ink-soft" size="sm">edit meta</WBtn>
            <WIcon glyph="⋯" color="ink-faint" size={14} />
          </div>

          {/* expanded item editor */}
          {open ? (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr 90px 80px 70px 60px', padding: '7px 14px', background: 'var(--ui-panel-3)', borderBottom: '1px solid var(--ui-line)' }}>
                {['', 'Item', 'Required', 'Witness', 'Photo', ''].map((h, j) => <WT key={j} size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{h}</WT>)}
              </div>
              {items.map((r, j) => {
                if (r[0] === '§') return (
                  <div key={j} style={{ padding: '9px 14px', background: 'var(--ui-panel-2)', borderBottom: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <WT size={11} mono weight={600} color="primary" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{r[1]}</WT>
                  </div>
                );
                if (r[0] === 'add') return (
                  <div key={j} style={{ padding: '9px 14px', borderBottom: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <WIcon glyph="+" color="primary" size={13} />
                    <WT size={12.5} color="primary" weight={500}>{r[1]}</WT>
                  </div>
                );
                return (
                  <div key={j} style={{ display: 'grid', gridTemplateColumns: '24px 1fr 90px 80px 70px 60px', padding: '9px 14px', borderBottom: '1px solid var(--ui-line)', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'Geist Mono', fontSize: 12, color: 'var(--ui-ink-faint)', cursor: 'grab' }}>⠿</span>
                    <WT size={12.5}>{r[1]}</WT>
                    {/* required toggle */}
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ width: 26, height: 15, borderRadius: 999, background: r[2] ? 'var(--ui-primary)' : 'var(--ui-line-strong)', position: 'relative', flexShrink: 0 }}>
                        <span style={{ position: 'absolute', top: 2, left: r[2] ? 13 : 2, width: 11, height: 11, borderRadius: 999, background: '#fff' }} />
                      </span>
                      <WT size={11} mono color={r[2] ? 'primary' : 'ink-faint'}>{r[2] ? 'yes' : 'no'}</WT>
                    </span>
                    <WPill tone="ink" size="sm">{r[3]}</WPill>
                    {r[4] ? <WPill tone="primary" size="sm">▦ req</WPill> : <WT size={11} color="ink-faint">—</WT>}
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <WIcon glyph="⧉" color="ink-faint" size={13} />
                      <WIcon glyph="✕" color="ink-faint" size={13} />
                    </div>
                  </div>
                );
              })}
              <div style={{ padding: '9px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--ui-panel-2)' }}>
                <WT size={11} color="ink-soft">showing 5 of 18 items · 5 sections</WT>
                <div style={{ display: 'flex', gap: 6 }}>
                  <WBtn variant="ghost" tone="primary" size="sm" icon="+">add section</WBtn>
                  <WBtn variant="outline" tone="primary" size="sm">open full editor →</WBtn>
                </div>
              </div>
            </div>
          ) : null}
        </WBox>
      ))}
    </div>
  );
}

// small toggle
function ATog({ on }) {
  return (
    <span style={{ width: 26, height: 15, borderRadius: 999, background: on ? 'var(--ui-primary)' : 'var(--ui-line-strong)', position: 'relative', flexShrink: 0, display: 'inline-block' }}>
      <span style={{ position: 'absolute', top: 2, left: on ? 13 : 2, width: 11, height: 11, borderRadius: 999, background: '#fff' }} />
    </span>
  );
}

// ── SUB-ASSET DEFAULTS section ──────────────────────────────────────────────
function CfgDevices() {
  const devs = [
    ['DMP-##', 'Air damper (OA / MA / RA)', 'Damper', '3', true, 'Damper stroke'],
    ['FIL-##', 'Filter rack', 'Filter', '2', true, '—'],
    ['COIL-CHW', 'Chilled water coil', 'Coil', '1', true, 'CHW coil control'],
    ['COIL-DX', 'DX cooling coil', 'Coil', '1', false, 'DX charge'],
    ['FAN-SF#', 'Supply fan + VFD', 'VFD', '1', true, 'VFD speed verify'],
    ['FAN-SF#-M', 'Supply fan motor', 'Motor', '1', true, 'Motor insulation'],
    ['HUM-##', 'Steam humidifier', 'Humidifier', '1', false, 'Humidifier startup'],
    ['SD-##', 'Duct smoke detector', 'Detector', '2', true, 'Smoke / IST'],
  ];
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <WSectionLabel tone="primary">14 device defaults</WSectionLabel>
          <WH size={17} weight={600} style={{ marginTop: 6 }}>Sub-assets auto-created on every AHU</WH>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <WBtn variant="ghost" tone="ai" size="sm" icon="✦">infer from spec PDF</WBtn>
          <WBtn tone="primary" size="sm" icon="+">add device default</WBtn>
        </div>
      </div>

      <WBox seed="devtbl" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '24px 110px 1fr 100px 50px 90px 150px 50px', padding: '8px 14px', background: 'var(--ui-panel-3)', borderBottom: '1px solid var(--ui-line)' }}>
          {['', 'Tag pattern', 'Description', 'Type', 'Qty', 'Required', 'Inherits checklist', ''].map((h, i) => <WT key={i} size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{h}</WT>)}
        </div>
        {devs.map((r, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '24px 110px 1fr 100px 50px 90px 150px 50px', padding: '10px 14px', borderBottom: i < devs.length - 1 ? '1px solid var(--ui-line)' : 'none', alignItems: 'center' }}>
            <span style={{ fontFamily: 'Geist Mono', fontSize: 12, color: 'var(--ui-ink-faint)', cursor: 'grab' }}>⠿</span>
            <WT size={12} mono weight={600} color="primary">{r[0]}</WT>
            <WT size={12.5}>{r[1]}</WT>
            <WT size={11.5} color="ink-soft">{r[2]}</WT>
            <WT size={12} mono color="ink-soft">{r[3]}</WT>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><ATog on={r[4]} /><WT size={10.5} mono color={r[4] ? 'primary' : 'ink-faint'}>{r[4] ? 'yes' : 'opt'}</WT></span>
            {r[5] !== '—' ? <WPill tone="ok" size="sm">☑ {r[5]}</WPill> : <WT size={11} color="ink-faint">—</WT>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <WIcon glyph="⧉" color="ink-faint" size={13} />
              <WIcon glyph="✕" color="ink-faint" size={13} />
            </div>
          </div>
        ))}
        <div style={{ padding: '9px 14px', background: 'var(--ui-panel-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <WIcon glyph="+" color="primary" size={13} />
          <WT size={12.5} color="primary" weight={500}>add device default</WT>
        </div>
      </WBox>
      <WNote>when an AHU asset is created from this template, these 14 sub-assets are generated with tags filled in and their checklist already attached.</WNote>
    </div>
  );
}

// ── TESTS section (modify bundled test templates) ───────────────────────────
function CfgTests() {
  const readings = [
    ['Supply airflow', '28,000 cfm', '±5%', 'Pitot traverse'],
    ['Return airflow', '24,000 cfm', '±5%', 'Pitot traverse'],
    ['External static', '3.50 in w.c.', '±10%', 'Manometer'],
    ['Fan motor amps', '92 A', '≤ FLA', 'Clamp meter'],
    ['Discharge air temp', '55 °F', '±2 °F', 'DDC + handheld'],
  ];
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <WSectionLabel tone="ai">5 test templates bundled</WSectionLabel>
          <WH size={17} weight={600} style={{ marginTop: 6 }}>Functional & performance tests every AHU inherits</WH>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <WBtn variant="ghost" tone="ai" size="sm" icon="✦">suggest readings</WBtn>
          <WBtn variant="outline" tone="primary" size="sm" icon="⊞">attach existing</WBtn>
          <WBtn tone="primary" size="sm" icon="+">new test</WBtn>
        </div>
      </div>

      {[['Airflow balancing & TAB', 'v2.1', 5, true], ['VFD speed verification', 'v1.3', 3, false], ['CHW coil control loop', 'v1.0', 4, false], ['Economizer sequence', 'v1.1', 6, false], ['Smoke / IST integration', 'v1.2', 3, false]].map(([name, rev, n, open], i) => (
        <WBox key={i} seed={`tt${i}`} style={{ padding: 0, overflow: 'hidden', borderColor: open ? 'var(--ui-ai-line)' : 'var(--ui-line)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: open ? 'var(--ui-ai-soft)' : 'var(--ui-panel-2)', borderBottom: open ? '1px solid var(--ui-ai-line)' : 'none' }}>
            <span style={{ fontFamily: 'Geist Mono', fontSize: 12, color: 'var(--ui-ink-faint)' }}>⠿</span>
            <WIcon glyph={open ? '▾' : '▸'} color="ink-soft" size={12} />
            <WT size={14} weight={600} color={open ? 'ai' : 'ink'}>{name}</WT>
            <WStamp k="rev" v={rev} />
            <WT size={11} mono color="ink-soft">{n} readings</WT>
            <div style={{ flex: 1 }} />
            <WPill tone="ink" size="sm">CxA witness</WPill>
            <WBtn variant="ghost" tone="ink-soft" size="sm">edit meta</WBtn>
            <WIcon glyph="⋯" color="ink-faint" size={14} />
          </div>
          {open ? (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr 130px 90px 150px 50px', padding: '7px 14px', background: 'var(--ui-panel-3)', borderBottom: '1px solid var(--ui-line)' }}>
                {['', 'Parameter', 'Design value', 'Tolerance', 'Method', ''].map((h, j) => <WT key={j} size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{h}</WT>)}
              </div>
              {readings.map((r, j) => (
                <div key={j} style={{ display: 'grid', gridTemplateColumns: '24px 1fr 130px 90px 150px 50px', padding: '9px 14px', borderBottom: '1px solid var(--ui-line)', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Geist Mono', fontSize: 12, color: 'var(--ui-ink-faint)', cursor: 'grab' }}>⠿</span>
                  <WT size={12.5}>{r[0]}</WT>
                  <WT size={12} mono color="ink-soft">{r[1]}</WT>
                  <WT size={11.5} mono color="ink-faint">{r[2]}</WT>
                  <WT size={11.5} color="ink-soft">{r[3]}</WT>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <WIcon glyph="⧉" color="ink-faint" size={13} />
                    <WIcon glyph="✕" color="ink-faint" size={13} />
                  </div>
                </div>
              ))}
              <div style={{ padding: '9px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--ui-panel-2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <WIcon glyph="+" color="primary" size={13} />
                  <WT size={12.5} color="primary" weight={500}>add reading</WT>
                </div>
                <WT size={11} mono color="ink-soft">pass = all readings within tolerance</WT>
              </div>
            </div>
          ) : null}
        </WBox>
      ))}
    </div>
  );
}

// ── SETTINGS section ────────────────────────────────────────────────────────
function CfgSettings() {
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* phase gates */}
      <ACard seed="gate" label="phase gates" tone="primary">
        <WT size={12} color="ink-soft" style={{ marginBottom: 12 }}>Order assets move through. Toggle a gate to block the next phase until the prior is 100% signed off.</WT>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {[['Pre-functional', 'block functional until 100% + CxA sign-off', true], ['Functional', 'block IST until 100% + witness', true], ['Integrated systems test', 'block turnover until IST pass', true], ['Turnover', 'require owner acceptance', false]].map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: i < 3 ? '1px solid var(--ui-line)' : 'none' }}>
              <WT size={11} mono color="ink-faint" style={{ width: 18 }}>{i + 1}</WT>
              <div style={{ flex: 1 }}>
                <WT size={13} weight={500}>{r[0]}</WT>
                <WT size={11.5} color="ink-soft" style={{ marginTop: 1 }}>{r[1]}</WT>
              </div>
              <ATog on={r[2]} />
            </div>
          ))}
        </div>
      </ACard>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, alignItems: 'start' }}>
        {/* witness & naming */}
        <ACard seed="wit" label="witness & identity">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
              <AKV k="tag convention" v="AHU-###" mono />
              <AKV k="default witness" v="CxA (lead)" />
              <AKV k="owner sign-off" v="at turnover" />
              <AKV k="numbering start" v="001" mono />
            </div>
            <div style={{ paddingTop: 12, borderTop: '1px solid var(--ui-line)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[['Photo required on flagged items', true], ['Allow field-added items', true], ['Lock spec fields after publish', false]].map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <WT size={12.5}>{r[0]}</WT>
                  <ATog on={r[1]} />
                </div>
              ))}
            </div>
          </div>
        </ACard>

        {/* turnover requirements */}
        <ACard seed="turnreq" label="required at turnover" tone="ai">
          <WT size={12} color="ink-soft" style={{ marginBottom: 10 }}>Documents an AHU must have before it can be marked complete.</WT>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {[['O&M manual', true], ['Warranty certificate', true], ['As-built drawings', true], ['Attic stock / spares list', true], ['Owner training record', false], ['Final test reports', true]].map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ width: 16, height: 16, borderRadius: 4, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: r[1] ? 'var(--ui-ai)' : 'var(--ui-panel-3)', border: `1px solid ${r[1] ? 'var(--ui-ai)' : 'var(--ui-line-strong)'}`, color: 'var(--ui-on-ai)', fontSize: 10 }}>{r[1] ? '✓' : ''}</span>
                <WT size={12.5} color={r[1] ? 'ink' : 'ink-soft'}>{r[0]}</WT>
              </div>
            ))}
          </div>
        </ACard>
      </div>

      <div style={{ padding: '11px 14px', borderRadius: 8, background: 'var(--ui-warn-soft)', border: '1px solid var(--ui-warn-line)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <WIcon glyph="⚠" color="warn" size={16} />
        <WT size={12.5} color="warn" style={{ flex: 1 }}>Archiving this template detaches it from 18 assets — their history is kept but they stop receiving updates.</WT>
        <WBtn variant="outline" tone="warn" size="sm">archive template</WBtn>
      </div>
    </div>
  );
}

function CfgPanel({ section }) {
  switch (section) {
    case 'checklists': return <CfgChecklists />;
    case 'devices':    return <CfgDevices />;
    case 'tests':      return <CfgTests />;
    case 'settings':   return <CfgSettings />;
    case 'details':
    default: return <CfgDetails />;
  }
}

function AssetTemplateConfig({ section = 'details' }) {
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Templates', 'Asset templates', 'AHU · Air Handler']} role="CxA">
        <WBtn variant="ghost" tone="ai" size="sm" icon="✦">copilot</WBtn>
      </WHeader>
      <TemplateHero />
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <ConfigRail active={section} />
        <CfgPanel section={section} />
        <AttachedAssetsRail />
      </div>
    </WFrame>
  );
}

Object.assign(window, { AssetTemplateConfig, ConfigRail, AttachedAssetsRail, TemplateHero, CfgDetails, CfgChecklists, CfgDevices, CfgTests, CfgSettings, CfgPanel, ATog, CFG_SECTIONS, CFG_ASSETS });
