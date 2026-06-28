/* screens/integration-contracts.jsx — the data-contract layer beneath the fabric view:
   IntegContract  — Procore connector: what we READ vs WRITE, field-level + source-of-truth matrix
   IntegIngest    — flexible importer: any vendor asset/timeline file or API → CX Pro canonical schema
   Reuses INTEG_NAV / Conn / Ch / IChip from ai-integrations.jsx. Metrics illustrative. */

// small monospace field token
function FieldTag({ children, tone = 'ink-soft', strong = false }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '1px 6px', borderRadius: 4,
      background: strong ? `var(--ui-${tone}-soft)` : 'var(--ui-panel-2)',
      border: `1px solid var(--ui-${strong ? tone + '-line' : 'line'})`,
      color: strong ? `var(--ui-${tone})` : 'var(--ui-ink-soft)',
      fontFamily: 'Geist Mono, ui-monospace, monospace', fontSize: 9.5, fontWeight: 500,
      letterSpacing: 0.1, lineHeight: 1.4, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

// one synced object type (read or write) with its field set
function DataObj({ name, count, fields, note, dir, tone = 'ok' }) {
  return (
    <WBox seed={`do${name}`} style={{ padding: '9px 11px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <WT size={12.5} weight={600} style={{ flex: 1 }}>{name}</WT>
        <WT size={9} mono color="ink-faint">{count}</WT>
        <span style={{ fontSize: 12, color: `var(--ui-${tone})`, fontWeight: 700 }}>{dir}</span>
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
        {fields.map((f, i) => <FieldTag key={i}>{f}</FieldTag>)}
      </div>
      <WT size={10} color="ink-soft" style={{ marginTop: 6, lineHeight: 1.35 }}>{note}</WT>
    </WBox>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 1 · CONNECTOR DATA CONTRACT  (Procore deep-dive)
// ════════════════════════════════════════════════════════════════════════════
function IntegContract() {
  const reads = [
    ['Directory', 'companies & users', ['company', 'trade', 'contact', 'email', 'phone'], 'Ball-in-court routing + witness contact list', '←'],
    ['Submittals', 'equipment submittals', ['spec §', 'status', 'approved', 'mfr', 'model'], 'Seeds asset attributes + readiness gate', '←'],
    ['Drawings', 'sheets & revisions', ['sheet #', 'title', 'rev', 'discipline'], 'Pin issues to current rev · stale-drawing check', '←'],
    ['Schedule', 'tasks & dates', ['task', 'start', 'finish', '% done'], 'Test sequencing when P6 is not the source', '←'],
    ['RFIs', 'open questions', ['number', 'subject', 'status', 'ball-in-court'], 'Link design questions to blocked tests', '←'],
    ['Daily Logs', 'manpower & notes', ['date', 'trade', 'headcount'], 'Context for cross-trade coordination', '←'],
  ];
  const writes = [
    ['Observations', 'deficiencies', ['type', 'location', 'assignee', 'photo', 'due'], 'Field captures + failed-test deficiencies', '→'],
    ['RFIs', 'raised from Cx', ['subject', 'question', 'drawing ref', 'discipline'], 'Unanswerable field questions · design conflicts', '→'],
    ['Documents', 'signed test reports', ['file', 'asset', 'level', 'signatures'], 'Completed ITRs / test packages → record', '→'],
    ['Schedule', 'forecast updates', ['task', 'new finish', 'reason'], 'Readiness re-forecast pushed back to the plan', '→'],
  ];
  // source-of-truth matrix: ● owns · ○ subscribes · – n/a
  const sysCols = ['CX Pro', 'Procore', 'P6 / Procure', 'CMMS'];
  const matrix = [
    ['Asset register', ['own', 'sub', 'na', 'sub']],
    ['Milestone dates', ['sub', 'sub', 'own', 'na']],
    ['Deficiencies / issues', ['own', 'sub', 'na', 'na']],
    ['Companies & contacts', ['sub', 'own', 'na', 'na']],
    ['Drawings & revisions', ['sub', 'own', 'na', 'sub']],
    ['Test & ITR records', ['own', 'sub', 'na', 'sub']],
  ];
  const glyphFor = { own: '●', sub: '○', na: '–' };
  const toneFor = { own: 'ok', sub: 'ai', na: 'ink-faint' };

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Integrations', 'Procore · data contract']} role="Admin">
        <WConsole cells={[
          { tone: 'ok', label: 'objects', value: '10' },
          { tone: 'ai', label: 'fields mapped', value: '94' },
          { tone: 'ok', label: 'sync', value: '15 min' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Integrations" items={INTEG_NAV} />

        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0, overflow: 'hidden' }}>
          {/* connector identity bar */}
          <WBox seed="ident" style={{ padding: 13, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 700, letterSpacing: -0.5 }}>Pc</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <WH size={18}>Procore</WH>
                <WPill tone="ok" size="sm" seed="live"><span className="wk-live-dot" style={{ width: 5, height: 5, marginRight: 4 }} />connected</WPill>
                <IChip tone="ai">⇅ two-way</IChip>
              </div>
              <WT size={11} color="ink-soft" style={{ marginTop: 2 }}>Construction management · OAuth 2.0 · production company 4471</WT>
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 360 }}>
              <WT size={9.5} mono color="ink-faint" style={{ width: '100%', textAlign: 'right', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 2 }}>granted scopes</WT>
              {['directory:read', 'submittals:read', 'drawings:read', 'rfis:rw', 'observations:write', 'documents:write'].map((s, i) => <FieldTag key={i} tone="ai" strong>{s}</FieldTag>)}
            </div>
          </WBox>

          {/* read / write ledger */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, flex: 1, minHeight: 0 }}>
            {/* inbound */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)', color: 'var(--ui-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>←</span>
                <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>inbound · we read from Procore</WT>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, overflow: 'hidden' }}>
                {reads.map((r, i) => <DataObj key={i} name={r[0]} count={r[1]} fields={r[2]} note={r[3]} dir={r[4]} tone="ai" />)}
              </div>
            </div>
            {/* outbound */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--ui-primary-soft)', border: '1px solid var(--ui-primary-line)', color: 'var(--ui-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>→</span>
                <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>outbound · we write to Procore</WT>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, overflow: 'hidden' }}>
                {writes.map((r, i) => <DataObj key={i} name={r[0]} count={r[1]} fields={r[2]} note={r[3]} dir={r[4]} tone="primary" />)}
              </div>
              {/* conflict rule */}
              <WBox seed="conflict" style={{ padding: 11, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)', marginTop: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WT size={11.5} weight={600}>Conflict handling</WT>
                </div>
                <WT size={10.5} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.4 }}>On a clash, the <b>source-of-truth system wins</b> and the other becomes a subscriber. AI flags any two-way field where both sides changed since last sync — never silently overwrites.</WT>
              </WBox>
            </div>
          </div>

          {/* source of truth matrix */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>source of truth · who owns each domain</WT>
              <span style={{ flex: 1, height: 1, background: 'var(--ui-line)' }} />
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ color: 'var(--ui-ok)' }}>●</span><WT size={9.5} color="ink-soft">owns</WT></span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ color: 'var(--ui-ai)' }}>○</span><WT size={9.5} color="ink-soft">subscribes</WT></span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ color: 'var(--ui-ink-faint)' }}>–</span><WT size={9.5} color="ink-soft">n/a</WT></span>
              </div>
            </div>
            <WBox seed="matrix" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.6fr repeat(4, 1fr)', background: 'var(--ui-panel-3)', padding: '7px 14px' }}>
                <WT size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>data domain</WT>
                {sysCols.map((c, i) => <WT key={i} size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, textAlign: 'center' }}>{c}</WT>)}
              </div>
              {matrix.map(([dom, cells], i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.6fr repeat(4, 1fr)', alignItems: 'center', padding: '7px 14px', borderTop: '1px solid var(--ui-line)' }}>
                  <WT size={11.5} weight={500}>{dom}</WT>
                  {cells.map((c, j) => (
                    <div key={j} style={{ textAlign: 'center', fontSize: 14, color: `var(--ui-${toneFor[c]})`, fontWeight: c === 'own' ? 700 : 400 }}>{glyphFor[c]}</div>
                  ))}
                </div>
              ))}
            </WBox>
          </div>
        </div>
      </div>
      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 168 }}>
        Same contract shape per connector — only the objects &amp; scopes change. This is the per-tool detail behind the fabric diagram.
      </WNote>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 2 · FLEXIBLE INGEST MAPPING  (any asset / timeline source → canonical schema)
