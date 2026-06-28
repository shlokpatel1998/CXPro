/* screens/integration-workflows.jsx — the two flagship integration WORKFLOWS:
   IntegProcurement — procurement milestone dates per asset drive Cx readiness; a slip ripples
   IntegPublish     — CX Pro as system-of-record publishes commissioned data OUT to CMMS / BI / turnover
   Reuses INTEG_NAV / Conn / Ch / IChip from ai-integrations.jsx, FieldTag from integration-contracts.jsx. */

// ════════════════════════════════════════════════════════════════════════════
// 3 · PROCUREMENT → READINESS WORKFLOW
// ════════════════════════════════════════════════════════════════════════════
// milestone node states: done | risk | plan | slip
function Milestone({ label, date, state, last }) {
  const tone = state === 'done' ? 'ok' : state === 'risk' ? 'warn' : state === 'slip' ? 'warn' : 'ink-faint';
  const fill = state === 'done';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative', minWidth: 0 }}>
      {!last ? <span style={{ position: 'absolute', top: 7, left: '50%', right: '-50%', height: 2, background: state === 'done' ? 'var(--ui-ok)' : 'var(--ui-line)' }} /> : null}
      <span style={{
        width: 15, height: 15, borderRadius: 999, zIndex: 1, flexShrink: 0,
        background: fill ? `var(--ui-${tone})` : 'var(--ui-panel)',
        border: `2.5px solid var(--ui-${tone})`,
        boxShadow: state === 'slip' ? `0 0 0 4px var(--ui-warn-soft)` : 'none',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ui-on-ok)', fontSize: 8,
      }}>{fill ? '✓' : ''}</span>
      <WT size={8.5} mono color={state === 'plan' ? 'ink-faint' : tone} weight={600} style={{ marginTop: 5, textAlign: 'center', lineHeight: 1.2 }}>{label}</WT>
      <WT size={8.5} mono color="ink-faint" style={{ marginTop: 1 }}>{date}</WT>
    </div>
  );
}

