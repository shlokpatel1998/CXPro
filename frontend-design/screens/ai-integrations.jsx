/* screens/ai-integrations.jsx — external-system integration & comms flows:
   Integration Fabric (sources → CxAI → actions + routing) ·
   Cross-Discipline Coordination (thread across Teams/SMS/Procore) ·
   Witness & Workforce Dispatch (WFM + schedule + multi-channel notify).
   Tool names are real integration targets; metrics illustrative. */

const INTEG_NAV = [
  '§ project', 'Dashboard', 'Schedule', 'Team',
  '§ work', 'Assets', 'Checklists', 'Tests', 'Issues',
  '§ cxai', 'Operating model', 'Agents', 'IST live', 'Closeout',
  '§ connect', 'Integrations', 'Coordination', 'Dispatch',
  '§ knowledge', 'Documents', 'Reports', 'Audit log',
];

function IChip({ children, tone = 'ok' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 6px', borderRadius: 4,
      background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, border: `1px solid var(--ui-${tone}-line)`,
      fontFamily: 'Geist Mono, ui-monospace, monospace', fontSize: 9.5, fontWeight: 500, letterSpacing: 0.2,
      lineHeight: 1.3, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

// connector tile — monogram + name + sync status
function Conn({ mono, name, sub, status = 'ok', dir }) {
  const statusTone = status === 'ok' ? 'ok' : status === 'auth' ? 'ai' : 'ink-faint';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 9px', borderRadius: 7, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)' }}>
      <div style={{
        width: 28, height: 28, borderRadius: 6, flexShrink: 0, background: 'var(--ui-panel-3)',
        border: '1px solid var(--ui-line-strong)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Geist, sans-serif', fontSize: 11, fontWeight: 700, color: 'var(--ui-ink)', letterSpacing: -0.3,
      }}>{mono}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <WT size={12} weight={600}>{name}</WT>
          {dir ? <WT size={9} mono color="ink-faint">{dir}</WT> : null}
        </div>
        <WT size={9.5} color="ink-faint" style={{ marginTop: 1 }}>{sub}</WT>
      </div>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${statusTone})`, flexShrink: 0 }} />
    </div>
  );
}

// channel tag for comms (Teams / SMS / Procore / WhatsApp / Email)
function Ch({ name, tone = 'ink-soft' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3, padding: '1px 6px', borderRadius: 999,
      border: '1px solid var(--ui-line-strong)', background: 'var(--ui-panel-2)',
      fontFamily: 'Geist Mono, monospace', fontSize: 9, fontWeight: 500, letterSpacing: 0.3,
      color: 'var(--ui-ink-soft)', textTransform: 'uppercase', whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: 3, background: `var(--ui-${tone})` }} />{name}
    </span>
  );
}

// discipline identity dot (distinct from semantic tones)
const DISC = { E: ['#2160e0', 'Electrical'], M: ['#1a8754', 'Mechanical'], C: ['#7d4ae0', 'Controls'], F: ['#c2410c', 'Fire / LS'] };
function Disc({ k, size = 18 }) {
  const [c, name] = DISC[k];
  return (
    <span title={name} style={{
      width: size, height: size, borderRadius: 5, flexShrink: 0, background: c, color: '#fff',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Geist, sans-serif', fontSize: size * 0.5, fontWeight: 700,
    }}>{k}</span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 1 · INTEGRATION FABRIC
// ════════════════════════════════════════════════════════════════════════════
function AIIntegrationFabric() {
  const sources = [
    ['Pc', 'Procore', 'RFIs · submittals · daily logs', 'ok', '⇅'],
    ['Ab', 'Autodesk Build', 'drawings · models · issues', 'ok', '→'],
    ['P6', 'Primavera P6', 'master CPM schedule', 'ok', '⇅'],
    ['BM', 'BMS / EPMS', 'live telemetry · BACnet / Modbus', 'ok', '→'],
    ['Bb', 'Bluebeam', 'drawing markups', 'ok', '→'],
    ['Pi', 'PI Historian', 'trend & ride-through data', 'ok', '→'],
  ];
  const actions = [
    ['Tm', 'Microsoft Teams', 'alerts · approvals · daily report', 'ok', '→'],
    ['Sl', 'Slack', 'channel alerts (alt)', 'ok', '→'],
    ['Sm', 'SMS · Twilio', 'field alerts · witness reminders', 'ok', '→'],
    ['Ol', 'Outlook', 'formal notices · reports', 'ok', '→'],
    ['Wa', 'WhatsApp', 'trade-crew coordination', 'auth', '→'],
    ['Mx', 'Maximo · CMMS', 'asset + warranty handoff to ops', 'ok', '⇅'],
    ['Sn', 'ServiceNow', 'incident / turnover handoff', 'ok', '→'],
    ['Bi', 'Power BI', 'owner / exec dashboards', 'ok', '→'],
  ];
  const rules = [
    ['Critical alarm · IST', 'severity = critical', ['SMS', 'Teams call'], 'CxA lead · Owner rep', 'warn'],
    ['Daily report', 'nightly 18:00', ['Teams', 'Email'], 'Project distro', 'primary'],
    ['Issue assigned', 'new ball-in-court', ['Teams DM', 'Email'], 'Responsible sub', 'primary'],
    ['SLA breach', 'ball stuck > 5 d', ['SMS', 'Teams', 'escalate'], 'Lead · PM', 'warn'],
    ['Witness needed', 'test ready − 48 h', ['SMS', 'WFM dispatch'], 'Vendor techs · CxA', 'ai'],
    ['Test failed', 'result = fail', ['Teams', 'Procore RFI'], 'Discipline lead', 'warn'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Integrations']} role="Admin">
        <WConsole cells={[
          { tone: 'ok', label: 'connected', value: '14' },
          { tone: 'ai', label: 'events today', value: '1,204' },
          { tone: 'ok', label: 'sync', value: 'live' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Integrations" items={INTEG_NAV} />

        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0, overflow: 'hidden' }}>
          <div>
            <WSectionLabel tone="ai" dot>integration fabric</WSectionLabel>
            <WT size={13} color="ink-soft" style={{ marginTop: 8, maxWidth: 720, lineHeight: 1.45 }}>
              CxAI sits between the tools your Cx program already runs on — pulling the record from construction &amp; schedule systems, pushing the right message to the right channel. No new silo; it orchestrates the ones you have.
            </WT>
          </div>

          {/* flow: sources → core → actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 52px 0.92fr 52px 1fr', gap: 0, alignItems: 'stretch', flex: 1, minHeight: 0 }}>
            {/* sources */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, minHeight: 0 }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>sources · data in</WT>
              {sources.map((s, i) => <Conn key={i} mono={s[0]} name={s[1]} sub={s[2]} status={s[3]} dir={s[4]} />)}
            </div>
            {/* arrows in */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, color: 'var(--ui-ink-faint)' }}>
              <WT size={9} mono color="ai" style={{ textTransform: 'uppercase', letterSpacing: 1, transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}>ingest</WT>
              <div style={{ fontSize: 18, lineHeight: 1, color: 'var(--ui-ai)' }}>→</div>
            </div>
            {/* core */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 0 }}>
              <WBox seed="core" style={{ padding: 16, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--ui-ai)', color: 'var(--ui-on-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>✦</span>
                <WH size={16}>CxAI core</WH>
                <WT size={11} color="ink-soft" style={{ lineHeight: 1.4 }}>Grounded project knowledge graph — every event normalized, linked to assets, cited.</WT>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <IChip tone="ok">SSO · Azure AD</IChip>
                  <IChip tone="ok">SOC 2</IChip>
                </div>
                <div style={{ width: '100%', borderTop: '1px dashed var(--ui-ai-line)', paddingTop: 8, marginTop: 2, display: 'flex', justifyContent: 'space-around' }}>
                  <div><WH size={16}>1.2k</WH><WT size={9.5} color="ink-soft">events / day</WT></div>
                  <div><WH size={16}>14</WH><WT size={9.5} color="ink-soft">systems</WT></div>
                </div>
              </WBox>
            </div>
            {/* arrows out */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, color: 'var(--ui-ink-faint)' }}>
              <WT size={9} mono color="primary" style={{ textTransform: 'uppercase', letterSpacing: 1, transform: 'rotate(-90deg)', whiteSpace: 'nowrap' }}>act</WT>
              <div style={{ fontSize: 18, lineHeight: 1, color: 'var(--ui-primary)' }}>→</div>
            </div>
            {/* actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, minHeight: 0, overflow: 'hidden' }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>actions · data out</WT>
              {actions.map((s, i) => <Conn key={i} mono={s[0]} name={s[1]} sub={s[2]} status={s[3]} dir={s[4]} />)}
            </div>
          </div>

          {/* routing rules */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 7 }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>notification routing · event → channel</WT>
              <span style={{ flex: 1, height: 1, background: 'var(--ui-line)' }} />
              <WAI compact>you set the rules · AI sends within them</WAI>
            </div>
            <WBox seed="rules" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1.4fr 1.1fr', gap: 0, background: 'var(--ui-panel-3)', padding: '7px 12px' }}>
                {['Event', 'Condition', 'Channels', 'Recipients'].map((h, i) => (
                  <WT key={i} size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>{h}</WT>
                ))}
              </div>
              {rules.map(([ev, cond, chans, rec, tone], i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1.4fr 1.1fr', gap: 0, alignItems: 'center', padding: '8px 12px', borderTop: '1px solid var(--ui-line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${tone})`, flexShrink: 0 }} />
                    <WT size={11.5} weight={600}>{ev}</WT>
                  </div>
                  <WT size={11} mono color="ink-soft">{cond}</WT>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    {chans.map((c, j) => <Ch key={j} name={c} tone={tone} />)}
                  </div>
                  <WT size={11} color="ink-soft">{rec}</WT>
                </div>
              ))}
            </WBox>
          </div>
        </div>
      </div>
      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 158 }}>
        connectors are real integration targets — auth &amp; scopes per customer’s stack.
      </WNote>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 2 · CROSS-DISCIPLINE COORDINATION
