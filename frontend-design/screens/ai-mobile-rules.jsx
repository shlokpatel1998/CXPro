/* screens/ai-mobile-rules.jsx — comms-layer detail views:
   AIRulesEditor   — editable alert / escalation rule builder
   AIFieldMobile   — the SMS / WhatsApp side as the trade crew sees it
   Matches the low-fi wireframe kit. Metrics illustrative. */

const COMMS_NAV = [
  '§ project', 'Dashboard', 'Schedule', 'Team',
  '§ work', 'Assets', 'Checklists', 'Tests', 'Issues',
  '§ cxai', 'Operating model', 'Agents', 'IST live', 'Closeout',
  '§ connect', 'Integrations', 'Coordination', 'Dispatch', 'Alerts', 'Field app',
  '§ knowledge', 'Documents', 'Reports', 'Audit log',
];

function MChip({ children, tone = 'ok' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 6px', borderRadius: 4,
      background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, border: `1px solid var(--ui-${tone}-line)`,
      fontFamily: 'Geist Mono, ui-monospace, monospace', fontSize: 9.5, fontWeight: 500, letterSpacing: 0.2,
      lineHeight: 1.3, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

// channel chip (selectable look)
function ChanChip({ name, on = true, tone = 'primary' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6,
      border: `1px solid ${on ? `var(--ui-${tone}-line)` : 'var(--ui-line)'}`,
      background: on ? `var(--ui-${tone}-soft)` : 'var(--ui-panel-2)',
      color: on ? `var(--ui-${tone})` : 'var(--ui-ink-faint)',
      fontFamily: 'Geist, sans-serif', fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: 3, background: on ? `var(--ui-${tone})` : 'var(--ui-line-strong)' }} />{name}
    </span>
  );
}

// pseudo-select (wireframe dropdown)
function Field({ label, value, w }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: w }}>
      {label ? <WT size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</WT> : null}
      <WWell style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px' }}>
        <WT size={12} weight={500}>{value}</WT>
        <WT size={10} color="ink-faint">▾</WT>
      </WWell>
    </div>
  );
}

