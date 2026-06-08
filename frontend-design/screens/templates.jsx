/* screens/templates.jsx — Templates area (was Asset Register).
   Library = discipline separation + kind segment (asset/checklist/test) + template list
   showing which live assets each template is attached to. Plus a search-results state. */

const TPL_KINDS = [['asset', 'Asset templates', 32], ['checklist', 'Checklist templates', 92], ['test', 'Test templates', 41]];
const TPL_DISC = [['Mechanical', 9], ['Electrical', 8], ['Controls', 6], ['Life Safety', 5], ['Security', 4]];
const discTone = { Mechanical: 'primary', Electrical: 'ai', Controls: 'ok', 'Life Safety': 'warn', Security: 'ink' };

// kind segmented control
function KindSeg({ active = 'asset' }) {
  return (
    <div style={{ display: 'inline-flex', gap: 2, padding: 3, borderRadius: 8, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }}>
      {TPL_KINDS.map(([id, label, n]) => {
        const on = id === active;
        return (
          <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px', borderRadius: 6, background: on ? 'var(--ui-panel)' : 'transparent', border: on ? '1px solid var(--ui-line)' : '1px solid transparent', boxShadow: on ? 'var(--ui-shadow)' : 'none' }}>
            <WT size={12.5} weight={on ? 600 : 400} color={on ? 'ink' : 'ink-soft'}>{label}</WT>
            <WT size={10.5} mono color={on ? 'primary' : 'ink-faint'} style={{ padding: '1px 6px', borderRadius: 999, background: on ? 'var(--ui-primary-soft)' : 'var(--ui-panel-3)' }}>{n}</WT>
          </div>
        );
      })}
    </div>
  );
}

