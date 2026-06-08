/* screens/ai-capabilities.jsx — AI capability map + CxAI agent console
   Extends CxPlanner's CxAI model (agent-native, human-in-the-loop) with a
   data-center, time-&-cost-savings lens. Metrics are illustrative. */

// ── savings chip — green = time/$ recovered ─────────────────────────────────
function SaveChip({ children, tone = 'ok' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '1px 6px', borderRadius: 4,
      background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`,
      border: `1px solid var(--ui-${tone}-line)`,
      fontFamily: 'Geist Mono, ui-monospace, monospace',
      fontSize: 9.5, fontWeight: 500, letterSpacing: 0.2, lineHeight: 1.3,
      whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

// ── autonomy-ladder rung ────────────────────────────────────────────────────
function LadderRung({ rung, name, line, human, tasks, gate, tone, active }) {
  return (
    <WBox seed={`rung${rung}`} style={{
      padding: 14, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0,
      borderColor: active ? `var(--ui-${tone}-line)` : 'var(--ui-line)',
      background: active ? `var(--ui-${tone}-soft)` : 'var(--ui-panel)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0,
          background: `var(--ui-${tone})`, color: `var(--ui-on-${tone})`,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Geist Mono, monospace', fontSize: 11, fontWeight: 600,
        }}>{rung}</span>
        <WH size={15}>{name}</WH>
      </div>
      <WT size={11.5} color="ink-soft" style={{ lineHeight: 1.4, minHeight: 32 }}>{line}</WT>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {tasks.map((t, i) => <WPill key={i} tone={tone} size="sm" seed={`t${rung}${i}`}>{t}</WPill>)}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ borderTop: '1px dashed var(--ui-line)', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: 10, color: 'var(--ui-ink-faint)' }}>◷</span>
          <WT size={10.5} color="ink-soft"><b style={{ color: 'var(--ui-ink)' }}>Human:</b> {human}</WT>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: 10, color: `var(--ui-${tone})` }}>⏸</span>
          <WT size={10.5} color="ink-soft"><b style={{ color: 'var(--ui-ink)' }}>Gate:</b> {gate}</WT>
        </div>
      </div>
    </WBox>
  );
}

function AIOperatingModel() {
  const rungs = [
    { rung: 1, name: 'Assist', tone: 'primary',
      line: 'Read-only. Surfaces answers, finds the clause, flags the anomaly — you do the work.',
      tasks: ['ask-your-project', 'spec lookup', 'anomaly flags'], human: 'does the task', gate: 'none — never writes' },
    { rung: 2, name: 'Draft', tone: 'ai', active: true,
      line: 'Generates a first version from project context. You edit and accept — never a blank page.',
      tasks: ['test scripts', 'checklists', 'RFI replies', 'reports'], human: 'edits & accepts', gate: 'approve before use' },
    { rung: 3, name: 'Execute', tone: 'ai', active: true,
      line: 'Runs multi-step work end-to-end, then pauses at a gate before anything touches the record.',
      tasks: ['build register', 'triage punch', 'assemble package'], human: 'reviews the diff', gate: 'approval before commit' },
    { rung: 4, name: 'Autonomous', tone: 'ok',
      line: 'Runs on a schedule or trigger within guardrails. Full audit trail; pause or roll back anytime.',
      tasks: ['nightly report', 'telemetry watch', 'SLA escalation'], human: 'sets guardrails', gate: 'audit + rollback' },
  ];

  const grounding = [
    ['Drawings & SLDs', 'symbols, tags, one-lines'],
    ['Specs & submittals', 'acceptance criteria, cut sheets'],
    ['Live test results', 'L1–L5 status, readings'],
    ['Standards library', 'ASHRAE · NETA · NFPA · Uptime'],
    ['Schedule & issues', 'sequence, punch, ball-in-court'],
  ];

  const roster = [
    ['IST Orchestrator', 'Runs & monitors the integrated systems test live', 'avoid failed IST', 'ok'],
    ['Issue Resolution', 'Field capture → RFI → verified closure', '↓ 60% coordination', 'ai'],
    ['Asset Extraction', 'Drawings · specs · photos → register', '11 h → 18 min', 'ai'],
    ['Script Authoring', 'Specs → L1–L5 scripts, standards cited', '4 h → 90 sec', 'ai'],
    ['Closeout / Turnover', 'Completeness check → owner package', 'release retainage', 'ok'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', padding: 34, background: 'var(--ui-bg)', display: 'flex', flexDirection: 'column', gap: 18, overflow: 'hidden' }}>
      {/* header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
        <div style={{ maxWidth: 720 }}>
          <WSectionLabel tone="ai" dot>CxAI · operating model</WSectionLabel>
          <WBrandHeading size={44} style={{ marginTop: 12 }}>
            An Ai that <em>commissions alongside you.</em>
          </WBrandHeading>
          <WT size={13.5} color="ink-soft" style={{ marginTop: 9, maxWidth: 660, lineHeight: 1.5 }}>
            Not a chatbot bolted onto a Cx tool — a layer of project-grounded agents that climb an autonomy ladder. You decide how much rope each one gets; every rung above read-only ends at a human gate.
          </WT>
        </div>
        <WBox seed="roi" style={{ padding: 14, minWidth: 268, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
          <WT size={10} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>est. impact / 12 MW hall</WT>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
            <div><WH size={25} style={{ color: 'var(--ui-ok)' }}>~1,180 h</WH><WT size={10} color="ink-soft">admin removed</WT></div>
            <div><WH size={25} style={{ color: 'var(--ui-ok)' }}>~$1.6M</WH><WT size={10} color="ink-soft">cost avoided</WT></div>
            <div><WH size={25} style={{ color: 'var(--ui-ok)' }}>−9 days</WH><WT size={10} color="ink-soft">to energization</WT></div>
            <div><WH size={25} style={{ color: 'var(--ui-ok)' }}>1 failed IST</WH><WT size={10} color="ink-soft">avoided ≈ weeks</WT></div>
          </div>
        </WBox>
      </div>

      {/* autonomy ladder */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>the autonomy ladder</WT>
          <span style={{ flex: 1, height: 1, background: 'var(--ui-line)' }} />
          <WT size={10.5} color="ink-faint">read-only → suggest → act-with-gate → run-with-audit</WT>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {rungs.map((r) => <LadderRung key={r.rung} {...r} />)}
        </div>
      </div>

      {/* grounding + roster */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.85fr 1.6fr', gap: 14, flex: 1, minHeight: 0 }}>
        {/* grounding */}
        <WBox seed="ground" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <WIcon glyph="✦" color="ai" />
            <WH size={14}>Grounded, not guessed</WH>
          </div>
          <WT size={11} color="ink-soft" style={{ lineHeight: 1.4 }}>Every output is built from the live project record and cites where it came from.</WT>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
            {grounding.map(([s, d], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, background: 'var(--ui-panel-2)', border: '1px solid var(--ui-line)' }}>
                <span style={{ width: 7, height: 7, borderRadius: 2, background: 'var(--ui-ai)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <WT size={11.5} weight={600}>{s}</WT>
                  <WT size={10} color="ink-faint">{d}</WT>
                </div>
              </div>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <WStamp k="" v="cites source" />
            <WStamp k="" v="confidence score" />
          </div>
        </WBox>

        {/* agent roster */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1.2 }}>the agent roster</WT>
            <span style={{ flex: 1, height: 1, background: 'var(--ui-line)' }} />
            <WT size={10.5} color="ink-faint">each gets its own workspace →</WT>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flex: 1, minHeight: 0 }}>
            {roster.map(([name, line, save, tone], i) => (
              <WBox key={i} seed={`ros${i}`} style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 5, justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: 18, height: 18, borderRadius: 5, background: `var(--ui-${tone}-soft)`, border: `1px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0 }}>✦</span>
                    <WT size={13} weight={600}>{name}</WT>
                  </div>
                  <WT size={11} color={tone}>view →</WT>
                </div>
                <WT size={11} color="ink-soft" style={{ lineHeight: 1.35 }}>{line}</WT>
                <div><SaveChip tone={tone === 'ok' ? 'ok' : 'ai'}>{save}</SaveChip></div>
              </WBox>
            ))}
            <WBox seed="more" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'center', borderStyle: 'dashed' }}>
              <WT size={12.5} weight={600} color="ink-soft">+ Daily-report · Submittal-review · Schedule-recovery</WT>
              <WT size={11} color="ink-faint">build a custom agent from any repeatable workflow</WT>
            </WBox>
          </div>
        </div>
      </div>

      {/* trust strip */}
      <WBox seed="trust" style={{ padding: '11px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderStyle: 'dashed', borderColor: 'var(--ui-ai-line)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <WAI compact>human-in-the-loop</WAI>
          <WT size={12} color="ink-soft" style={{ maxWidth: 760 }}>
            AI never decides what gets tested or when a facility is ready. It does the admin, the drafting and the watching; <b style={{ color: 'var(--ui-ink)' }}>the CxA owns every judgment and signature.</b>
          </WT>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <WStamp k="control" v="no auto-commit" />
          <WStamp k="audit" v="full log + rollback" />
        </div>
      </WBox>

      <WNote tilt={0} style={{ alignSelf: 'flex-start' }}>
        metrics illustrative — placeholders for ROI we’ll validate against a live DC-12 baseline.
      </WNote>
    </WFrame>
  );
}

