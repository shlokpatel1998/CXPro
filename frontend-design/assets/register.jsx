/* assets/register.jsx — interactive asset register.
   Clickable rows → detail, type-filter rail, search, multi-select → bulk bar. */

function RegisterScreen({ st, onOpen, onCreate, onBulk }) {
  const [typeFilter, setTypeFilter] = React.useState('all'); // 'all' | assetType
  const [query, setQuery] = React.useState('');
  const [sel, setSel] = React.useState(() => new Set());

  const assets = st.db.assets;

  // group types by discipline for the rail, with live counts
  const groups = React.useMemo(() => {
    const byDisc = {};
    ENUMS.Discipline.forEach((d) => { byDisc[d] = {}; });
    assets.forEach((a) => {
      if (!byDisc[a.discipline]) byDisc[a.discipline] = {};
      byDisc[a.discipline][a.type] = (byDisc[a.discipline][a.type] || 0) + 1;
    });
    return ENUMS.Discipline.map((d) => ({
      group: d,
      items: Object.entries(byDisc[d] || {}).sort((x, y) => y[1] - x[1]),
    })).filter((g) => g.items.length);
  }, [assets]);

  const filtered = assets.filter((a) => {
    if (typeFilter !== 'all' && a.type !== typeFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      if (!(`${a.tag} ${a.description} ${a.type} ${a.building}`.toLowerCase().includes(q))) return false;
    }
    return true;
  });

  const allChecked = filtered.length > 0 && filtered.every((a) => sel.has(a.id));
  const toggleAll = () => setSel(allChecked ? new Set() : new Set(filtered.map((a) => a.id)));
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const owner = (a) => USERS.find((u) => u.id === a.assigneeId);
  const checklistFrac = (a) => {
    const cls = st.checklistsFor(a.id);
    const tot = cls.reduce((s, c) => s + c.itemCount, 0);
    const done = cls.reduce((s, c) => s + c.passCount, 0);
    return { tot, done };
  };

  const COLS = '30px 1.5fr 86px 150px 116px 104px 64px 116px 60px';

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Asset register']} role="CxA">
        <WConsole cells={[
          { tone: 'ok', label: 'sync', value: 'live' },
          { tone: 'ok', label: 'BIM', value: 'v.42' },
          { tone: 'ai', label: 'AI', value: 'on' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {/* type-filter rail */}
        <div style={{ width: 262, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '14px 14px 8px' }}>
            <WSectionLabel tone="primary">filter · by type</WSectionLabel>
          </div>
          <div className="ax-scroll" style={{ flex: 1, overflow: 'auto', padding: '0 8px 14px' }}>
            <Press onClick={() => setTypeFilter('all')} style={{ width: '100%' }}>
              <div style={{ padding: '7px 10px', borderRadius: 6, width: '100%', background: typeFilter === 'all' ? 'var(--ui-primary-soft)' : 'var(--ui-panel)', border: `1px solid ${typeFilter === 'all' ? 'var(--ui-primary-line)' : 'var(--ui-line)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <WT size={13} weight={500} color={typeFilter === 'all' ? 'primary' : 'ink'}>All assets</WT>
                <WT size={11} mono color="ink-soft">{assets.length}</WT>
              </div>
            </Press>
            {groups.map((g, gi) => (
              <div key={gi} style={{ marginBottom: 14 }}>
                <div style={{ padding: '0 6px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>{g.group}</WT>
                  <WT size={10} mono color="ink-faint">{g.items.reduce((a, [, n]) => a + n, 0)}</WT>
                </div>
                {g.items.map(([name, count]) => {
                  const active = typeFilter === name;
                  return (
                    <Press key={name} onClick={() => setTypeFilter(name)} style={{ width: '100%' }}>
                      <div style={{ padding: '5px 10px', marginTop: 2, borderRadius: 6, width: '100%', background: active ? 'var(--ui-primary-soft)' : 'transparent', border: active ? '1px solid var(--ui-primary-line)' : '1px solid transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 8, height: 8, borderRadius: 2, background: active ? 'var(--ui-primary)' : 'var(--ui-line-strong)' }} />
                          <WT size={12.5} weight={active ? 500 : 400} color={active ? 'primary' : 'ink'}>{name}</WT>
                        </span>
                        <WT size={11} mono color={active ? 'primary' : 'ink-soft'}>{count}</WT>
                      </div>
                    </Press>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* main */}
        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <WStamp k="scope" v={typeFilter === 'all' ? 'ALL' : typeFilter} />
                <WStamp k="proj" v="DC-12" />
              </div>
              <WH size={26}>{typeFilter === 'all' ? 'All assets' : typeFilter}</WH>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                <WT size={12} color="ink-soft">{filtered.length} of {assets.length} units</WT>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <WLiveDot tone="ok" size={6} />
                  <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>live</WT>
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Press onClick={() => st.reset()} title="Reset demo data"><WBtn variant="ghost" tone="ink-soft" size="sm" icon="↺">reset demo</WBtn></Press>
              <Press onClick={onCreate}><WBtn tone="primary" icon="+">add asset</WBtn></Press>
            </div>
          </div>

          {/* command bar */}
          <div className="wk-well" style={{ padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <WIcon glyph="✦" color="ai" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='filter or ask · e.g. "AHUs in Hall B not yet pre-functional"'
              style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontFamily: 'Geist, sans-serif', fontSize: 13, color: 'var(--ui-ink)' }} />
            {query ? <Press onClick={() => setQuery('')}><WT size={11} mono color="ink-faint">clear ✕</WT></Press> : <WT size={10} color="ink-faint" mono style={{ textTransform: 'uppercase', letterSpacing: 1 }}>⌘K</WT>}
          </div>

          {/* table */}
          <WBox seed="tbl" style={{ flex: 1, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'grid', gridTemplateColumns: COLS, padding: '8px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', alignItems: 'center' }}>
              <Press onClick={toggleAll} title="Select all"><Checkbox on={allChecked} mixed={!allChecked && filtered.some((a) => sel.has(a.id))} /></Press>
              {['Tag · description', 'Devices', 'Location', 'Status', 'Phase', 'Issues', 'Checklist', 'Owner'].map((h, i) => (
                <WT key={i} size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>{h}</WT>
              ))}
            </div>
            <div className="ax-scroll" style={{ flex: 1, overflow: 'auto' }}>
              {filtered.map((a) => {
                const o = owner(a);
                const { tot, done } = checklistFrac(a);
                const issues = st.openIssueCount(a.id);
                const checked = sel.has(a.id);
                return (
                  <Press key={a.id} onClick={() => onOpen(a.id)} style={{ width: '100%' }}>
                    <div className="ax-row" style={{ display: 'grid', gridTemplateColumns: COLS, padding: '9px 14px', borderBottom: '1px solid var(--ui-line)', alignItems: 'center', width: '100%', background: checked ? 'var(--ui-primary-soft)' : 'transparent' }}>
                      <Press onClick={() => toggle(a.id)} stop title="Select"><Checkbox on={checked} /></Press>
                      <div style={{ minWidth: 0 }}>
                        <WT size={13} weight={500}>{a.tag}</WT>
                        <WT size={11} color="ink-soft" style={{ marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.description || '—'}</WT>
                      </div>
                      <WT size={12} mono color="ink-soft">{st.devicesFor(a.id).length} sub</WT>
                      <WT size={11.5} color="ink-soft">{[a.building, a.level].filter(Boolean).join(' / ') || '—'}</WT>
                      <StatusPill status={a.status} size={10.5} />
                      <WT size={11.5} color="ink-soft">{a.phase}</WT>
                      <WT size={12} mono color={issues > 0 ? 'warn' : 'ink-faint'} weight={issues > 0 ? 600 : 400}>{issues || '—'}</WT>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <WBar value={tot ? (done / tot) * 100 : 0} color="primary" height={4} style={{ width: 48 }} />
                        <WT size={11} mono color="ink-soft">{tot ? `${done}/${tot}` : '—'}</WT>
                      </div>
                      {o ? <WAvatar initials={o.initials} size={22} seed={o.id} /> : <WT size={11} color="ink-faint">—</WT>}
                    </div>
                  </Press>
                );
              })}
              {filtered.length === 0 ? (
                <div style={{ padding: '48px 20px', textAlign: 'center' }}>
                  <WT size={13} color="ink-soft">No assets match this filter.</WT>
                  <div style={{ display: 'inline-flex', marginTop: 12 }}>
                    <Press onClick={onCreate}><WBtn tone="primary" size="sm" icon="+">add the first one</WBtn></Press>
                  </div>
                </div>
              ) : null}
            </div>
          </WBox>
        </div>
      </div>

      {/* bulk action bar */}
      {sel.size > 0 ? (
        <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', zIndex: 50, display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px 9px 16px', borderRadius: 12, background: 'var(--ui-ink)', boxShadow: '0 16px 50px rgba(12,17,26,.34)' }} className="ax-toast">
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 22, height: 22, padding: '0 7px', borderRadius: 999, background: 'var(--ui-primary)', color: '#fff', fontFamily: 'Geist Mono', fontSize: 12, fontWeight: 600 }}>{sel.size}</span>
          <WT size={12.5} style={{ color: 'var(--ui-on-ink)' }}>selected</WT>
          <span style={{ width: 1, height: 18, background: 'rgba(255,255,255,.18)' }} />
          <Press onClick={() => onBulk([...sel], 'owner')}><BulkBtn icon="◉">assign owner</BulkBtn></Press>
          <Press onClick={() => onBulk([...sel], 'phase')}><BulkBtn icon="→">move phase</BulkBtn></Press>
          <Press onClick={() => onBulk([...sel], 'checklists')}><BulkBtn icon="✦" ai>generate checklists</BulkBtn></Press>
          <span style={{ width: 1, height: 18, background: 'rgba(255,255,255,.18)' }} />
          <Press onClick={() => setSel(new Set())}><WT size={12} style={{ color: 'rgba(255,255,255,.6)' }}>clear</WT></Press>
        </div>
      ) : null}
    </WFrame>
  );
}

function Checkbox({ on, mixed = false }) {
  return (
    <span style={{ width: 17, height: 17, borderRadius: 4, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: on || mixed ? 'var(--ui-primary)' : 'var(--ui-panel)', border: `1.5px solid ${on || mixed ? 'var(--ui-primary)' : 'var(--ui-line-strong)'}`, color: '#fff', fontSize: 11 }}>
      {on ? '✓' : mixed ? '–' : ''}
    </span>
  );
}
function BulkBtn({ children, icon, ai = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 7, background: ai ? 'var(--ui-ai-soft)' : 'rgba(255,255,255,.08)', color: ai ? 'var(--ui-ai)' : 'var(--ui-on-ink)', fontFamily: 'Geist, sans-serif', fontSize: 12.5, fontWeight: 500, border: ai ? '1px solid var(--ui-ai-line)' : '1px solid rgba(255,255,255,.1)' }}>
      <span style={{ opacity: 0.9 }}>{icon}</span>{children}
    </span>
  );
}

Object.assign(window, { RegisterScreen });
