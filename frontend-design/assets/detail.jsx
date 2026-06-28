/* assets/detail.jsx — interactive asset detail.
   Working tabs (Overview · Devices · Checklists · Tests · Issues · Turnover);
   every action button calls fire(action, payload) which the App turns into a
   modal/drawer. Reads live from the store so create/edit/log reflect instantly. */

function KV({ k, v, mono = false, color = 'ink' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{k}</WT>
      <WT size={13} mono={mono} color={color} weight={500}>{v || '—'}</WT>
    </div>
  );
}
function Card({ label, tone = 'primary', right, children, pad = 14 }) {
  return (
    <WBox style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
        <WSectionLabel tone={tone}>{label}</WSectionLabel>
        {right || null}
      </div>
      <div style={{ padding: pad }}>{children}</div>
    </WBox>
  );
}
const detailScroll = { flex: 1, minHeight: 0, overflow: 'auto', padding: 18, background: 'var(--ui-bg)' };

function DetailScreen({ st, asset, onBack, fire }) {
  const [tab, setTab] = React.useState('overview');
  const a = asset;
  const devices = st.devicesFor(a.id);
  const checklists = st.checklistsFor(a.id);
  const tests = st.testsFor(a.id);
  const issues = st.issuesFor(a.id);
  const turnover = st.turnoverFor(a.id);
  const openIssues = issues.filter((i) => i.status === 'open' || i.status === 'in review');

  const clTot = checklists.reduce((s, c) => s + c.itemCount, 0);
  const clDone = checklists.reduce((s, c) => s + c.passCount, 0);
  const cxPct = clTot ? Math.round((clDone / clTot) * 100) : 0;
  const toVerified = turnover.filter((t) => t.status === 'verified').length;
  const toPct = turnover.length ? Math.round((toVerified / turnover.length) * 100) : 0;

  const owner = USERS.find((u) => u.id === a.assigneeId);
  const vendor = ORGS.find((o) => o.id === a.vendorOrgId);
  const ownerOrg = ORGS.find((o) => o.id === a.ownerOrgId);

  const TABS = [
    ['overview', 'Overview', null],
    ['devices', 'Devices', devices.length],
    ['checklists', 'Checklists', checklists.length],
    ['tests', 'Tests', tests.length],
    ['issues', 'Issues', openIssues.length],
    ['turnover', 'Turnover', `${toPct}%`],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Assets', a.type, a.tag]} role="CxA">
        <Press onClick={onBack}><WBtn variant="outline" tone="primary" size="sm" icon="←">register</WBtn></Press>
        <Press onClick={() => fire('copilot')}><WBtn variant="ghost" tone="ai" size="sm" icon="✦">copilot</WBtn></Press>
      </WHeader>

      {/* hero */}
      <div style={{ padding: '16px 22px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel)', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
              <WStamp k="tag" v={a.tag} />
              <WStamp k="type" v={a.type} />
              <WStamp k="disc" v={a.discipline.slice(0, 4).toUpperCase()} />
              <WStamp k="loc" v={[a.building, a.level].filter(Boolean).join(' / ') || '—'} />
              <WStamp k="rev" v={String(a.revision || 1).padStart(2, '0')} />
              <WStamp k="id" v={a.id} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <WH size={28}>{a.tag}</WH>
              <WT size={14} color="ink-soft">{a.description || a.type}</WT>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusPill status={a.status} />
              <WPill tone="ink" seed="ph">phase · {a.phase}</WPill>
              {ownerOrg ? <WPill tone="ink" seed="o">owner · {ownerOrg.name}</WPill> : null}
              {vendor ? <WPill tone="ink" seed="v">vendor · {vendor.name}</WPill> : null}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <Press onClick={() => fire('logIssue', {})}><WBtn variant="outline" tone="primary" icon="▲">log issue</WBtn></Press>
              <Press onClick={() => fire('edit')}><WBtn variant="outline" tone="primary" icon="✎">edit</WBtn></Press>
              <Press onClick={() => fire('turnover')}><WBtn tone="primary" hero icon="⤓">turnover pkg</WBtn></Press>
              <MoreMenu fire={fire} />
            </div>
            <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>updated {a.updatedAt || 'recently'}{owner ? ` · ${owner.name}` : ''}</WT>
          </div>
        </div>

        {/* KPI strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginTop: 16 }}>
          {[
            ['Cx progress', `${cxPct}%`, 'primary', `${clDone} / ${clTot} items`],
            ['open issues', String(openIssues.length), openIssues.length ? 'warn' : 'ink-soft', issues.filter((i) => i.severity === 'critical' && i.status === 'open').length + ' critical'],
            ['sub-assets', String(devices.length), 'ink-soft', devices.filter((d) => d.status === 'commissioned').length + ' commissioned'],
            ['checklists', String(checklists.length), 'ink-soft', checklists.filter((c) => c.status === 'in progress').length + ' active'],
            ['turnover', `${toPct}%`, 'ai', `${toVerified} / ${turnover.length} verified`],
          ].map(([k, v, c, sub], i) => (
            <WBox key={i} style={{ padding: 12 }}>
              <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{k}</WT>
              <WH size={22} weight={600} style={{ marginTop: 4, color: c === 'ink-soft' ? 'var(--ui-ink)' : `var(--ui-${c})` }}>{v}</WH>
              <WT size={11} color="ink-soft" style={{ marginTop: 2 }}>{sub}</WT>
            </WBox>
          ))}
        </div>
      </div>

      {/* tab strip */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--ui-line)', padding: '0 22px', background: 'var(--ui-panel)', flexShrink: 0 }}>
        {TABS.map(([id, label, count]) => {
          const on = id === tab;
          return (
            <Press key={id} onClick={() => setTab(id)}>
              <div className="ax-tab" style={{ padding: '12px 14px', borderBottom: on ? '2px solid var(--ui-primary)' : '2px solid transparent', marginBottom: -1, display: 'flex', alignItems: 'center', gap: 6 }}>
                <WT size={13} color={on ? 'primary' : 'ink-soft'} weight={on ? 500 : 400}>{label}</WT>
                {count !== null && count !== undefined ? <WT size={10.5} mono color={on ? 'primary' : 'ink-faint'} style={{ padding: '1px 6px', borderRadius: 999, background: on ? 'var(--ui-primary-soft)' : 'var(--ui-panel-3)' }}>{count}</WT> : null}
              </div>
            </Press>
          );
        })}
      </div>

      {/* panels */}
      {tab === 'overview' ? <OverviewPanel a={a} st={st} fire={fire} cxPct={cxPct} openIssues={openIssues} toPct={toPct} turnover={turnover} ownerOrg={ownerOrg} vendor={vendor} owner={owner} /> : null}
      {tab === 'devices' ? <DevicesPanel a={a} devices={devices} fire={fire} /> : null}
      {tab === 'checklists' ? <ChecklistsPanel a={a} checklists={checklists} fire={fire} /> : null}
      {tab === 'tests' ? <TestsPanel a={a} tests={tests} fire={fire} /> : null}
      {tab === 'issues' ? <IssuesPanel a={a} issues={issues} fire={fire} /> : null}
      {tab === 'turnover' ? <TurnoverPanel a={a} st={st} turnover={turnover} toPct={toPct} fire={fire} /> : null}
    </WFrame>
  );
}

function MoreMenu({ fire }) {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    if (!open) return;
    const off = () => setOpen(false);
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);
  return (
    <div style={{ position: 'relative' }} onPointerDown={(e) => e.stopPropagation()}>
      <Press onClick={() => setOpen((o) => !o)}><WBtn variant="outline" tone="ink-soft">⋯</WBtn></Press>
      {open ? (
        <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 6, minWidth: 180, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)', borderRadius: 9, boxShadow: '0 12px 40px rgba(12,17,26,.2)', padding: 5, zIndex: 30 }}>
          {[['duplicate asset', 'duplicate', 'ink'], ['attach template', 'attachTemplate', 'ink'], ['assign checklist', 'assignChecklist', 'ink']].map(([label, act]) => (
            <Press key={act} onClick={() => { setOpen(false); fire(act, {}); }} style={{ width: '100%' }}>
              <div style={{ padding: '7px 10px', borderRadius: 6, width: '100%' }} className="ax-row"><WT size={12.5}>{label}</WT></div>
            </Press>
          ))}
          <div style={{ height: 1, background: 'var(--ui-line)', margin: '5px 2px' }} />
          <Press onClick={() => { setOpen(false); fire('delete', {}); }} style={{ width: '100%' }}>
            <div style={{ padding: '7px 10px', borderRadius: 6, width: '100%' }} className="ax-row"><WT size={12.5} color="warn">archive / delete…</WT></div>
          </Press>
        </div>
      ) : null}
    </div>
  );
}