// discipline separation sidebar
function DiscSidebar({ active = 'Mechanical', kindLabel = 'asset templates' }) {
  return (
    <div style={{ width: 240, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <div style={{ padding: '14px 12px 8px' }}>
        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>separate · by discipline</WT>
      </div>
      <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 6, marginBottom: 6 }}>
          <WT size={13} color="ink-soft">All disciplines</WT>
          <WT size={11} mono color="ink-faint">32</WT>
        </div>
        {TPL_DISC.map(([name, n]) => {
          const on = name === active;
          const tone = discTone[name];
          return (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 6, background: on ? 'var(--ui-primary-soft)' : 'transparent', border: on ? '1px solid var(--ui-primary-line)' : '1px solid transparent' }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: `var(--ui-${tone === 'ink' ? 'ink-faint' : tone})`, flexShrink: 0 }} />
              <WT size={13} weight={on ? 500 : 400} color={on ? 'primary' : 'ink'} style={{ flex: 1 }}>{name}</WT>
              <WT size={11} mono color={on ? 'primary' : 'ink-faint'}>{n}</WT>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: 'var(--ui-line)', margin: '12px 12px' }} />
      <div style={{ padding: '0 12px 16px' }}>
        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8 }}>standard</WT>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[['ASHRAE Gdl 0', 12], ['NETA ATS', 8], ['Owner OPR / BOD', 24]].map(([s, n], i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 2px' }}>
              <WT size={12} color="ink-soft">{s}</WT>
              <WT size={10.5} mono color="ink-faint">{n}</WT>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// reusable top chrome for the templates area
function TemplatesTop({ searchValue, searchPlaceholder = '⌕  search any template — see which assets it\u2019s attached to', kind = 'asset' }) {
  return (
    <div style={{ padding: '16px 24px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel)', flexShrink: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <WSectionLabel tone="primary">DC-12 · template library</WSectionLabel>
          <WH size={26} style={{ marginTop: 8 }}>Templates</WH>
          <WT size={13} color="ink-soft" style={{ marginTop: 2 }}>Reusable configs for assets, checklists & tests · versioned · attached to live assets</WT>
        </div>
        <KindSeg active={kind} />
      </div>
      <WWell style={{ marginTop: 14, padding: '9px 13px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <WIcon glyph="⌕" color={searchValue ? 'primary' : 'ink-faint'} size={15} />
        {searchValue
          ? <WT size={13.5} color="ink" weight={500}>{searchValue}<span style={{ display: 'inline-block', width: 1.5, height: 15, background: 'var(--ui-primary)', marginLeft: 2, verticalAlign: 'middle' }} /></WT>
          : <WT size={13} color="ink-soft">{searchPlaceholder}</WT>}
        <div style={{ flex: 1 }} />
        {searchValue ? <WPill tone="primary" size="sm">all kinds</WPill> : null}
        <WT size={10} color="ink-faint" mono style={{ textTransform: 'uppercase', letterSpacing: 1 }}>⌘K</WT>
      </WWell>
    </div>
  );
}

// asset-tag chips showing attachment
function AttachChips({ tags, more = 0 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
      {tags.map((t, i) => (
        <span key={i} style={{ padding: '2px 7px', borderRadius: 5, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', fontFamily: 'Geist Mono', fontSize: 10.5, fontWeight: 500, color: 'var(--ui-ink-soft)' }}>{t}</span>
      ))}
      {more > 0 ? <WT size={10.5} mono color="ink-faint">+{more}</WT> : null}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// TEMPLATES LIBRARY
// ════════════════════════════════════════════════════════════════════════════
function TemplatesLibrary() {
  const rows = [
    { tag: 'AHU', name: 'Air Handler', rev: 'v3.2', status: 'published', desc: 'Supply/return · CHW + DX · MERV-13/14', cl: 3, ts: 5, sp: 12, dev: 14, n: 18, chips: ['AHU-007', 'AHU-008', 'AHU-009'], more: 15, hot: true },
    { tag: 'CRAH', name: 'Computer Room AC', rev: 'v2.1', status: 'published', desc: 'Downflow · EC fans · chilled water', cl: 3, ts: 4, sp: 10, dev: 9, n: 24, chips: ['CRAH-1A', 'CRAH-1B'], more: 22, hot: true },
    { tag: 'CHWP', name: 'CHW Pump', rev: 'v1.4', status: 'published', desc: 'End-suction · VFD · primary loop', cl: 2, ts: 3, sp: 8, dev: 6, n: 8, chips: ['CHWP-01', 'CHWP-02'], more: 6, hot: false },
    { tag: 'CH', name: 'Chiller · Centrifugal', rev: 'v2.0', status: 'published', desc: 'Water-cooled · 800 ton · N+1', cl: 4, ts: 6, sp: 16, dev: 18, n: 4, chips: ['CH-01', 'CH-02'], more: 2, hot: false },
    { tag: 'CT', name: 'Cooling Tower', rev: 'v1.1', status: 'draft', desc: 'Induced draft · VFD fans · basin heater', cl: 2, ts: 3, sp: 9, dev: 8, n: 6, chips: ['CT-01'], more: 5, hot: false },
    { tag: 'HUM', name: 'Steam Humidifier', rev: 'v1.0', status: 'published', desc: 'Electrode · duct-mounted', cl: 1, ts: 2, sp: 6, dev: 4, n: 12, chips: ['HUM-01', 'HUM-02'], more: 10, hot: false },
  ];
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Templates']} role="CxA">
        <WBtn variant="ghost" tone="ai" size="sm" icon="✦">copilot</WBtn>
        <WBtn variant="outline" tone="primary" size="sm" icon="↑">import .xlsx</WBtn>
        <WBtn tone="primary" size="sm" icon="+">new template</WBtn>
      </WHeader>
      <TemplatesTop kind="asset" />

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <DiscSidebar active="Mechanical" />

        <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>asset templates · mechanical · 9</WT>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <WT size={11} mono color="ink-faint">sort · most attached</WT>
              <div style={{ display: 'flex', gap: 4 }}>
                <WBtn variant="outline" tone="primary" size="sm">list</WBtn>
                <WBtn variant="ghost" tone="ink-soft" size="sm">grid</WBtn>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rows.map((r, i) => (
              <WBox key={i} seed={`tr${i}`} style={{ padding: 0, overflow: 'hidden', borderColor: i === 0 ? 'var(--ui-primary-line)' : 'var(--ui-line)' }}>
                <div style={{ display: 'flex', alignItems: 'stretch' }}>
                  {/* icon tile */}
                  <div style={{ width: 64, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--ui-panel-2)', borderRight: '1px solid var(--ui-line)' }}>
                    <span style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--ui-primary-soft)', border: '1px solid var(--ui-primary-line)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ui-primary)', fontFamily: 'Geist Mono', fontSize: 15 }}>◆</span>
                  </div>
                  {/* identity */}
                  <div style={{ flex: 1, padding: '12px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <WH size={16} weight={600}>{r.tag} · {r.name}</WH>
                      <WStamp k="rev" v={r.rev} />
                      {r.status === 'draft'
                        ? <WPill tone="ai" size="sm">draft</WPill>
                        : <WPill tone="ok" size="sm">published</WPill>}
                      {r.hot ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><WLiveDot tone="ok" size={5} /><WT size={9.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>most used</WT></span> : null}
                    </div>
                    <WT size={12} color="ink-soft" style={{ marginTop: 3 }}>{r.desc}</WT>
                    {/* bundle stats */}
                    <div style={{ display: 'flex', gap: 16, marginTop: 9 }}>
                      {[['checklists', r.cl, '☑'], ['tests', r.ts, '◎'], ['spec fields', r.sp, '▤'], ['device defaults', r.dev, '◆']].map(([k, v, g], j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontFamily: 'Geist Mono', fontSize: 11, color: 'var(--ui-ink-faint)' }}>{g}</span>
                          <WT size={12.5} mono weight={600}>{v}</WT>
                          <WT size={11} color="ink-faint">{k}</WT>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* attached + action */}
                  <div style={{ width: 320, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', padding: '12px 16px', background: 'var(--ui-panel-2)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>attached to</WT>
                      <WT size={18} mono weight={700} color="primary">{r.n}</WT>
                      <WT size={11} color="ink-soft">assets</WT>
                    </div>
                    <AttachChips tags={r.chips} more={r.more} />
                    <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                      <WBtn variant="ghost" tone="ink-soft" size="sm">duplicate</WBtn>
                      <WBtn tone="primary" size="sm" trailing="→">configure</WBtn>
                    </div>
                  </div>
                </div>
              </WBox>
            ))}
          </div>

          <WNote style={{ marginTop: 14 }}>flow: pick discipline → scan asset templates → "configure" opens the template's checklists / tests / spec in one place. No checkbox table.</WNote>
        </div>
      </div>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// TEMPLATE SEARCH (results across kinds, each showing attached assets)
// ════════════════════════════════════════════════════════════════════════════
function TemplateSearch() {
  const groups = [
    ['asset templates', 'primary', '◆', [
      { name: 'AHU · Air Handler', meta: 'Mechanical · v3.2 · 3 checklists · 5 tests', n: 18, chips: ['AHU-007', 'AHU-008', 'AHU-009', 'AHU-010'], more: 14 },
    ]],
    ['checklist templates', 'ok', '☑', [
      { name: 'AHU · Mechanical pre-functional', meta: '18 items · 5 sections · CxA witness', n: 18, chips: ['AHU-007', 'AHU-008'], more: 16 },
      { name: 'AHU · Mechanical functional', meta: '22 items · 6 sections · level 4', n: 16, chips: ['AHU-007', 'AHU-013'], more: 14 },
      { name: 'AHU · Smoke control test', meta: '9 items · life safety', n: 8, chips: ['AHU-007'], more: 7 },
    ]],
    ['test templates', 'ai', '◎', [
      { name: 'AHU · Airflow balancing & TAB', meta: '5 readings · ±5% tolerance', n: 18, chips: ['AHU-007', 'AHU-009'], more: 16 },
      { name: 'AHU · VFD speed verification', meta: '3 readings · ABB ACS580', n: 12, chips: ['AHU-007'], more: 11 },
    ]],
  ];
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Templates', 'Search']} role="CxA">
        <WBtn variant="ghost" tone="ai" size="sm" icon="✦">copilot</WBtn>
        <WBtn tone="primary" size="sm" icon="+">new template</WBtn>
      </WHeader>
      <TemplatesTop kind="asset" searchValue="AHU" />

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <DiscSidebar active="Mechanical" />
        <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <WT size={13}>Results for <b>“AHU”</b></WT>
            <WT size={12} mono color="ink-faint">· 6 templates across 3 kinds · attached to 18 assets</WT>
            <div style={{ flex: 1 }} />
            <WBtn variant="ghost" tone="ai" size="sm" icon="✦">ask: which AHUs miss the smoke test?</WBtn>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {groups.map(([kind, tone, glyph, items], gi) => (
              <div key={gi}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <WSectionLabel tone={tone}>{glyph} {kind} · {items.length}</WSectionLabel>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {items.map((it, i) => (
                    <WBox key={i} seed={`sr${gi}${i}`} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span style={{ width: 30, height: 30, borderRadius: 7, flexShrink: 0, background: `var(--ui-${tone}-soft)`, border: `1px solid var(--ui-${tone}-line)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: `var(--ui-${tone})`, fontFamily: 'Geist Mono', fontSize: 13 }}>{glyph}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <WT size={13.5} weight={600}>{it.name}</WT>
                        <WT size={11.5} color="ink-soft" style={{ marginTop: 2 }}>{it.meta}</WT>
                      </div>
                      <div style={{ width: 280, flexShrink: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 5 }}>
                          <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>attached</WT>
                          <WT size={14} mono weight={700} color={tone}>{it.n}</WT>
                          <WT size={10.5} color="ink-soft">assets</WT>
                        </div>
                        <AttachChips tags={it.chips} more={it.more} />
                      </div>
                      <WBtn variant="outline" tone="primary" size="sm" trailing="→">open</WBtn>
                    </WBox>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </WFrame>
  );
}

Object.assign(window, { TemplatesLibrary, TemplateSearch, KindSeg, DiscSidebar, TemplatesTop, AttachChips, TPL_KINDS, TPL_DISC, discTone });
