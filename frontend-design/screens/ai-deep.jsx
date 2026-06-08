/* screens/ai-deep.jsx — deep CxAI workflow + agent views:
   IST Orchestrator (live integrated systems test copilot) ·
   Issue Resolution Workflow (punch lifecycle agent) ·
   Closeout / Turnover Agent (completeness + package assembly).
   Self-contained helpers. Metrics illustrative. */

const DEEP_NAV = [
  '§ project', 'Dashboard', 'Schedule', 'Team',
  '§ work', 'Assets', 'Checklists', 'Tests', 'Issues',
  '§ cxai', 'Operating model', 'Agents', 'IST live', 'Issues AI', 'Closeout',
  '§ knowledge', 'Documents', 'Reports', 'Audit log',
];

// small mono savings chip (local — no load-order dependency)
function SChip({ children, tone = 'ok' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 6px', borderRadius: 4,
      background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, border: `1px solid var(--ui-${tone}-line)`,
      fontFamily: 'Geist Mono, ui-monospace, monospace', fontSize: 9.5, fontWeight: 500, letterSpacing: 0.2,
      lineHeight: 1.3, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

// ── live telemetry trace with an acceptance band + limit line ───────────────
function TraceChart({ label, value, unit, points, limit, limitLabel, band, color = 'ok', status = 'ok', width = 250, height = 64 }) {
  const max = Math.max(...points, ...(band ? [band[1]] : []), ...(limit ? [limit] : []));
  const min = Math.min(...points, ...(band ? [band[0]] : []));
  const range = (max - min) || 1;
  const pad = 6;
  const y = (v) => height - pad - ((v - min) / range) * (height - pad * 2);
  const step = width / (points.length - 1);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${y(p).toFixed(1)}`).join(' ');
  const last = points[points.length - 1];
  return (
    <WBox seed={`tr${label}`} style={{ padding: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <WT size={10.5} mono color="ink-soft" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>{label}</WT>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <WT size={13} mono weight={600} color={status}>{value}</WT>
          <WT size={10} color="ink-faint">{unit}</WT>
          <WLiveDot tone={status} size={5} />
        </div>
      </div>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', width: '100%' }}>
        {band ? (
          <rect x="0" y={y(band[1])} width={width} height={Math.max(0, y(band[0]) - y(band[1]))}
            fill={`var(--ui-${color}-soft)`} opacity="0.7" />
        ) : null}
        {limit != null ? (
          <g>
            <line x1="0" y1={y(limit)} x2={width} y2={y(limit)} stroke="var(--ui-warn)" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
          </g>
        ) : null}
        <path d={d} fill="none" stroke={`var(--ui-${status})`} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={(points.length - 1) * step} cy={y(last)} r="3" fill={`var(--ui-${status})`} />
      </svg>
      {limitLabel ? <WT size={9.5} color="warn" mono style={{ marginTop: 2 }}>— — {limitLabel}</WT> : null}
    </WBox>
  );
}

// vertical phase step (sequence)
function PhaseRow({ phase, name, t, status, last }) {
  const tone = status === 'done' ? 'ok' : status === 'run' ? 'ai' : 'ink-faint';
  const glyph = status === 'done' ? '✓' : status === 'run' ? '▶' : phase;
  return (
    <div style={{ display: 'flex', gap: 9, alignItems: 'stretch' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{
          width: 19, height: 19, borderRadius: 999, flexShrink: 0,
          background: status === 'run' ? 'var(--ui-ai)' : `var(--ui-${tone}-soft)`,
          color: status === 'run' ? 'var(--ui-on-ai)' : `var(--ui-${tone})`,
          border: `1.4px solid var(--ui-${tone}-line, var(--ui-line))`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9.5, fontWeight: 600, fontFamily: 'Geist Mono, monospace',
        }}>{glyph}</span>
        {!last ? <span style={{ flex: 1, width: 1.5, background: status === 'done' ? 'var(--ui-ok-line)' : 'var(--ui-line)', minHeight: 8 }} /> : null}
      </div>
      <div style={{ paddingBottom: last ? 0 : 11, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <WT size={12} weight={status === 'queue' ? 400 : 600} color={status === 'queue' ? 'ink-soft' : 'ink'}>{name}</WT>
          {status === 'run' ? <WLiveDot tone="ai" size={5} /> : null}
        </div>
        <WT size={10} color="ink-faint" mono>{t}</WT>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 1 · IST ORCHESTRATOR — live integrated systems test
// ════════════════════════════════════════════════════════════════════════════
function AIISTOrchestrator() {
  const criteria = [
    ['UPS carried critical load — 0 dropouts', 'ok', '0 / 0'],
    ['Bus transfer time < 10 ms', 'ok', '8.4 ms'],
    ['Generator online & synced < 10 s', 'ok', '7.2 s'],
    ['Cold-aisle ≤ 80°F through ride-through', 'warn', '78.9°F ↑'],
    ['BMS load-shed sequence in order', 'ok', '12 / 12'],
    ['No critical alarms (advisories ok)', 'warn', '1 advisory'],
  ];
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · IST live']} role="CxA">
        <WConsole cells={[
          { tone: 'warn', label: 'IST', value: 'LIVE' },
          { tone: 'ai', label: 'phase', value: '3/7' },
          { tone: 'ok', label: 'criteria', value: '4✓ 2⚠' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="IST live" items={DEEP_NAV} />

        {/* sequence + pre-flight */}
        <div style={{ width: 268, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
          <WBox seed="preflight" style={{ padding: 11, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WIcon glyph="✦" color="ok" />
              <WT size={11.5} weight={600}>Pre-flight cleared</WT>
            </div>
            <WT size={10.5} color="ink-soft" style={{ marginTop: 4 }}>AI verified before start: 47/47 L4 prereqs signed · 6 witnesses confirmed · 2 blockers cleared.</WT>
          </WBox>

          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>IST sequence · Hall A · Tier III</WT>
            <PhaseRow phase={1} name="Steady-state baseline" t="T-0 · captured" status="done" />
            <PhaseRow phase={2} name="Utility failure (open main)" t="T+0:00" status="done" />
            <PhaseRow phase={3} name="Generator start & sync" t="T+0:07 · live" status="run" />
            <PhaseRow phase={4} name="Load transfer → gen bus" t="queued" status="queue" />
            <PhaseRow phase={5} name="Cooling ride-through (15 min)" t="queued" status="queue" />
            <PhaseRow phase={6} name="Return to utility" t="queued" status="queue" />
            <PhaseRow phase={7} name="Auto-compile IST report" t="queued" status="queue" last />
          </div>
        </div>

        {/* live telemetry */}
        <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <WH size={19}>Integrated Systems Test</WH>
              <WPill tone="warn" filled seed="liv"><WLiveDot tone="on-warn" size={5} /> live · T+04:18</WPill>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <WBtn variant="outline" tone="warn" size="sm">Abort sequence</WBtn>
              <WBtn variant="outline" tone="ink-soft" size="sm">Mark witness</WBtn>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <TraceChart label="UPS bus voltage" value="480.6" unit="V" status="ok" color="ok"
              band={[475, 485]} points={[480, 481, 479, 480, 481, 480, 480, 481]} />
            <TraceChart label="Generator frequency" value="60.02" unit="Hz" status="ok" color="ok"
              band={[59.5, 60.5]} points={[58.8, 59.4, 60.6, 60.2, 59.9, 60.05, 60.0, 60.02]} />
            <TraceChart label="Critical load" value="1.84" unit="MW" status="ok" color="primary"
              points={[1.82, 1.83, 1.85, 1.84, 1.83, 1.84, 1.85, 1.84]} />
            <TraceChart label="Cold-aisle temp · zone B" value="78.9" unit="°F" status="warn" color="ai"
              limit={80} limitLabel="80°F acceptance limit"
              points={[72, 73, 74.5, 75.8, 76.9, 77.6, 78.3, 78.9]} />
          </div>

          {/* AI live recommendation */}
          <WBox seed="airec" style={{ padding: 13, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={13} weight={600}>CxAI · live call</WT>
              <WPill tone="ai" size="sm" seed="hold">recommend: continue</WPill>
            </div>
            <WT size={12} color="ink-soft" style={{ lineHeight: 1.45 }}>
              All criteria green except <b style={{ color: 'var(--ui-ink)' }}>cold-aisle margin (1.1°F)</b>. Zone B rising 0.4°F/min — traced to CRAH-12 ramping behind the others. Modeled peak <b style={{ color: 'var(--ui-ink)' }}>79.6°F at T+09:00</b>, under the 80°F limit. Holding; CRAH-14 pre-staged as backstop. No abort warranted.
            </WT>
          </WBox>

          <WBox seed="istroi" style={{ padding: 11, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <WT size={12} color="ink-soft" style={{ maxWidth: 420 }}>Catching the drift live + pre-staging avoids a false abort. A failed IST = re-mob + reschedule.</WT>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ textAlign: 'right' }}><WT size={10} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>abort avoided ≈</WT><WH size={18} style={{ color: 'var(--ui-ok)' }}>2–4 weeks</WH></div>
            </div>
          </WBox>
        </div>

        {/* live criteria + deviations */}
        <div style={{ width: 312, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>acceptance criteria · auto-scored</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {criteria.map(([c, tone, v], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, background: 'var(--ui-panel)', border: `1px solid var(--ui-${tone}-line)` }}>
                  <span style={{ width: 15, height: 15, borderRadius: 999, flexShrink: 0, background: `var(--ui-${tone})`, color: `var(--ui-on-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>{tone === 'ok' ? '✓' : '!'}</span>
                  <WT size={11} style={{ flex: 1, lineHeight: 1.25 }}>{c}</WT>
                  <WT size={10.5} mono weight={600} color={tone}>{v}</WT>
                </div>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 0 }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>deviation feed</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {[
                ['warn', 'Cold-aisle B +0.4°F/min', 'CRAH-12 ramp lag · ETA limit 6m · pre-staged CRAH-14', 'T+04:02'],
                ['ok', 'Generator synced', '7.2 s — within 10 s criterion', 'T+00:07'],
                ['ok', 'Bus transfer clean', '8.4 ms — no load dropout', 'T+00:00'],
              ].map(([tone, t, d, when], i) => (
                <div key={i} style={{ display: 'flex', gap: 8, padding: '7px 9px', borderRadius: 6, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${tone})`, marginTop: 4, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <WT size={11.5} weight={600}>{t}</WT>
                    <WT size={10.5} color="ink-soft" style={{ marginTop: 1, lineHeight: 1.3 }}>{d}</WT>
                  </div>
                  <WT size={9.5} mono color="ink-faint">{when}</WT>
                </div>
              ))}
            </div>
          </div>

          <WBox seed="report" style={{ padding: 10, borderStyle: 'dashed' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={11.5} weight={600}>IST report drafting live</WT>
            </div>
            <WT size={10.5} color="ink-soft" style={{ marginTop: 3 }}>Every trace, score & witness stamp compiling into the signed IST package — ready at T+return.</WT>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 2 · ISSUE RESOLUTION WORKFLOW — punch lifecycle agent
// ════════════════════════════════════════════════════════════════════════════
function AIIssueFlow() {
  const stages = [
    ['Captured', 14, 'field photo / voice', 'ai'],
    ['Classified', 14, 'discipline · severity · asset', 'ai'],
    ['Routed', 31, 'ball-in-court assigned', 'primary'],
    ['In progress', 22, 'vendor working', 'primary'],
    ['Retest', 8, 'awaiting verification', 'ai'],
    ['Closed', 246, 'evidence-verified', 'ok'],
  ];
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Issues AI']} role="CxA">
        <WConsole cells={[
          { tone: 'ok', label: 'open', value: '89' },
          { tone: 'ai', label: 'auto-handled', value: '71%' },
          { tone: 'ok', label: 'dropped', value: '0' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Issues AI" items={DEEP_NAV} />

        {/* lifecycle pipeline */}
        <div style={{ width: 250, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden' }}>
          <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>punch lifecycle</WT>
          {stages.map(([name, n, d, tone], i) => (
            <div key={i} style={{ position: 'relative' }}>
              <WBox seed={`st${i}`} style={{ padding: '9px 11px', borderColor: i === 2 ? 'var(--ui-primary-line)' : 'var(--ui-line)', background: i === 2 ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: 7, height: 7, borderRadius: 2, background: `var(--ui-${tone})` }} />
                    <WT size={12.5} weight={600}>{name}</WT>
                  </div>
                  <WT size={14} mono weight={600} color={tone === 'primary' ? 'primary' : 'ink'}>{n}</WT>
                </div>
                <WT size={10} color="ink-faint" style={{ marginTop: 2, marginLeft: 14 }}>{d}</WT>
              </WBox>
              {i < stages.length - 1 ? <div style={{ textAlign: 'center', color: 'var(--ui-ink-faint)', fontSize: 10, lineHeight: '6px', height: 6 }}>↓</div> : null}
            </div>
          ))}
          <div style={{ flex: 1 }} />
          <WBox seed="sla" style={{ padding: 10, borderColor: 'var(--ui-warn-line)', background: 'var(--ui-warn-soft)' }}>
            <WT size={10.5} mono color="warn" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>2 breaching SLA</WT>
            <WT size={10.5} color="ink-soft" style={{ marginTop: 3 }}>AI auto-escalated to lead — ball stuck &gt; 5 days.</WT>
          </WBox>
        </div>

        {/* spotlight issue lifecycle */}
        <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WH size={18}>#2471 · CRAH-12 condensate drain not trapped</WH>
                <WPill tone="warn" seed="sev">major</WPill>
              </div>
              <WT size={11.5} color="ink-soft" style={{ marginTop: 3 }}>Captured 2 days ago · Hall A grid C4 · ball-in-court: MechCo</WT>
            </div>
            <WPill tone="primary" filled seed="pc">predicted close: Aug 9 · 2 d ahead of SLA</WPill>
          </div>

          {/* capture → classify */}
          <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.05fr', gap: 12 }}>
            <WBox seed="capture" style={{ padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <span style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--ui-ai)', color: 'var(--ui-on-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>1</span>
                <WT size={12} weight={600}>Field capture</WT>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ width: 74, height: 74, borderRadius: 6, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                  <div className="wk-blueprint" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />
                  <span style={{ position: 'absolute', top: 18, left: 14, width: 30, height: 22, border: '1.5px dashed var(--ui-warn)', borderRadius: 3 }} />
                  <WT size={9} mono color="ink-faint" style={{ position: 'absolute', bottom: 4 }}>photo</WT>
                </div>
                <div style={{ flex: 1 }}>
                  <WWell style={{ padding: '7px 9px' }}>
                    <WT size={11} color="ink-soft" style={{ lineHeight: 1.4, fontStyle: 'italic' }}>“CRAH twelve, the condensate line off the drain pan isn't trapped — water's pooling under the unit.”</WT>
                  </WWell>
                  <WT size={9.5} mono color="ink-faint" style={{ marginTop: 4 }}>voice → transcribed · J. Ortiz · mobile</WT>
                </div>
              </div>
            </WBox>

            <WBox seed="classify" style={{ padding: 12, borderColor: 'var(--ui-ai-line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <WIcon glyph="✦" color="ai" />
                <WT size={12} weight={600}>CxAI classified · 0.8 s</WT>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                {[
                  ['discipline', 'Mechanical'],
                  ['severity', 'Major'],
                  ['asset', 'CRAH-12'],
                  ['spec ref', '23 21 00 · 3.4'],
                  ['responsible', 'MechCo'],
                  ['duplicate?', 'no (≈ #2399 closed)'],
                ].map(([k, v], i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
                    <WT size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>{k}</WT>
                    <WT size={11.5} weight={600}>{v}</WT>
                  </div>
                ))}
              </div>
            </WBox>
          </div>

          {/* drafted RFI */}
          <WBox seed="rfi" style={{ padding: 12, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <WIcon glyph="✦" color="ai" />
                <WT size={12} weight={600}>Drafted deficiency notice → MechCo</WT>
                <WPill tone="ai" size="sm" seed="dr">draft · ready to send</WPill>
              </div>
              <WT size={10.5} color="ink-faint">grounded in spec 23 21 00</WT>
            </div>
            <WWell style={{ padding: '10px 12px', flex: 1 }}>
              <WT size={11.5} color="ink" style={{ lineHeight: 1.5 }}>
                <b>Deficiency #2471 — CRAH-12 condensate drain.</b> Drain line from the unit condensate pan is not trapped, allowing pooling at grid C4. Per spec §23 21 00, 3.4, all condensate drains require a trap sized to the unit static. <b>Requested:</b> install trap per detail M-512, re-test drainage, submit photo of corrected install. <b>Impact:</b> blocks Hall A mechanical L4 sign-off.
              </WT>
            </WWell>
            <div style={{ display: 'flex', gap: 8, marginTop: 9 }}>
              <WBtn tone="ai" size="sm">Send notice</WBtn>
              <WBtn variant="outline" tone="ink-soft" size="sm">Edit draft</WBtn>
              <div style={{ flex: 1 }} />
              <SChip>~45 min → 4 min / issue</SChip>
            </div>
          </WBox>
        </div>

        {/* agent log + closure */}
        <div style={{ width: 300, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>agent activity</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                ['ok', 'Transcribed voice note', '2 d ago'],
                ['ok', 'Classified + linked CRAH-12', '2 d ago'],
                ['ok', 'Matched spec §23 21 00', '2 d ago'],
                ['ok', 'Drafted notice, set SLA Aug 11', '2 d ago'],
                ['ai', 'Nudged MechCo — no ack', '1 d ago'],
                ['ok', 'MechCo acknowledged', '5 h ago'],
                ['ai', 'Predicted closure Aug 9', '5 h ago'],
              ].map(([tone, t, when], i, arr) => (
                <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ width: 13, height: 13, borderRadius: 999, background: `var(--ui-${tone}-soft)`, border: `1.3px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>{tone === 'ai' ? '✦' : '✓'}</span>
                    {i < arr.length - 1 ? <span style={{ flex: 1, width: 1.5, background: 'var(--ui-line)', minHeight: 14 }} /> : null}
                  </div>
                  <div style={{ paddingBottom: 9, flex: 1 }}>
                    <WT size={11} weight={500}>{t}</WT>
                    <WT size={9.5} mono color="ink-faint">{when}</WT>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <WBox seed="closure" style={{ padding: 11, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WIcon glyph="✦" color="ok" />
              <WT size={11.5} weight={600}>Closure verification</WT>
            </div>
            <WT size={10.5} color="ink-soft" style={{ marginTop: 4 }}>When MechCo's fix photo lands and the L4 drainage step re-passes, AI proposes closure with evidence attached — <b style={{ color: 'var(--ui-ink)' }}>you confirm.</b></WT>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// 3 · CLOSEOUT / TURNOVER AGENT — completeness + package assembly
// ════════════════════════════════════════════════════════════════════════════
function AICloseout() {
  const systems = [
    ['Electrical', 92, 6, true],
    ['Mechanical', 84, 11, false],
    ['Fire / life-safety', 97, 2, false],
    ['BMS / EPMS', 78, 14, false],
    ['Controls', 88, 7, false],
  ];
  const reqs = [
    ['Pre-functional checklists', 124, 124, 'ok'],
    ['Functional (L4) results', 118, 120, 'warn', '2 open — PDU-04, ATS-3'],
    ['IST (L5) results', 1, 1, 'ok'],
    ['Signed test reports', 44, 46, 'warn', '2 unsigned — awaiting CxA'],
    ['Redline as-builts', 12, 14, 'warn', 'E-405, E-406 pending EE'],
    ['O&M manuals', 18, 18, 'ok'],
    ['Warranty certificates', 16, 17, 'warn', 'UPS-2A cert missing'],
    ['Spare parts confirmed', 9, 9, 'ok'],
    ['Training records', 4, 4, 'ok'],
  ];
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Closeout']} role="Owner Rep">
        <WConsole cells={[
          { tone: 'ai', label: 'complete', value: '88%' },
          { tone: 'warn', label: 'gaps', value: '40' },
          { tone: 'ok', label: 'ready', value: 'Aug 22' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Closeout" items={DEEP_NAV} />

        {/* systems completeness */}
        <div style={{ width: 268, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden' }}>
          <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>turnover by system</WT>
          {systems.map(([name, pct, gaps, active], i) => (
            <WBox key={i} seed={`sys${i}`} style={{ padding: '10px 11px', borderColor: active ? 'var(--ui-primary-line)' : 'var(--ui-line)', background: active ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WDonut value={pct} size={42} color={pct >= 95 ? 'ok' : pct >= 85 ? 'primary' : 'warn'} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <WT size={12.5} weight={600}>{name}</WT>
                  <WT size={10.5} color={gaps > 0 ? 'warn' : 'ok'} style={{ marginTop: 2 }}>{gaps > 0 ? `${gaps} gaps open` : 'complete'}</WT>
                </div>
              </div>
            </WBox>
          ))}
          <div style={{ flex: 1 }} />
          <WBox seed="overall" style={{ padding: 11, borderStyle: 'dashed' }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>project turnover</WT>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 3 }}>
              <WH size={24}>88%</WH>
              <WBar value={88} color="primary" height={6} style={{ flex: 1 }} />
            </div>
          </WBox>
        </div>

        {/* requirement completeness for selected system */}
        <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WH size={18}>Electrical · turnover package</WH>
                <WPill tone="primary" seed="pk">92% complete</WPill>
              </div>
              <WT size={11.5} color="ink-soft" style={{ marginTop: 3 }}>Checked live against the Cx plan + owner's required structure · 6 gaps remain</WT>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={11} color="ink-soft">auto-assembled · TOC + hyperlinks</WT>
            </div>
          </div>

          <WBox seed="reqs" style={{ padding: 0, flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {reqs.map(([name, have, total, tone, gap], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 14px', borderBottom: i < reqs.length - 1 ? '1px solid var(--ui-line)' : 'none', background: tone === 'warn' ? 'var(--ui-warn-soft)' : 'transparent' }}>
                <span style={{ width: 17, height: 17, borderRadius: 999, flexShrink: 0, background: `var(--ui-${tone})`, color: `var(--ui-on-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>{tone === 'ok' ? '✓' : '!'}</span>
                <WT size={12.5} weight={500} style={{ width: 210 }}>{name}</WT>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <WBar value={(have / total) * 100} color={tone} height={5} style={{ maxWidth: 160 }} />
                  <WT size={11} mono weight={600} color={tone}>{have}/{total}</WT>
                </div>
                {gap ? <WT size={10.5} color="warn" style={{ flex: 1, textAlign: 'right' }}>{gap}</WT> : <WT size={10.5} color="ok" style={{ flex: 1, textAlign: 'right' }}>✓ verified</WT>}
              </div>
            ))}
          </WBox>
        </div>

        {/* gaps routed + ROI */}
        <div style={{ width: 300, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>gaps · auto-routed to owners</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {[
                ['PDU-04 FPT result open', 'PowerCo', 'due Aug 19'],
                ['ATS-3 report unsigned', 'You · CxA', 'due Aug 17'],
                ['Redline E-405 / E-406', 'EE of record', 'due Aug 20'],
                ['UPS-2A warranty cert', 'Vendor', 'requested'],
              ].map(([t, who, due], i) => (
                <div key={i} style={{ display: 'flex', gap: 8, padding: '8px 9px', borderRadius: 6, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--ui-warn)', marginTop: 4, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <WT size={11.5} weight={600}>{t}</WT>
                    <WT size={10} color="ink-faint" style={{ marginTop: 1 }}>{who} · {due}</WT>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <WBox seed="ready" style={{ padding: 11 }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>predicted ready-for-turnover</WT>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 3 }}>
              <WH size={20}>Aug 22</WH>
              <WPill tone="ok" size="sm" seed="ot">3 d ahead of owner target</WPill>
            </div>
          </WBox>

          <WBox seed="cloroi" style={{ padding: 11, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>impact</WT>
            <WT size={12} weight={600} style={{ marginTop: 3 }}>Live completeness vs. ~3-wk manual binder chase</WT>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
              <WH size={22} style={{ color: 'var(--ui-ok)' }}>~2 wks</WH>
              <WT size={11} color="ink-soft">retainage released sooner</WT>
            </div>
          </WBox>

          <WBtn tone="ai" size="md" block icon={<span>✦</span>}>Generate owner package</WBtn>
        </div>
      </div>
    </WFrame>
  );
}

Object.assign(window, { AIISTOrchestrator, AIIssueFlow, AICloseout });