// ── Agent console ───────────────────────────────────────────────────────────
function AgentStep({ n, status, title, detail, last }) {
  const dotColor = status === 'done' ? 'ok' : status === 'run' ? 'ai' : status === 'gate' ? 'warn' : 'ink-faint';
  const glyph = status === 'done' ? '✓' : status === 'run' ? '⟳' : status === 'gate' ? '⏸' : (n);
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', alignSelf: 'stretch' }}>
        <span style={{
          width: 20, height: 20, borderRadius: 999, flexShrink: 0,
          background: `var(--ui-${dotColor}-soft)`, border: `1.4px solid var(--ui-${dotColor}-line)`,
          color: `var(--ui-${dotColor})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 600, fontFamily: 'Geist Mono, monospace',
        }}>{glyph}</span>
        {!last ? <span style={{ flex: 1, width: 1.5, background: 'var(--ui-line)', marginTop: 2, minHeight: 12 }} /> : null}
      </div>
      <div style={{ paddingBottom: last ? 0 : 12, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <WT size={12.5} weight={status === 'queue' ? 400 : 600} color={status === 'queue' ? 'ink-soft' : 'ink'}>{title}</WT>
          {status === 'run' ? <WLiveDot tone="ai" size={5} /> : null}
        </div>
        {detail ? <WT size={11} color="ink-soft" style={{ marginTop: 2 }}>{detail}</WT> : null}
      </div>
    </div>
  );
}

function AIAgentConsole() {
  const agents = [
    ['Asset-register builder', 'Drawing set → tagged register', 'running'],
    ['Daily report', 'Results → stakeholder PDF', 'scheduled'],
    ['Issue triage', 'De-dupe + route punch list', 'idle'],
    ['Schedule recovery', 'Re-sequence blocked tests', 'idle'],
    ['Test-script author', 'Specs → L1–L5 scripts', 'idle'],
  ];
  const history = [
    ['Daily report · Tue', '142 results → PDF', '6 min ago', 'ok'],
    ['Issue triage', '38 → 11 clustered', '2 h ago', 'ok'],
    ['Asset register · Hall A', '+612 assets', 'yesterday', 'ok'],
    ['Schedule recovery', '3 plans proposed', 'yesterday', 'ok'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Agents']} role="CxA">
        <WConsole cells={[
          { tone: 'ok', label: 'sync', value: 'live' },
          { tone: 'ai', label: 'agents', value: '1 run' },
          { tone: 'ok', label: 'saved wk', value: '34 h' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Agents" items={[
          '§ project', 'Dashboard', 'Schedule', 'Team',
          '§ work', 'Assets', 'Checklists', 'Tests', 'Issues',
          '§ cxai', 'Agents', 'Extract', 'Generate', 'Forecast',
          '§ knowledge', 'Documents', 'Reports', 'Audit log',
        ]} />

        {/* agent library + history */}
        <div style={{ width: 330, flexShrink: 0, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ padding: 14, borderBottom: '1px solid var(--ui-line)' }}>
            <WWell style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px' }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={12} color="ink-soft">Describe a task or run an agent…</WT>
            </WWell>
          </div>
          <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden' }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>agent library</WT>
            {agents.map(([name, desc, st], i) => {
              const running = st === 'running';
              return (
                <WBox key={i} seed={`ag${i}`} style={{ padding: 10, borderColor: running ? 'var(--ui-ai-line)' : 'var(--ui-line)', background: running ? 'var(--ui-ai-soft)' : 'var(--ui-panel)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <WT size={12.5} weight={600}>{name}</WT>
                    {running
                      ? <WPill tone="ai" size="sm"><WLiveDot tone="ai" size={5} /> running</WPill>
                      : st === 'scheduled'
                        ? <WPill tone="primary" size="sm">scheduled</WPill>
                        : <WT size={11} color="ai">run →</WT>}
                  </div>
                  <WT size={11} color="ink-soft" style={{ marginTop: 3 }}>{desc}</WT>
                </WBox>
              );
            })}
            <div style={{ height: 1, background: 'var(--ui-line)', margin: '4px 0' }} />
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>recent runs</WT>
            {history.map(([t, d, when, tone], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px dashed var(--ui-line)' }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: `var(--ui-${tone})`, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <WT size={12}>{t}</WT>
                  <WT size={10.5} color="ink-faint">{d}</WT>
                </div>
                <WT size={10.5} color="ink-faint" mono>{when}</WT>
              </div>
            ))}
          </div>
        </div>

        {/* run detail */}
        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WH size={20}>Asset-register builder</WH>
                <WPill tone="ai" filled seed="rs"><WLiveDot tone="on-ai" size={5} /> running · step 3/5</WPill>
              </div>
              <WT size={12} color="ink-soft" style={{ marginTop: 4 }}>Hall B drawing set · started 5m ago · model: CxAI-Cx · sources: 6 drawings, 2 schedules</WT>
            </div>
            <WBtn variant="outline" tone="ink-soft" size="sm">pause</WBtn>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 14, flex: 1, minHeight: 0 }}>
            {/* steps */}
            <WBox seed="steps" style={{ padding: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <WT size={11} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>execution plan</WT>
              <AgentStep n={1} status="done" title="Parse drawing set" detail="6 SLDs (E-401–406) · 312 symbols detected" />
              <AgentStep n={2} status="done" title="Match symbols → equipment library" detail="84 assets identified across 5 systems" />
              <AgentStep n={3} status="run" title="Extract nameplate data from schedules" detail="71 / 84 enriched · reading mech + elec equipment schedules" />
              <AgentStep n={4} status="queue" title="Cross-check tags vs. spec section 26" detail="queued" />
              <AgentStep n={5} status="gate" title="Human review before commit" detail="will pause — nothing writes to the register without your approval" last />
            </WBox>

            {/* diff + gate */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
              <WBox seed="diff" style={{ padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <WT size={13} weight={600}>Proposed changes</WT>
                  <WT size={11} color="ink-faint">preview · not yet committed</WT>
                </div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <WPill tone="ok" seed="d1">+84 assets</WPill>
                  <WPill tone="ok" seed="d2">+12 sub-assets</WPill>
                  <WPill tone="warn" seed="d3">3 conflicts</WPill>
                </div>
                {[
                  ['+ PDU-04', 'Power · 480V · 225kVA', 'E-401 · 96%'],
                  ['+ UPS-2A', 'Power · 500kVA · N+1', 'E-402 · 94%'],
                  ['+ CRAH-12', 'Mech · chilled water', 'M-204 · 91%'],
                  ['! ATS-3', 'tag clash w/ existing', 'review'],
                ].map(([tag, t, src], i) => {
                  const conflict = tag.startsWith('!');
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px dashed var(--ui-line)' }}>
                      <WT size={12} mono weight={600} color={conflict ? 'warn' : 'ok'} style={{ width: 70 }}>{tag}</WT>
                      <WT size={12} style={{ flex: 1 }}>{t}</WT>
                      <SaveChip tone={conflict ? 'warn' : 'ai'}>{src}</SaveChip>
                    </div>
                  );
                })}
              </WBox>

              <WBox seed="gate" style={{ padding: 14, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WT size={13} weight={600}>Approval gate</WT>
                </div>
                <WT size={12} color="ink-soft" style={{ marginBottom: 10 }}>Review 84 extracted assets and 3 conflicts. Commit writes to the live register; the run logs every source.</WT>
                <div style={{ display: 'flex', gap: 8 }}>
                  <WBtn tone="ai" size="sm">Review &amp; commit</WBtn>
                  <WBtn variant="outline" tone="ink-soft" size="sm">Discard run</WBtn>
                </div>
              </WBox>

              <WBox seed="roirun" style={{ padding: 12, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>this run</WT>
                    <WT size={12.5} weight={600} style={{ marginTop: 2 }}>Manual entry ≈ 11 h → agent 6 min</WT>
                  </div>
                  <WH size={22} style={{ color: 'var(--ui-ok)' }}>~$900</WH>
                </div>
              </WBox>
            </div>
          </div>
        </div>
      </div>

      <WNote style={{ position: 'absolute', top: 70, right: 18, width: 150 }}>
        agent-native: AI does the steps, but a gate always precedes any write.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { AIOperatingModel, AIAgentConsole, SaveChip });