function AssetTrack({ asset, disc, steps, badge, badgeTone }) {
  return (
    <WBox seed={`at${asset}`} style={{ padding: '11px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
        <Disc k={disc} size={20} />
        <WT size={12.5} weight={700}>{asset}</WT>
        {badge ? <WPill tone={badgeTone} size="sm" seed={`b${asset}`}>{badge}</WPill> : null}
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        {steps.map((s, i) => <Milestone key={i} label={s[0]} date={s[1]} state={s[2]} last={i === steps.length - 1} />)}
      </div>
    </WBox>
  );
}

function IntegProcurement() {
  const tracks = [
    ['GEN-2', 'E', [
      ['PO', 'Jan 8', 'done'], ['Submittal', 'Feb 2', 'done'], ['FAB', 'Mar 6', 'done'],
      ['FAT', 'May 9', 'slip'], ['Ship', 'May 23', 'risk'], ['Deliver', 'Jun 6', 'risk'],
      ['Energize', 'Jun 20', 'plan'], ['L4 test', 'Jun 27', 'plan'],
    ], 'FAT slipped +3 wk', 'warn'],
    ['UPS-2A', 'E', [
      ['PO', 'Jan 8', 'done'], ['Submittal', 'Jan 30', 'done'], ['FAB', 'Feb 28', 'done'],
      ['FAT', 'Apr 4', 'done'], ['Ship', 'Apr 18', 'done'], ['Deliver', 'May 2', 'done'],
      ['Energize', 'May 16', 'risk'], ['L4 test', 'May 23', 'plan'],
    ], 'on track', 'ok'],
    ['CRAH-12', 'M', [
      ['PO', 'Jan 15', 'done'], ['Submittal', 'Feb 10', 'done'], ['FAB', 'Mar 20', 'done'],
      ['FAT', 'Apr 22', 'done'], ['Ship', 'May 6', 'done'], ['Deliver', 'May 20', 'risk'],
      ['Energize', 'Jun 3', 'plan'], ['L4 test', 'Jun 10', 'plan'],
    ], null, null],
  ];
  const ripple = [
    ['GEN-2 delivery', 'Jun 6', 'Jun 27', 'warn'],
    ['GEN-2 energize', 'Jun 20', 'Jul 11', 'warn'],
    ['GEN-2 L4 load test', 'Jun 27', 'Jul 18', 'warn'],
    ['IST (depends on GEN-2)', 'Jul 5', 'Jul 25', 'warn'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Integrations', 'Procurement → readiness']} role="CxA">
        <WConsole cells={[
          { tone: 'ai', label: 'assets tracked', value: '128' },
          { tone: 'warn', label: 'date slips today', value: '1' },
          { tone: 'warn', label: 'critical-path risk', value: 'IST' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Integrations" items={INTEG_NAV} />

        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ maxWidth: 720 }}>
              <WSectionLabel tone="primary" dot>procurement dates drive the test plan</WSectionLabel>
              <WT size={12.5} color="ink-soft" style={{ marginTop: 7, lineHeight: 1.45 }}>
                Every asset's procurement milestones — PO, submittal, FAT, ship, delivery — flow in from the procurement system and pin the earliest possible commissioning date. When a date moves at the vendor, CxAI ripples it through the schedule before it becomes a surprise on site.
              </WT>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
              <WT size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, textAlign: 'right' }}>date sources</WT>
              <Conn mono="Ar" name="SAP Ariba" sub="PO · delivery" status="ok" dir="→" />
              <Conn mono="Pc" name="Procore Submittals" sub="submittal · approval" status="ok" dir="→" />
              <Conn mono="Vp" name="Vendor portal" sub="FAT · ship dates" status="ok" dir="→" />
            </div>
          </div>

          {/* asset readiness tracks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {tracks.map((t, i) => <AssetTrack key={i} asset={t[0]} disc={t[1]} steps={t[2]} badge={t[3]} badgeTone={t[4]} />)}
          </div>

          {/* slip event → ripple */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, flex: 1, minHeight: 0 }}>
            {/* event */}
            <WBox seed="event" style={{ padding: 14, borderColor: 'var(--ui-warn-line)', background: 'var(--ui-warn-soft)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="wk-live-dot" style={{ width: 7, height: 7, color: 'var(--ui-warn)' }} />
                <WT size={10.5} mono color="warn" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>incoming date change · vendor portal</WT>
              </div>
              <WT size={15} weight={600} style={{ marginTop: 8, lineHeight: 1.35 }}>GEN-2 factory acceptance test slipped <span style={{ color: 'var(--ui-warn)' }}>Apr 18 → May 9</span> (+3 weeks)</WT>
              <WT size={11.5} color="ink-soft" style={{ marginTop: 5, lineHeight: 1.4 }}>Caught from the manufacturer's portal feed at 06:02. GEN-2 sits on the critical path to IST.</WT>

              <div style={{ marginTop: 12 }}>
                <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 7 }}>✦ CxAI re-forecast — dates pushed</WT>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {ripple.map(([what, was, now], i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 9px', borderRadius: 6, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)' }}>
                      <WT size={11} weight={500} style={{ flex: 1 }}>{what}</WT>
                      <WT size={10} mono color="ink-faint" style={{ textDecoration: 'line-through' }}>{was}</WT>
                      <span style={{ color: 'var(--ui-warn)', fontSize: 11 }}>→</span>
                      <WT size={10.5} mono color="warn" weight={600}>{now}</WT>
                    </div>
                  ))}
                </div>
              </div>
            </WBox>

            {/* AI actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11, minHeight: 0 }}>
              <WBox seed="actions" style={{ padding: 14, flex: 1, minHeight: 0 }}>
                <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 9 }}>what CxAI proposes to do</WT>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[
                    ['Push 4 dependent dates in P6', 'writes back to the master schedule', 'primary'],
                    ['Re-batch GEN-2 witness with adjacent gen test', 'avoids a separate vendor trip', 'ai'],
                    ['Flag IST date to PM + Owner', 'critical-path slip needs a decision', 'warn'],
                    ['Free the May 23 crew slot', 'reallocate to UPS-2A energize', 'ok'],
                  ].map(([t, d, tone], i, arr) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <span style={{ width: 15, height: 15, borderRadius: 999, background: `var(--ui-${tone}-soft)`, border: `1.3px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>✦</span>
                        {i < arr.length - 1 ? <span style={{ flex: 1, width: 1.5, background: 'var(--ui-line)', minHeight: 16 }} /> : null}
                      </div>
                      <div style={{ flex: 1, paddingBottom: 11 }}>
                        <WT size={12} weight={600}>{t}</WT>
                        <WT size={10.5} color="ink-soft" style={{ marginTop: 1 }}>{d}</WT>
                      </div>
                    </div>
                  ))}
                </div>
              </WBox>
              <div style={{ display: 'flex', gap: 8 }}>
                <WBtn tone="primary" size="md" style={{ flex: 1, justifyContent: 'center' }} icon={<span>✦</span>}>Approve all &amp; sync to P6</WBtn>
                <WBtn variant="outline" tone="ink-soft" size="md">Adjust</WBtn>
              </div>
            </div>
          </div>
        </div>
      </div>
      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 158 }}>
        Procurement owns the dates; CX Pro subscribes and translates them into test-readiness — never re-keyed.
      </WNote>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 4 · OUTBOUND PUBLISH / TURNOVER WORKFLOW
// ════════════════════════════════════════════════════════════════════════════
function PubDest({ mono, name, sub, payload, trigger, tone = 'ok' }) {
  return (
    <WBox seed={`pd${name}`} style={{ padding: '10px 12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ width: 28, height: 28, borderRadius: 6, flexShrink: 0, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, letterSpacing: -0.3 }}>{mono}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <WT size={12} weight={600}>{name}</WT>
          <WT size={9.5} color="ink-faint">{sub}</WT>
        </div>
        <span style={{ fontSize: 12, color: `var(--ui-${tone})`, fontWeight: 700 }}>→</span>
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
        {payload.map((p, i) => <FieldTag key={i} tone={tone} strong>{p}</FieldTag>)}
      </div>
      <WT size={9.5} mono color="ink-faint" style={{ marginTop: 7 }}>↻ {trigger}</WT>
    </WBox>
  );
}

function IntegPublish() {
  const dests = [
    ['Mx', 'Maximo · CMMS', 'ops asset master + maintenance', ['asset', 'serial', 'warranty start', 'PM schedule', 'spares'], 'on asset accepted', 'ok'],
    ['Sn', 'ServiceNow', 'facility turnover tickets', ['asset', 'open punch', 'owner', 'SLA'], 'on closeout', 'ok'],
    ['Ab', 'Autodesk Build', 'as-built issue closure', ['issue id', 'status', 'resolution', 'photo'], 'realtime', 'ok'],
    ['Bi', 'Power BI', 'owner / exec dashboard', ['% complete', 'IST status', 'open defs', 'forecast'], 'nightly', 'primary'],
    ['Bx', 'Box / SharePoint', 'systems manual + turnover pkg', ['test pkg PDF', 'O&M', 'certs', 'redlines'], 'on IST accepted', 'ai'],
    ['Pc', 'Procore', 'closeout documents', ['signed report', 'final obs', 'rev docs'], 'on sign-off', 'ok'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Integrations', 'Publish → turnover']} role="Admin">
        <WConsole cells={[
          { tone: 'ai', label: 'records published', value: '3.4k' },
          { tone: 'ok', label: 'destinations', value: '6' },
          { tone: 'ok', label: 'turnover pkg', value: 'auto' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Integrations" items={INTEG_NAV} />

        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0, overflow: 'hidden' }}>
          <div>
            <WSectionLabel tone="ai" dot>system of record → everywhere downstream</WSectionLabel>
            <WT size={12.5} color="ink-soft" style={{ marginTop: 7, maxWidth: 760, lineHeight: 1.45 }}>
              Once an asset is commissioned, CX Pro holds the authoritative record — every test, reading, deficiency and signature. It publishes the right slice of that record to each downstream system on the right trigger, so the owner's CMMS, dashboards and turnover package fill themselves.
            </WT>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '0.78fr 1.4fr', gap: 16, flex: 1, minHeight: 0 }}>
            {/* SOURCE OF RECORD */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11, minHeight: 0 }}>
              <WBox seed="sor" style={{ padding: 16, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 9, textAlign: 'center' }}>
                <span style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--ui-ai)', color: 'var(--ui-on-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 19 }}>✦</span>
                <WH size={16}>CX Pro record</WH>
                <WT size={11} color="ink-soft" style={{ lineHeight: 1.4 }}>The commissioned-asset truth: tests, readings, deficiencies, signatures — all linked &amp; cited.</WT>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {['asset', 'ITRs', 'readings', 'defs', 'signatures', 'certs'].map((c, i) => <FieldTag key={i} tone="ai" strong>{c}</FieldTag>)}
                </div>
              </WBox>

              {/* turnover package builder */}
              <WBox seed="pkg" style={{ padding: 13, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 9 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WT size={12} weight={600}>Turnover package · auto-assembled</WT>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                  {[
                    ['Test packages (L1–L5)', '142 / 142', 'ok'],
                    ['Signed ITRs', '138 / 138', 'ok'],
                    ['O&M manuals', '96 / 96', 'ok'],
                    ['As-built redlines', '21 open', 'warn'],
                    ['Warranty certificates', '128 / 128', 'ok'],
                  ].map(([t, v, tone], i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 14, height: 14, borderRadius: 4, flexShrink: 0, background: `var(--ui-${tone}-soft)`, border: `1px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>{tone === 'ok' ? '✓' : '!'}</span>
                      <WT size={11} style={{ flex: 1 }}>{t}</WT>
                      <WT size={10} mono color={tone === 'ok' ? 'ink-soft' : 'warn'}>{v}</WT>
                    </div>
                  ))}
                </div>
                <WBar value={94} color="ai" height={5} style={{ marginTop: 10 }} />
                <WT size={10} color="ink-soft" style={{ marginTop: 5 }}>94% turnover-ready · 21 redlines block final issue</WT>
              </WBox>
            </div>

            {/* DESTINATIONS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>destinations · what we publish + when</WT>
                <span style={{ flex: 1, height: 1, background: 'var(--ui-line)' }} />
                <WAI compact>field-scoped per system</WAI>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, overflow: 'hidden' }}>
                {dests.map((d, i) => <PubDest key={i} mono={d[0]} name={d[1]} sub={d[2]} payload={d[3]} trigger={d[4]} tone={d[5]} />)}
              </div>
              {/* publish event */}
              <WBox seed="pubevent" style={{ padding: 12, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)', marginTop: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="wk-live-dot" style={{ width: 6, height: 6, color: 'var(--ui-ok)' }} />
                  <WT size={11.5} weight={600}>UPS-2A accepted → published just now</WT>
                  <WT size={9.5} mono color="ink-faint" style={{ marginLeft: 'auto' }}>09:41</WT>
                </div>
                <WT size={10.5} color="ink-soft" style={{ marginTop: 4, lineHeight: 1.4 }}>Asset + warranty written to Maximo, as-built issues closed in Autodesk, owner dashboard refreshed, and the test package filed to the turnover library — one event, four systems, zero re-keying.</WT>
              </WBox>
            </div>
          </div>
        </div>
      </div>
      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 158 }}>
        Each destination gets only the fields it needs — warranty to CMMS, KPIs to BI — on its own trigger.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { IntegProcurement, IntegPublish, Milestone, AssetTrack, PubDest });
