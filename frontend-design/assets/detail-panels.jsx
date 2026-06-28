/* assets/detail-panels.jsx — the per-tab panels for the detail page.
   Devices · Checklists · Tests · Issues · Turnover. All read from props and
   fire() actions back up to the App for modals. */

function PanelHead({ label, title, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12, gap: 12 }}>
      <div>
        <WSectionLabel tone="primary">{label}</WSectionLabel>
        <WH size={18} weight={600} style={{ marginTop: 7 }}>{title}</WH>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>{children}</div>
    </div>
  );
}
function BigEmpty({ icon, title, body, primary, onPrimary, secondary, onSecondary }) {
  return (
    <WBox style={{ padding: '46px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 52, height: 52, borderRadius: 13, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 23, color: 'var(--ui-ink-faint)' }}>{icon}</span>
      <div><WH size={15} weight={600}>{title}</WH><WT size={12.5} color="ink-soft" style={{ marginTop: 4, maxWidth: 380 }}>{body}</WT></div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {primary ? <Press onClick={onPrimary}><WBtn tone="primary" size="sm" icon="+">{primary}</WBtn></Press> : null}
        {secondary ? <Press onClick={onSecondary}><WBtn variant="outline" tone="ai" size="sm">{secondary}</WBtn></Press> : null}
      </div>
    </WBox>
  );
}

// ── Devices ─────────────────────────────────────────────────────────────────
function DevicesPanel({ a, devices, fire }) {
  const COLS = '74px 1.5fr 96px 130px 120px 96px 64px';
  return (
    <div className="ax-scroll" style={detailScroll}>
      <PanelHead label={`${devices.length} devices · sub-assets`} title={`Devices mounted on ${a.tag}`}>
        <Press onClick={() => fire('attachTemplate', {})}><WBtn variant="ghost" tone="ai" size="sm" icon="✦">from template</WBtn></Press>
        <Press onClick={() => fire('addDevice', {})}><WBtn tone="primary" size="sm" icon="+">add device</WBtn></Press>
      </PanelHead>
      {devices.length === 0 ? (
        <BigEmpty icon="◆" title="No sub-assets yet" body="Add devices one at a time, or attach an asset template to generate the standard device list for this type." primary="Add device" onPrimary={() => fire('addDevice', {})} secondary="✦ Attach template" onSecondary={() => fire('attachTemplate', {})} />
      ) : (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: COLS, padding: '8px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
            {['Tag', 'Description', 'Type', 'Mfr · Model', 'Status', 'Phase', ''].map((h, i) => <WT key={i} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{h}</WT>)}
          </div>
          {devices.map((d) => (
            <Press key={d.id} onClick={() => fire('editDevice', d)} style={{ width: '100%' }}>
              <div className="ax-row" style={{ display: 'grid', gridTemplateColumns: COLS, padding: '9px 14px', borderBottom: '1px solid var(--ui-line)', alignItems: 'center', width: '100%' }}>
                <WT size={12} mono weight={500}>{d.tag}</WT>
                <WT size={12.5}>{d.description || '—'}</WT>
                <WT size={11.5} color="ink-soft">{d.deviceType}</WT>
                <WT size={11} mono color="ink-soft">{[d.manufacturer, d.model].filter(Boolean).join(' · ') || '—'}</WT>
                <StatusPill status={d.status} size={10} />
                <WT size={11} color="ink-soft">{d.phase || '—'}</WT>
                <WT size={12} color="ink-faint" style={{ textAlign: 'right' }}>✎</WT>
              </div>
            </Press>
          ))}
        </WBox>
      )}
    </div>
  );
}

// ── Checklists ──────────────────────────────────────────────────────────────
function ChecklistsPanel({ a, checklists, fire }) {
  return (
    <div className="ax-scroll" style={detailScroll}>
      <PanelHead label={`${checklists.length} checklists linked`} title={`Commissioning checklists for ${a.tag}`}>
        <Press onClick={() => fire('attachTemplate', {})}><WBtn variant="outline" tone="primary" size="sm" icon="⎘">attach template</WBtn></Press>
        <Press onClick={() => fire('assignChecklist', {})}><WBtn tone="primary" size="sm" icon="+">assign checklist</WBtn></Press>
      </PanelHead>
      {checklists.length === 0 ? (
        <BigEmpty icon="☑" title="No checklists assigned" body="Attach an asset template to instantiate its standard checklist set, or assign a single checklist manually." primary="Assign checklist" onPrimary={() => fire('assignChecklist', {})} secondary="✦ Attach template" onSecondary={() => fire('attachTemplate', {})} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {checklists.map((c) => {
            const pct = c.itemCount ? Math.round((c.passCount / c.itemCount) * 100) : 0;
            const tone = c.status === 'in progress' ? 'primary' : c.status === 'passed' ? 'ok' : 'ink-soft';
            const assignee = USERS.find((u) => u.id === c.assigneeId);
            return (
              <WBox key={c.id} style={{ padding: 13, borderColor: c.status === 'in progress' ? 'var(--ui-primary-line)' : 'var(--ui-line)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <WStamp k="" v={c.code || 'ad-hoc'} />
                  <WT size={16} mono weight={600} color={tone === 'ink-soft' ? 'ink-faint' : tone}>{pct}%</WT>
                </div>
                <WT size={13.5} weight={500} style={{ marginTop: 10 }}>{c.name}</WT>
                <WBar value={pct} color={tone === 'ink-soft' ? 'primary' : tone} style={{ marginTop: 8 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 9 }}>
                  <StatusPill status={c.status} size={10} />
                  <WT size={11} mono color="ink-soft">{c.passCount} / {c.itemCount}</WT>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, paddingTop: 11, borderTop: '1px solid var(--ui-line)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {assignee ? <><WAvatar initials={assignee.initials} size={18} seed={assignee.id} /><WT size={11} color="ink-soft">{assignee.name}</WT></> : <WT size={11} color="ink-faint">unassigned</WT>}
                    {c.witnessRequired ? <WPill tone="ai" size="sm">witness</WPill> : null}
                  </span>
                  <Press onClick={() => fire('openChecklist', c)}><WBtn variant="ghost" tone="primary" size="sm">open →</WBtn></Press>
                </div>
              </WBox>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Tests ───────────────────────────────────────────────────────────────────
function TestsPanel({ a, tests, fire }) {
  const tone = { passed: 'ok', failed: 'warn', 'in progress': 'primary', queued: 'ink-soft' };
  return (
    <div className="ax-scroll" style={detailScroll}>
      <PanelHead label={`${tests.length} test scripts`} title="Functional & performance testing">
        <Press onClick={() => fire('attachTemplate', {})}><WBtn variant="ghost" tone="ai" size="sm" icon="✦">from template</WBtn></Press>
        <Press onClick={() => fire('openChecklist', { name: 'Functional test run', code: 'FT', itemCount: 0, passCount: 0, status: 'in progress', witnessRequired: true, isTest: true })}><WBtn tone="primary" size="sm" icon="▶">run test</WBtn></Press>
      </PanelHead>
      {tests.length === 0 ? (
        <BigEmpty icon="◎" title="No test scripts" body="Test scripts come from the asset template, or generate them from the equipment specs with CxAI." primary="Attach template" onPrimary={() => fire('attachTemplate', {})} secondary="✦ Generate from spec" onSecondary={() => fire('attachTemplate', { ai: true })} />
      ) : (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          {tests.map((t, i) => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderBottom: i < tests.length - 1 ? '1px solid var(--ui-line)' : 'none' }}>
              <WT size={11.5} mono color="ink-soft" style={{ width: 48, flexShrink: 0 }}>{t.code}</WT>
              <WT size={13} style={{ flex: 1 }}>{t.name}</WT>
              <WT size={11} mono color="ink-faint">{t.scheduledDate || '—'}</WT>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: `var(--ui-${tone[t.status]})`, fontFamily: 'Geist Mono', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${tone[t.status]})` }} />{t.status}
              </span>
              {t.status === 'queued' || t.status === 'in progress' ? <Press onClick={() => fire('openChecklist', { name: t.name, code: t.code, itemCount: 0, passCount: 0, status: 'in progress', witnessRequired: true, isTest: true })}><WBtn variant="outline" tone="primary" size="sm" icon="▶">run</WBtn></Press> : null}
            </div>
          ))}
        </WBox>
      )}
    </div>
  );
}

// ── Issues ──────────────────────────────────────────────────────────────────
function IssuesPanel({ a, issues, fire }) {
  const sevTone = { critical: 'warn', major: 'ai', minor: 'ink-soft' };
  return (
    <div className="ax-scroll" style={detailScroll}>
      <PanelHead label={`${issues.length} issues · punch list`} title={`Issues logged against ${a.tag}`}>
        <Press onClick={() => fire('logIssue', {})}><WBtn tone="primary" size="sm" icon="+">log issue</WBtn></Press>
      </PanelHead>
      {issues.length === 0 ? (
        <BigEmpty icon="▲" title="No issues — clean asset" body="Log a punch item or deficiency against this asset or one of its devices. AI can draft an RFI from it." primary="Log issue" onPrimary={() => fire('logIssue', {})} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {issues.map((i) => {
            const sub = i.subAssetId;
            const assignee = USERS.find((u) => u.id === i.assigneeId);
            return (
              <WBox key={i.id} style={{ padding: 13, borderColor: i.severity === 'critical' && i.status === 'open' ? 'var(--ui-warn-line)' : 'var(--ui-line)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 999, border: `1px solid var(--ui-${sevTone[i.severity]}-line)`, background: `var(--ui-${sevTone[i.severity]}-soft)`, color: `var(--ui-${sevTone[i.severity]})`, fontFamily: 'Geist Mono', fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, flexShrink: 0 }}>
                    {i.severity === 'critical' ? <WLiveDot tone="warn" size={5} /> : <span style={{ width: 5, height: 5, borderRadius: 3, background: `var(--ui-${sevTone[i.severity]})` }} />}{i.severity}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <WT size={13.5} weight={500}>{i.title}</WT>
                    {i.description ? <WT size={12} color="ink-soft" style={{ marginTop: 3 }}>{i.description}</WT> : null}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      <StatusPill status={i.status} size={10} />
                      {sub ? <WPill tone="ink" size="sm">↳ device {sub}</WPill> : null}
                      {i.photoIds && i.photoIds.length ? <WPill tone="primary" size="sm">▦ {i.photoIds.length} photo</WPill> : null}
                      {assignee ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><WAvatar initials={assignee.initials} size={17} seed={assignee.id} /><WT size={11} color="ink-soft">{assignee.name}</WT></span> : null}
                      <WT size={10.5} mono color="ink-faint">logged {i.loggedAt}</WT>
                    </div>
                  </div>
                  <Press onClick={() => fire('logIssue', { draftRfiFrom: i })}><WBtn variant="ghost" tone="ai" size="sm" icon="✦">RFI</WBtn></Press>
                </div>
              </WBox>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Turnover ────────────────────────────────────────────────────────────────
function TurnoverPanel({ a, st, turnover, toPct, fire }) {
  return (
    <div className="ax-scroll" style={detailScroll}>
      <PanelHead label="turnover / O&M readiness" title={`Owner turnover package · ${a.tag}`}>
        <Press onClick={() => fire('turnover')}><WBtn tone="primary" hero size="sm" icon="⤓">assemble package</WBtn></Press>
      </PanelHead>
      <WBox style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <WT size={13} weight={500}>Readiness</WT>
          <WT size={13} mono weight={600} color="ai">{toPct}%</WT>
        </div>
        <WBar value={toPct} color="ai" height={8} />
      </WBox>
      {turnover.length === 0 ? (
        <BigEmpty icon="⤓" title="Turnover checklist not started" body="Assemble the owner turnover package — O&M manuals, warranty, as-builts, spares, training and final reports." primary="Assemble package" onPrimary={() => fire('turnover')} />
      ) : (
        <WBox style={{ padding: 0, overflow: 'hidden' }}>
          {turnover.map((t, i) => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderBottom: i < turnover.length - 1 ? '1px solid var(--ui-line)' : 'none' }}>
              <span style={{ width: 18, height: 18, borderRadius: 5, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: t.status === 'verified' ? 'var(--ui-ok)' : t.status === 'received' ? 'var(--ui-primary-soft)' : 'var(--ui-panel-3)', border: `1px solid ${t.status === 'verified' ? 'var(--ui-ok)' : t.status === 'received' ? 'var(--ui-primary)' : 'var(--ui-line-strong)'}`, color: t.status === 'verified' ? 'var(--ui-on-ok)' : 'var(--ui-primary)', fontSize: 10 }}>{t.status === 'verified' ? '✓' : t.status === 'received' ? '·' : ''}</span>
              <WT size={13} style={{ flex: 1 }}>{t.category}</WT>
              <Seg value={t.status} onChange={(v) => st.setTurnover(a.id, t.id, v)} options={[['missing', 'Missing'], ['received', 'Received'], ['verified', 'Verified']]} />
            </div>
          ))}
        </WBox>
      )}
    </div>
  );
}

Object.assign(window, { DevicesPanel, ChecklistsPanel, TestsPanel, IssuesPanel, TurnoverPanel, PanelHead, BigEmpty });