function Toggle({ on = true }) {
  return (
    <span style={{
      width: 30, height: 18, borderRadius: 999, flexShrink: 0,
      background: on ? 'var(--ui-ok)' : 'var(--ui-line-strong)', position: 'relative', display: 'inline-block',
    }}>
      <span style={{ position: 'absolute', top: 2, left: on ? 14 : 2, width: 14, height: 14, borderRadius: 999, background: '#fff', transition: 'left 120ms' }} />
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 1 · ALERTS & ESCALATION RULE EDITOR
// ════════════════════════════════════════════════════════════════════════════
function AIRulesEditor() {
  const rules = [
    ['Critical alarm · IST', true, 'warn'],
    ['Daily report', true, 'primary'],
    ['Issue assigned', true, 'primary'],
    ['SLA breach → escalate', true, 'warn', true],
    ['Witness needed', true, 'ai'],
    ['Test failed', true, 'warn'],
    ['Submittal returned', false, 'ink-faint'],
  ];
  const ladder = [
    ['immediately', 'Notify responsible sub', ['Teams DM', 'Email'], 'primary'],
    ['+ 24 h · no ack', 'Notify discipline lead', ['SMS', 'Teams'], 'ai'],
    ['+ 48 h · no ack', 'Notify PM + CxA lead', ['SMS', 'Phone call'], 'warn'],
    ['+ 72 h', 'Flag owner dashboard + daily report', ['Power BI', 'Email'], 'warn'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Alerts']} role="Admin">
        <WConsole cells={[
          { tone: 'ok', label: 'active rules', value: '6' },
          { tone: 'ai', label: 'fired today', value: '37' },
          { tone: 'ok', label: 'acked', value: '92%' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Alerts" items={COMMS_NAV} />

        {/* rule list */}
        <div style={{ width: 252, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>alert rules</WT>
            <WBtn tone="primary" size="sm" variant="outline">+ new</WBtn>
          </div>
          {rules.map(([name, on, tone, sel], i) => (
            <WBox key={i} seed={`rl${i}`} style={{ padding: '9px 11px', borderColor: sel ? 'var(--ui-primary-line)' : 'var(--ui-line)', background: sel ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${tone})`, flexShrink: 0 }} />
                <WT size={12} weight={600} style={{ flex: 1, opacity: on ? 1 : 0.5 }}>{name}</WT>
                <Toggle on={on} />
              </div>
            </WBox>
          ))}
          <div style={{ flex: 1 }} />
          <WBox seed="quiet" style={{ padding: 10, borderStyle: 'dashed' }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>global guardrails</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
              <WT size={10.5} color="ink-soft">· Quiet hours 8pm–6am (queue non-critical)</WT>
              <WT size={10.5} color="ink-soft">· On-call rotation · weekly</WT>
              <WT size={10.5} color="ink-soft">· Dedupe identical within 4 h</WT>
            </div>
          </WBox>
        </div>

        {/* editor */}
        <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WH size={18}>SLA breach → escalate</WH>
                <WPill tone="ok" size="sm" seed="onn">enabled</WPill>
              </div>
              <WT size={11.5} color="ink-soft" style={{ marginTop: 3 }}>When a ball-in-court goes stale, walk it up the chain until someone acknowledges.</WT>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <WBtn variant="outline" tone="ink-soft" size="sm">Duplicate</WBtn>
              <WBtn tone="primary" size="sm">Save rule</WBtn>
            </div>
          </div>

          {/* trigger + condition */}
          <WBox seed="trigger" style={{ padding: 13 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <Field label="when (trigger)" value="Issue ball-in-court stuck" w={220} />
              <WT size={11} mono color="ink-faint" style={{ paddingBottom: 8 }}>and</WT>
              <Field label="condition" value="no ack ≥ 5 days" w={150} />
              <WT size={11} mono color="ink-faint" style={{ paddingBottom: 8 }}>and</WT>
              <Field label="" value="severity ≥ major" w={150} />
              <WBtn variant="ghost" tone="primary" size="sm" style={{ marginBottom: 2 }}>+ condition</WBtn>
            </div>
          </WBox>

          {/* escalation ladder — the star */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>escalation ladder</WT>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {ladder.map(([when, who, chans, tone], i, arr) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ width: 24, height: 24, borderRadius: 999, flexShrink: 0, background: `var(--ui-${tone}-soft)`, border: `1.5px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 11, fontWeight: 600 }}>{i + 1}</span>
                    {i < arr.length - 1 ? <span style={{ flex: 1, width: 2, background: `var(--ui-${tone}-line)`, minHeight: 14 }} /> : null}
                  </div>
                  <WBox seed={`lad${i}`} style={{ padding: '10px 13px', marginBottom: 10, flex: 1, display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 120, flexShrink: 0 }}>
                      <MChip tone={tone === 'ink-faint' ? 'ok' : tone}>{when}</MChip>
                    </div>
                    <WT size={12.5} weight={600} style={{ flex: 1 }}>{who}</WT>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {chans.map((c, j) => <ChanChip key={j} name={c} tone={c === 'SMS' || c === 'Phone call' ? 'ai' : 'primary'} />)}
                    </div>
                  </WBox>
                </div>
              ))}
              <WBtn variant="ghost" tone="primary" size="sm" style={{ alignSelf: 'flex-start', marginLeft: 36 }}>+ add escalation step</WBtn>
            </div>
          </div>
        </div>

        {/* live preview */}
        <div style={{ width: 300, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>message preview</WT>

          {/* teams card */}
          <WBox seed="teamsprev" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '7px 11px', borderBottom: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', gap: 6, background: 'var(--ui-panel-3)' }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, background: '#4b53bc', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700 }}>T</span>
              <WT size={10.5} weight={600}>Teams · #cx-escalations</WT>
            </div>
            <div style={{ padding: 11 }}>
              <WT size={11.5} weight={600} color="warn">⚠ SLA breach — Issue #2461</WT>
              <WT size={11} color="ink-soft" style={{ marginTop: 4, lineHeight: 1.4 }}>“ATS-3 report unsigned” has had no acknowledgement for 5 days. Now escalated to <b style={{ color: 'var(--ui-ink)' }}>discipline lead</b>.</WT>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <WBtn tone="primary" size="sm">Acknowledge</WBtn>
                <WBtn variant="outline" tone="ink-soft" size="sm">Open issue</WBtn>
              </div>
            </div>
          </WBox>

          {/* sms preview */}
          <WBox seed="smsprev" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '7px 11px', borderBottom: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', gap: 6, background: 'var(--ui-panel-3)' }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--ui-ai)', color: 'var(--ui-on-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700 }}>✉</span>
              <WT size={10.5} weight={600}>SMS · to lead</WT>
            </div>
            <div style={{ padding: 11 }}>
              <div style={{ background: 'var(--ui-panel-3)', borderRadius: 12, borderTopLeftRadius: 3, padding: '8px 10px', maxWidth: '92%' }}>
                <WT size={11} color="ink" style={{ lineHeight: 1.4 }}>Cx Pro: SLA breach on #2461 (ATS-3 report unsigned, 5d no ack). Reply A to acknowledge or call lead. cxpro.io/i/2461</WT>
              </div>
            </div>
          </WBox>

          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>recent fires</WT>
            {[['#2461 · escalated to step 2', '3 h ago'], ['#2402 · acked at step 1', 'yest.'], ['#2388 · acked at step 1', '2 d ago']].map(([t, w], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px dashed var(--ui-line)' }}>
                <WT size={11} color="ink-soft">{t}</WT><WT size={10} mono color="ink-faint">{w}</WT>
              </div>
            ))}
          </div>
          <WBtn tone="ai" size="sm" block icon={<span>✦</span>}>Send a test alert</WBtn>
        </div>
      </div>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 2 · FIELD-MOBILE COMPANION (SMS / WhatsApp as the crew sees it)
// ════════════════════════════════════════════════════════════════════════════
function Phone({ channel, mono, monoBg, title, sub, children }) {
  return (
    <div style={{ width: 286, height: 588, borderRadius: 34, background: 'var(--ui-panel)', border: '2.5px solid var(--ui-line-strong)', boxShadow: 'var(--ui-shadow)', display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>
      {/* status bar */}
      <div style={{ height: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', flexShrink: 0 }}>
        <WT size={10.5} mono weight={600}>9:41</WT>
        <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
          <span style={{ width: 14, height: 8, border: '1px solid var(--ui-ink-soft)', borderRadius: 2 }} />
        </div>
      </div>
      {/* app header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', flexShrink: 0 }}>
        <span style={{ width: 30, height: 30, borderRadius: 8, background: monoBg, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{mono}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <WT size={12.5} weight={600}>{title}</WT>
          <WT size={9.5} color="ink-faint">{sub}</WT>
        </div>
        <WT size={9} mono color="ink-faint" style={{ textTransform: 'uppercase' }}>{channel}</WT>
      </div>
      {/* messages */}
      <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden', background: 'var(--ui-bg)' }}>
        {children}
      </div>
      {/* input bar */}
      <div style={{ padding: '8px 12px', borderTop: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, background: 'var(--ui-panel)' }}>
        <WWell style={{ flex: 1, padding: '7px 11px' }}><WT size={11} color="ink-faint">Message…</WT></WWell>
        <span style={{ width: 28, height: 28, borderRadius: 999, background: monoBg, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>↑</span>
      </div>
    </div>
  );
}

function Bubble({ side = 'in', children, ai, time, tone = 'primary', photo }) {
  const out = side === 'out';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: out ? 'flex-end' : 'flex-start', gap: 2 }}>
      {ai ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 2 }}>
          <span style={{ fontSize: 9, color: 'var(--ui-ai)' }}>✦</span>
          <WT size={9} mono color="ai" style={{ letterSpacing: 0.4 }}>via Cx Pro</WT>
        </div>
      ) : null}
      <div style={{
        maxWidth: '84%', padding: '8px 11px', borderRadius: 14,
        borderTopLeftRadius: out ? 14 : 4, borderTopRightRadius: out ? 4 : 14,
        background: out ? `var(--ui-${tone}-soft)` : 'var(--ui-panel)',
        border: `1px solid ${out ? `var(--ui-${tone}-line)` : 'var(--ui-line)'}`,
      }}>
        {photo ? (
          <div style={{ width: '100%', height: 78, borderRadius: 8, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', marginBottom: 6, position: 'relative', overflow: 'hidden' }}>
            <div className="wk-blueprint" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />
            <span style={{ position: 'absolute', top: 22, left: 30, width: 36, height: 26, border: '1.5px dashed var(--ui-warn)', borderRadius: 3 }} />
            <WT size={8.5} mono color="ink-faint" style={{ position: 'absolute', bottom: 4, left: 8 }}>CRAH-12 · drain</WT>
          </div>
        ) : null}
        <WT size={11.5} color="ink" style={{ lineHeight: 1.4 }}>{children}</WT>
      </div>
      {time ? <WT size={8.5} mono color="ink-faint" style={{ margin: '0 4px' }}>{time}</WT> : null}
    </div>
  );
}

function AIFieldMobile() {
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Field app']} role="CxA">
        <WConsole cells={[
          { tone: 'ok', label: 'trades reached', value: 'no app' },
          { tone: 'ai', label: 'reply rate', value: '94%' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Field app" items={COMMS_NAV} />

        <div style={{ flex: 1, padding: 22, display: 'flex', gap: 22, minWidth: 0, overflow: 'hidden' }}>
          {/* explainer */}
          <div style={{ width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <WSectionLabel tone="ai" dot>field companion</WSectionLabel>
              <WBrandHeading size={30} style={{ marginTop: 10 }}>Meet the crew <em>where they already are.</em></WBrandHeading>
              <WT size={12.5} color="ink-soft" style={{ marginTop: 9, lineHeight: 1.5 }}>
                Trade techs and vendors won’t install another portal. CxAI reaches them over the channels they already use — plain SMS and WhatsApp — and turns their replies into structured records. No login, no training.
              </WT>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {[
                ['Confirm by reply', 'Witness invites, reminders & reschedules — one-tap “C to confirm.”'],
                ['Capture from the field', 'A photo + voice note becomes a classified, routed issue automatically.'],
                ['AI is the bridge', 'It translates between formal RFIs, Teams and field texts — everyone stays in their lane.'],
              ].map(([t, d], i) => (
                <WBox key={i} seed={`ex${i}`} style={{ padding: 11 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <WIcon glyph="✦" color="ai" />
                    <WT size={12.5} weight={600}>{t}</WT>
                  </div>
                  <WT size={11} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.35 }}>{d}</WT>
                </WBox>
              ))}
            </div>

            <div style={{ flex: 1 }} />
            <WBox seed="adopt" style={{ padding: 12, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
              <div style={{ display: 'flex', gap: 18 }}>
                <div><WH size={22} style={{ color: 'var(--ui-ok)' }}>0</WH><WT size={10} color="ink-soft">apps to install</WT></div>
                <div><WH size={22} style={{ color: 'var(--ui-ok)' }}>94%</WH><WT size={10} color="ink-soft">reply rate</WT></div>
                <div><WH size={22} style={{ color: 'var(--ui-ok)' }}>min</WH><WT size={10} color="ink-soft">to onboard a sub</WT></div>
              </div>
            </WBox>
          </div>

          {/* phones */}
          <div style={{ flex: 1, display: 'flex', gap: 22, justifyContent: 'center', alignItems: 'flex-start', overflow: 'hidden' }}>
            {/* SMS witness dispatch */}
            <Phone channel="SMS" mono="✉" monoBg="var(--ui-ai)" title="Cx Pro (auto)" sub="+1 (518) 555-0142">
              <Bubble side="in" ai time="Mon 2:14 PM">Hi Marcus — PDU-04/05/06 <b>L4 witness</b> is set for <b>Thu Jun 11, 9:00 AM</b>, Hall A (dock B). You’re needed for the electrical portion. Reply <b>C</b> to confirm, <b>R</b> to reschedule.</Bubble>
              <Bubble side="out" tone="primary" time="2:16 PM">C</Bubble>
              <Bubble side="in" ai time="2:16 PM">Confirmed ✓ Calendar invite + gate pass sent. Reminder Wed 4 PM.</Bubble>
              <Bubble side="in" ai time="Wed 9:02 AM">Update — controls vendor moved, so your batch shifts to <b>Fri Jun 12, 9:00 AM</b>, same place. Reply <b>C</b> to confirm.</Bubble>
              <Bubble side="out" tone="primary" time="9:05 AM">C 👍</Bubble>
            </Phone>

            {/* WhatsApp coordination + capture */}
            <Phone channel="WhatsApp" mono="W" monoBg="#1a8754" title="Hall A · Mechanical" sub="R. Salas · MechCo">
              <Bubble side="in" ai time="9:30 AM">From <b>J. Mercer (CxA)</b>: the CHW valve for the UPS-room CRAH needs cx before Thu’s UPS test. Can you confirm timing?</Bubble>
              <Bubble side="out" tone="ok" time="9:41 AM">Wed AM. Will send a photo once it’s balanced.</Bubble>
              <Bubble side="out" tone="ok" time="Wed 11:20 AM" photo>Valve cx done, balanced ✅</Bubble>
              <Bubble side="in" ai time="11:21 AM">Logged to <b>Procore RFI #318</b>, schedule updated, CxA notified. Thanks!</Bubble>
              <Bubble side="out" tone="ok" time="11:34 AM" photo>Also — CRAH-12 condensate drain isn’t trapped, water pooling.</Bubble>
              <Bubble side="in" ai time="11:34 AM">Captured as <b>Issue #2471</b> · Mechanical · major · routed to MechCo. Nice catch.</Bubble>
            </Phone>
          </div>
        </div>
      </div>
      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 150 }}>
        AI drafts every outbound message — CxA can require approval before sends to externals.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { AIRulesEditor, AIFieldMobile });