// ════════════════════════════════════════════════════════════════════════════
function AICrossDisciplineFlow() {
  const lanes = [
    ['E', 'ready · waiting on others', 'ok'],
    ['M', 'CHW valve cx in progress', 'warn'],
    ['C', 'BMS points 80%', 'warn'],
    ['F', 'clear', 'ok'],
  ];
  const thread = [
    { who: 'CxAI', disc: null, ch: 'system', tone: 'ai', t: 'T-0', sys: true,
      msg: 'Dependency detected — UPS-2A L4 is blocked by 2 cross-trade items: Controls BMS points + Mechanical CHW valve cx. Thu witness slot at risk.' },
    { who: 'J. Mercer · CxA', disc: 'E', ch: 'Teams', t: '09:12', tone: 'E',
      msg: 'Need the BMS integration points and the CHW valve commissioned before Thursday’s UPS witness. Who can confirm timing?' },
    { who: 'CxAI', disc: null, ch: 'system', tone: 'ai', t: '09:12', routed: true,
      msg: 'Controls vendor isn’t on Teams — routed your ask to them by SMS, and opened a formal Procore RFI to Mechanical. Tracking both.' },
    { who: 'D. Park · Controls', disc: 'C', ch: 'SMS', t: '10:48', tone: 'C',
      msg: 'BMS points wrapped by EOD tomorrow (Tue). Will ping when mapped + alarmed.' },
    { who: 'R. Salas · Mechanical', disc: 'M', ch: 'Procore RFI #318', t: '13:30', tone: 'M',
      msg: 'CHW valve cx scheduled Wed AM. Will confirm balanced before noon.' },
    { who: 'CxAI', disc: null, ch: 'system', tone: 'ai', t: '13:31', summary: true,
      msg: 'Proposed sequence: Controls Tue PM → Mechanical Wed AM → UPS-2A L4 Thu 08:00 (slot held). Pushed to P6; all parties notified on their channel.' },
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Coordination']} role="CxA">
        <WConsole cells={[
          { tone: 'warn', label: 'blocked test', value: 'UPS-2A' },
          { tone: 'ai', label: 'trades', value: '3' },
          { tone: 'ok', label: 'channels', value: 'Teams · SMS · Procore' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Coordination" items={INTEG_NAV} />

        {/* constraint + lanes */}
        <div style={{ width: 256, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
          <WBox seed="constraint" style={{ padding: 12, borderColor: 'var(--ui-warn-line)', background: 'var(--ui-warn-soft)' }}>
            <WT size={10.5} mono color="warn" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>blocking constraint</WT>
            <WT size={13} weight={600} style={{ marginTop: 4 }}>UPS-2A · L4 functional</WT>
            <WT size={11} color="ink-soft" style={{ marginTop: 4, lineHeight: 1.4 }}>Witness held for Thu 08:00. Cannot start until 2 cross-trade items clear.</WT>
          </WBox>

          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>discipline status</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {lanes.map(([k, st, tone], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 9px', borderRadius: 7, background: 'var(--ui-panel)', border: `1px solid var(--ui-${tone}-line)` }}>
                  <Disc k={k} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <WT size={11.5} weight={600}>{DISC[k][1]}</WT>
                    <WT size={10} color={tone === 'warn' ? 'warn' : 'ok'} style={{ marginTop: 1 }}>{st}</WT>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: 1 }} />
          <WBox seed="legend" style={{ padding: 10, borderStyle: 'dashed' }}>
            <WT size={10} color="ink-soft" style={{ lineHeight: 1.45 }}>One thread — three tools. AI translates between formal RFIs, Teams chat and field SMS so no one leaves their workflow.</WT>
          </WBox>
        </div>

        {/* unified thread */}
        <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <WH size={17}>Coordination thread · UPS-2A dependency</WH>
            <div style={{ display: 'flex', gap: 6 }}>
              <Ch name="Teams" tone="primary" /><Ch name="SMS" tone="ai" /><Ch name="Procore" tone="ok" />
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden' }}>
            {thread.map((m, i) => {
              const ai = m.tone === 'ai';
              return (
                <div key={i} style={{ display: 'flex', gap: 10 }}>
                  {ai
                    ? <span style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, background: 'var(--ui-ai-soft)', border: '1px solid var(--ui-ai-line)', color: 'var(--ui-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>✦</span>
                    : <Disc k={m.disc} size={22} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                      <WT size={11.5} weight={600} color={ai ? 'ai' : 'ink'}>{m.who}</WT>
                      {!m.sys ? <Ch name={m.ch} tone={ai ? 'ai' : (m.tone === 'E' ? 'primary' : m.tone === 'M' ? 'ok' : 'ai')} /> : null}
                      {m.routed ? <IChip tone="ai">auto-routed</IChip> : null}
                      {m.summary ? <IChip tone="ok">resolution</IChip> : null}
                      <WT size={9.5} mono color="ink-faint" style={{ marginLeft: 'auto' }}>{m.t}</WT>
                    </div>
                    <WBox seed={`m${i}`} style={{
                      padding: '9px 11px',
                      borderColor: ai ? 'var(--ui-ai-line)' : 'var(--ui-line)',
                      background: ai ? 'var(--ui-ai-soft)' : 'var(--ui-panel)',
                    }}>
                      <WT size={11.5} color="ink" style={{ lineHeight: 1.45 }}>{m.msg}</WT>
                    </WBox>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI coordination panel */}
        <div style={{ width: 286, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>what CxAI did</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                'Detected the dependency from test links + P6',
                'Identified the 2 blocking trades',
                'Routed each to its own channel (SMS · Procore)',
                'Tracked both balls-in-court',
                'Proposed a resolution sequence',
                'Pushed the resequence to Primavera P6',
              ].map((t, i, arr) => (
                <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ width: 13, height: 13, borderRadius: 999, background: 'var(--ui-ai-soft)', border: '1.3px solid var(--ui-ai-line)', color: 'var(--ui-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>✦</span>
                    {i < arr.length - 1 ? <span style={{ flex: 1, width: 1.5, background: 'var(--ui-line)', minHeight: 13 }} /> : null}
                  </div>
                  <WT size={11} style={{ paddingBottom: 9, flex: 1, lineHeight: 1.35 }}>{t}</WT>
                </div>
              ))}
            </div>
          </div>

          <WBox seed="impact" style={{ padding: 11, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>impact</WT>
            <WT size={12} weight={600} style={{ marginTop: 3 }}>Thursday witness slot held — no resequence cascade.</WT>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 5 }}>
              <WH size={22} style={{ color: 'var(--ui-ok)' }}>~4 days</WH>
              <WT size={11} color="ink-soft">slip avoided</WT>
            </div>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 3 · WITNESS & WORKFORCE DISPATCH
// ════════════════════════════════════════════════════════════════════════════
function AIWorkforceDispatch() {
  const upcoming = [
    ['Thu', 'PDU-04/05/06 · L4 witness', 'batched', 'ai', true],
    ['Fri', 'UPS-2A · L4 functional', 'ready', 'ok', false],
    ['Mon', 'CRAH-12 · L4 performance', 'prereq open', 'warn', false],
    ['Tue', 'GEN-2 · L4 load test', 'ready', 'ok', false],
  ];
  const roster = [
    ['JM', 'J. Mercer', 'CxA · you', 'Teams', 'confirmed', 'ok'],
    ['OR', 'L. Okafor', "Owner's rep", 'Email', 'confirmed', 'ok'],
    ['PC', 'PowerCo tech', 'Electrical vendor', 'SMS', 'confirmed', 'ok'],
    ['MC', 'MechCo tech', 'Mechanical', 'Teams', 'pending', 'warn'],
    ['CV', 'Controls vendor', 'BMS integration', 'SMS', 'declined → rescheduling', 'warn'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Dispatch']} role="CxA">
        <WConsole cells={[
          { tone: 'ai', label: 'witnessed tests', value: '6 / wk' },
          { tone: 'ok', label: 'WFM', value: 'synced' },
          { tone: 'ok', label: 'truck-rolls', value: '6 → 2' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Dispatch" items={INTEG_NAV} />

        {/* upcoming witnessed tests */}
        <div style={{ width: 268, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden' }}>
          <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>next week · witnessed tests</WT>
          {upcoming.map(([day, name, st, tone, active], i) => (
            <WBox key={i} seed={`up${i}`} style={{ padding: '10px 11px', borderColor: active ? 'var(--ui-primary-line)' : 'var(--ui-line)', background: active ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WStamp k="" v={day} />
                <WT size={12} weight={600} style={{ flex: 1 }}>{name}</WT>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <WPill tone={tone} size="sm" seed={`u${i}`}>{st}</WPill>
                {active ? <WT size={10} color="ink-soft">3 PDUs · 1 visit</WT> : null}
              </div>
            </WBox>
          ))}
          <div style={{ flex: 1 }} />
          <WBox seed="wfm" style={{ padding: 11, borderColor: 'var(--ui-ai-line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={11} weight={600}>AI batched 6 → 2 visits</WT>
            </div>
            <WT size={10.5} color="ink-soft" style={{ marginTop: 3 }}>Grouped all PDU witnesses into one vendor trip — read from P6 readiness.</WT>
          </WBox>
        </div>

        {/* dispatch roster */}
        <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WH size={18}>Thu · PDU-04/05/06 L4 witness</WH>
                <WPill tone="ai" filled seed="bt">batched · 1 visit</WPill>
              </div>
              <WT size={11.5} color="ink-soft" style={{ marginTop: 3 }}>5 attendees needed on site simultaneously · AI assembling the right people on the right channel</WT>
            </div>
            <WBtn variant="outline" tone="ink-soft" size="sm">Re-notify pending</WBtn>
          </div>

          <WBox seed="roster" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.1fr 0.8fr 1.1fr', gap: 0, background: 'var(--ui-panel-3)', padding: '8px 14px' }}>
              {['Attendee', 'Role', 'Notified via', 'Status'].map((h, i) => (
                <WT key={i} size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>{h}</WT>
              ))}
            </div>
            {roster.map(([init, name, role, ch, st, tone], i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.1fr 0.8fr 1.1fr', gap: 0, alignItems: 'center', padding: '10px 14px', borderTop: '1px solid var(--ui-line)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <WAvatar initials={init} size={26} seed={init} />
                  <WT size={12.5} weight={600}>{name}</WT>
                </div>
                <WT size={11.5} color="ink-soft">{role}</WT>
                <div><Ch name={ch} tone={ch === 'SMS' ? 'ai' : ch === 'Teams' ? 'primary' : 'ink-soft'} /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 4, background: `var(--ui-${tone})`, flexShrink: 0 }} />
                  <WT size={11.5} color={tone === 'ok' ? 'ok' : 'warn'} weight={500}>{st}</WT>
                </div>
              </div>
            ))}
          </WBox>

          {/* AI reschedule note */}
          <WBox seed="resched" style={{ padding: 12, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={12.5} weight={600}>Controls vendor declined Thu — CxAI is recovering</WT>
            </div>
            <WT size={11.5} color="ink-soft" style={{ lineHeight: 1.45 }}>
              Found their next on-site window (Fri AM), checked it against the held witness slots and PDU readiness, and proposed moving the batch to <b style={{ color: 'var(--ui-ink)' }}>Fri 09:00</b> — keeps the single-visit batch intact. Draft reschedule sent to all 5 via their channels, pending your OK.
            </WT>
            <div style={{ display: 'flex', gap: 8, marginTop: 9 }}>
              <WBtn tone="ai" size="sm">Approve reschedule</WBtn>
              <WBtn variant="outline" tone="ink-soft" size="sm">Keep Thu, drop batch</WBtn>
            </div>
          </WBox>
        </div>

        {/* WFM integration + ROI */}
        <div style={{ width: 286, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>workforce mgmt · synced</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <Conn mono="As" name="Assignar" sub="dispatch · crew scheduling" status="ok" dir="⇅" />
              <Conn mono="Rx" name="Rhumbix" sub="field time tracking · T&amp;M" status="ok" dir="→" />
              <Conn mono="P6" name="Primavera P6" sub="test readiness dates" status="ok" dir="→" />
            </div>
          </div>

          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>this week</WT>
            <div style={{ display: 'flex', gap: 10 }}>
              <WBox seed="wd" style={{ padding: 10, flex: 1 }}>
                <WT size={10} color="ink-soft">witness days</WT>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <WT size={13} color="ink-faint" style={{ textDecoration: 'line-through' }}>18</WT>
                  <WH size={22} style={{ color: 'var(--ui-ok)' }}>11</WH>
                </div>
              </WBox>
              <WBox seed="tr" style={{ padding: 10, flex: 1 }}>
                <WT size={10} color="ink-soft">truck-rolls</WT>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <WT size={13} color="ink-faint" style={{ textDecoration: 'line-through' }}>6</WT>
                  <WH size={22} style={{ color: 'var(--ui-ok)' }}>2</WH>
                </div>
              </WBox>
            </div>
          </div>

          <div style={{ flex: 1 }} />
          <WBox seed="disproi" style={{ padding: 12, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>est. impact / wk</WT>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
              <WH size={26} style={{ color: 'var(--ui-ok)' }}>~$214k</WH>
              <WT size={11} color="ink-soft">+ 4 days recovered</WT>
            </div>
            <WT size={10.5} color="ink-soft" style={{ marginTop: 4 }}>Fewer mobilizations · no idle witness time · zero double-booking.</WT>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

Object.assign(window, { AIIntegrationFabric, AICrossDisciplineFlow, AIWorkforceDispatch });