// ── Overview ────────────────────────────────────────────────────────────────
function OverviewPanel({ a, fire, cxPct, openIssues, toPct, turnover, ownerOrg, vendor, owner }) {
  const np = a.nameplate || {};
  const npFields = [['manufacturer', np.manufacturer], ['model', np.model], ['serial no.', np.serial], ['supply airflow', np.supplyAirflow], ['external SP', np.externalSP], ['motor', np.motor], ['electrical', np.electrical], ['cooling coil', np.coolingCoil], ['filtration', np.filtration], ['op. weight', np.weight]];
  const hasNp = npFields.some(([, v]) => v);
  const parties = [ownerOrg && ['Owner', ownerOrg], vendor && ['Vendor', vendor]].filter(Boolean);
  return (
    <div className="ax-scroll" style={detailScroll}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 14, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Card label="nameplate & spec data" right={<Press onClick={() => fire('edit')}><WBtn variant="ghost" tone="primary" size="sm" icon="✎">edit</WBtn></Press>}>
            {hasNp ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 18px' }}>
                {npFields.filter(([, v]) => v).map(([k, v], i) => <KV key={i} k={k} v={v} mono />)}
              </div>
            ) : (
              <EmptyRow icon="▤" text="No nameplate captured yet." cta="Add spec data" onClick={() => fire('edit')} ai="✦ pull from cut sheet" onAi={() => fire('edit', { ai: true })} />
            )}
          </Card>

          <Card label="commissioning lifecycle" tone="primary" right={<WT size={11} mono color="ink-soft">phase · {a.phase}</WT>}>
            <PhaseStrip phase={a.phase} />
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <WBox style={{ padding: 14, borderColor: 'var(--ui-ai-line)', boxShadow: 'var(--ui-shadow-accent)' }}>
            <WSectionLabel tone="ai" dot>copilot · this asset</WSectionLabel>
            <WT size={13} style={{ marginTop: 10, lineHeight: 1.45 }}>
              {a.tag} is {cxPct}% commissioned in <b>{a.phase}</b>. {openIssues.length ? <>There {openIssues.length === 1 ? 'is' : 'are'} <b style={{ color: 'var(--ui-warn)' }}>{openIssues.length} open issue{openIssues.length === 1 ? '' : 's'}</b>{openIssues.some((i) => i.severity === 'critical') ? ', one critical' : ''}.</> : 'No open issues.'} Turnover readiness is {toPct}%.
            </WT>
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
              <Press onClick={() => fire('logIssue', {})}><WBtn variant="outline" tone="ai" size="sm" icon="✎">draft RFI</WBtn></Press>
              <Press onClick={() => fire('turnover')}><WBtn variant="ghost" tone="ai" size="sm">turnover gaps</WBtn></Press>
            </div>
          </WBox>

          <Card label="responsible parties">
            {parties.length ? parties.map(([role, org], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < parties.length - 1 ? '1px solid var(--ui-line)' : 'none' }}>
                <WAvatar initials={org.initials} size={28} seed={org.id} />
                <div style={{ flex: 1 }}><WT size={12.5} weight={500}>{org.name}</WT><WT size={11} color="ink-soft">{org.contact}</WT></div>
                <WPill tone="ink" size="sm">{role}</WPill>
              </div>
            )) : <EmptyRow icon="◉" text="No parties assigned." cta="Assign owner" onClick={() => fire('edit')} />}
          </Card>

          <Card label={`open issues · ${openIssues.length}`} tone={openIssues.length ? 'warn' : 'ink-soft'} right={<Press onClick={() => fire('logIssue', {})}><WBtn variant="ghost" tone="warn" size="sm" icon="+">log</WBtn></Press>}>
            {openIssues.length ? openIssues.slice(0, 4).map((i, k) => (
              <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '6px 0' }}>
                <WLiveDot tone={i.severity === 'critical' ? 'warn' : 'ink-faint'} size={6} style={{ marginTop: 5 }} />
                <div style={{ flex: 1 }}><WT size={12.5} weight={500}>{i.title}</WT><WT size={10.5} mono color="ink-faint" style={{ marginTop: 2 }}>{i.severity} · {i.loggedAt}</WT></div>
              </div>
            )) : <WT size={12} color="ink-soft">Clear — nothing open.</WT>}
          </Card>
        </div>
      </div>
    </div>
  );
}