// ════════════════════════════════════════════════════════════════════════════
function MapRow({ from, to, conf, transform, state }) {
  const tone = state === 'review' ? 'warn' : state === 'new' ? 'ai' : 'ok';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 18px 1fr', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 7, background: state === 'review' ? 'var(--ui-warn-soft)' : 'var(--ui-panel)', border: `1px solid var(--ui-${state === 'review' ? 'warn-line' : 'line'})` }}>
      <div style={{ minWidth: 0 }}>
        <FieldTag>{from}</FieldTag>
        {transform ? <WT size={8.5} mono color="ai" style={{ marginTop: 2 }}>⨍ {transform}</WT> : null}
      </div>
      <span style={{ textAlign: 'center', color: `var(--ui-${tone})`, fontSize: 13 }}>→</span>
      <div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'space-between' }}>
        <FieldTag tone={tone} strong>{to}</FieldTag>
        <WT size={8.5} mono color={tone}>{conf}</WT>
      </div>
    </div>
  );
}

function IntegIngest() {
  const srcCols = ['Equip Tag', 'Mfr', 'Model #', 'kVA', 'Submittal Due', 'Promised Del.', 'Energize Tgt', 'Area', 'Notes'];
  const maps = [
    ['Equip Tag', 'asset.tag', '99%', null, 'ok'],
    ['Mfr', 'asset.manufacturer', '98%', null, 'ok'],
    ['Model #', 'asset.model', '97%', null, 'ok'],
    ['kVA', 'asset.capacity', '95%', 'unit → kVA', 'ok'],
    ['Promised Del.', 'milestone.delivered', '92%', 'date M/D/YY → ISO', 'ok'],
    ['Submittal Due', 'milestone.submittal_due', '88%', 'date → ISO', 'ok'],
    ['Energize Tgt', 'milestone.energized', '86%', 'date → ISO', 'ok'],
    ['Area', 'asset.location', '71%', 'fuzzy → plan zone', 'review'],
    ['Notes', '— unmapped —', 'keep as note?', null, 'new'],
  ];
  const canonical = {
    asset: [['tag', 1], ['discipline', 1], ['manufacturer', 1], ['model', 1], ['capacity', 1], ['location', 0], ['system / parent', 1]],
    milestone: [['PO issued', 1], ['submittal approved', 1], ['FAT', 0], ['shipped', 0], ['delivered', 1], ['energized', 1], ['ready-to-Cx', 1], ['L1–L5 planned', 1]],
  };

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Integrations', 'Ingest · asset + timeline']} role="Admin">
        <WConsole cells={[
          { tone: 'ai', label: 'rows detected', value: '247' },
          { tone: 'ok', label: 'auto-mapped', value: '7 / 9' },
          { tone: 'warn', label: 'to review', value: '2' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Integrations" items={INTEG_NAV} />

        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'hidden' }}>
          <div>
            <WSectionLabel tone="ai" dot>flexible ingest · any source → one schema</WSectionLabel>
            <WT size={12.5} color="ink-soft" style={{ marginTop: 7, maxWidth: 760, lineHeight: 1.45 }}>
              Asset registers and procurement timelines arrive in every shape — a vendor's spreadsheet, an ERP export, a procurement API. AI reads the columns, maps them to CX Pro's canonical asset &amp; milestone schema, normalizes units and dates, and flags only what it's unsure about. No rigid template to force on your subs.
            </WT>
          </div>

          {/* three-column mapper */}
          <div style={{ display: 'grid', gridTemplateColumns: '0.92fr 1.25fr 0.92fr', gap: 14, flex: 1, minHeight: 0 }}>
            {/* SOURCE */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>source · as received</WT>
              <WBox seed="srcfile" style={{ padding: 11 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 26, height: 26, borderRadius: 6, background: 'var(--ui-ok-soft)', border: '1px solid var(--ui-ok-line)', color: 'var(--ui-ok)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>XLS</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <WT size={11.5} weight={600}>PDU_schedule_RevD.xlsx</WT>
                    <WT size={9.5} color="ink-faint">vendor upload · 247 rows · 9 columns</WT>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 9 }}>
                  {srcCols.map((c, i) => <FieldTag key={i}>{c}</FieldTag>)}
                </div>
              </WBox>
              <WT size={10} color="ink-faint" style={{ textAlign: 'center' }}>— or —</WT>
              <Conn mono="Ar" name="SAP Ariba" sub="procurement API · PO + delivery dates" status="ok" dir="→" />
              <Conn mono="Or" name="Oracle Procurement" sub="ERP export · milestones" status="auth" dir="→" />
              <div style={{ flex: 1 }} />
              <WBox seed="match" style={{ padding: 11, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
                <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>de-dupe &amp; match</WT>
                <WT size={11} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.4 }}>Matched <b style={{ color: 'var(--ui-ink)' }}>240</b> rows to existing assets by tag; <b style={{ color: 'var(--ui-ink)' }}>7</b> new → create. No duplicates.</WT>
              </WBox>
            </div>

            {/* MAPPING */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WT size={10.5} mono color="ai" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>✦ AI column mapping</WT>
                <span style={{ flex: 1 }} />
                <WAI compact>editable · learns per vendor</WAI>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflow: 'hidden' }}>
                {maps.map((m, i) => <MapRow key={i} from={m[0]} to={m[1]} conf={m[2]} transform={m[3]} state={m[4]} />)}
              </div>
              <WBox seed="review" style={{ padding: 11, borderColor: 'var(--ui-warn-line)', background: 'var(--ui-warn-soft)', marginTop: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WIcon glyph="✦" color="warn" />
                  <WT size={11.5} weight={600}>2 columns need a human</WT>
                </div>
                <WT size={10.5} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.4 }}>"Area" is fuzzy-matched to plan zones (71%); "Notes" has no target. Confirm or remap — your choice is remembered for this vendor's next file.</WT>
                <div style={{ display: 'flex', gap: 7, marginTop: 8 }}>
                  <WBtn tone="ai" size="sm">Review 2</WBtn>
                  <WBtn variant="outline" tone="ink-soft" size="sm">Accept 7 &amp; import</WBtn>
                </div>
              </WBox>
            </div>

            {/* CANONICAL */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>CX Pro canonical schema</WT>
              <WBox seed="canasset" style={{ padding: 11 }}>
                <WT size={10.5} mono color="primary" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 7 }}>asset</WT>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {canonical.asset.map(([f, filled], i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ width: 14, height: 14, borderRadius: 4, flexShrink: 0, background: filled ? 'var(--ui-ok-soft)' : 'var(--ui-panel-3)', border: `1px solid var(--ui-${filled ? 'ok-line' : 'line'})`, color: 'var(--ui-ok)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>{filled ? '✓' : ''}</span>
                      <WT size={11} mono color={filled ? 'ink' : 'ink-faint'}>{f}</WT>
                    </div>
                  ))}
                </div>
              </WBox>
              <WBox seed="canmile" style={{ padding: 11, flex: 1, minHeight: 0 }}>
                <WT size={10.5} mono color="primary" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 7 }}>milestone timeline</WT>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {canonical.milestone.map(([f, filled], i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span style={{ width: 14, height: 14, borderRadius: 4, flexShrink: 0, background: filled ? 'var(--ui-ok-soft)' : 'var(--ui-panel-3)', border: `1px solid var(--ui-${filled ? 'ok-line' : 'line'})`, color: 'var(--ui-ok)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>{filled ? '✓' : ''}</span>
                      <WT size={11} mono color={filled ? 'ink' : 'ink-faint'}>{f}</WT>
                    </div>
                  ))}
                </div>
              </WBox>
            </div>
          </div>
        </div>
      </div>
      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 160 }}>
        The canonical schema is the contract every other integration reads — map once, reuse everywhere.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { IntegContract, IntegIngest, FieldTag, DataObj, MapRow });