function PhaseStrip({ phase }) {
  const order = ENUMS.Phase;
  const cur = order.indexOf(phase);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
      {order.map((p, i) => {
        const done = i < cur, isCur = i === cur;
        const tone = done ? 'ok' : isCur ? 'primary' : 'ink-soft';
        return (
          <React.Fragment key={p}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 58, flexShrink: 0 }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? 'var(--ui-ok)' : isCur ? 'var(--ui-primary-soft)' : 'var(--ui-panel)', border: `1.5px solid ${done ? 'var(--ui-ok)' : isCur ? 'var(--ui-primary)' : 'var(--ui-line-strong)'}`, color: done ? 'var(--ui-on-ok)' : isCur ? 'var(--ui-primary)' : 'var(--ui-ink-faint)', fontSize: 11, fontFamily: 'Geist Mono', fontWeight: 600 }}>{done ? '✓' : isCur ? <WLiveDot tone="primary" size={6} /> : i + 1}</span>
              <WT size={9.5} weight={isCur ? 600 : 500} color={isCur ? 'primary' : done ? 'ink' : 'ink-faint'} style={{ textAlign: 'center', lineHeight: 1.15, textTransform: 'capitalize' }}>{p}</WT>
            </div>
            {i < order.length - 1 ? <div style={{ flex: 1, height: 2, marginTop: 11, background: i < cur ? 'var(--ui-ok)' : 'var(--ui-line)', borderRadius: 2, minWidth: 8 }} /> : null}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function EmptyRow({ icon, text, cta, onClick, ai, onAi }) {
  return (
    <div style={{ padding: '18px 8px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 38, height: 38, borderRadius: 9, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, color: 'var(--ui-ink-faint)' }}>{icon}</span>
      <WT size={12.5} color="ink-soft">{text}</WT>
      <div style={{ display: 'flex', gap: 8 }}>
        {cta ? <Press onClick={onClick}><WBtn tone="primary" size="sm" icon="+">{cta}</WBtn></Press> : null}
        {ai ? <Press onClick={onAi}><WBtn variant="outline" tone="ai" size="sm">{ai}</WBtn></Press> : null}
      </div>
    </div>
  );
}

Object.assign(window, { DetailScreen, KV, Card, detailScroll, PhaseStrip, EmptyRow });
