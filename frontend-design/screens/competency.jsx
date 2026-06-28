/* screens/competency.jsx — FEATURE D
   CompetencyLadder — a live skills matrix per tech: what they're signed off to do,
   where the gaps are, who cleared them — that builds a personalized onboarding path
   tied to the real equipment they'll touch. Lead/CxA view. */

// a 4-stage competency track: Observed · Assisted · Performed · Cleared (+ mentor star)
function StageTrack({ stage = 2, mentor = false }) {
  const labels = ['Obs', 'Asst', 'Perf', 'Clr'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {labels.map((l, i) => {
        const done = i < stage;
        const isClr = i === 3 && done;
        return (
          <span key={i} title={l} style={{
            width: 13, height: 13, borderRadius: 999, flexShrink: 0,
            background: done ? (isClr ? 'var(--ui-ok)' : 'var(--ui-primary)') : 'transparent',
            border: `1.5px solid ${done ? (isClr ? 'var(--ui-ok)' : 'var(--ui-primary)') : 'var(--ui-line-strong)'}`,
          }} />
        );
      })}
      {mentor ? <span style={{ marginLeft: 2, fontSize: 11, color: 'var(--ui-ai)' }}>★</span> : null}
    </div>
  );
}

function CompetencyLadder() {
  const crew = [
    ['J. Okafor', 'Junior', 6, 0.58, true],
    ['T. Ruiz', 'Junior', 3, 0.34, false],
    ['M. Ortiz', 'Tech II', 14, 0.82, false],
    ['A. Kraus', 'Tech II', 20, 0.91, false],
    ['B. Lee', 'Lead', 40, 1, false],
  ];

  // [skill, discipline, stage 0..4, status, signedBy, mentor]
  const skills = [
    ['CRAH · L4 functional', 'Mech', 4, 'cleared', 'R. Vance', false],
    ['CRAH · pre-functional', 'Mech', 4, 'cleared', 'B. Lee', false],
    ['PDU · breaker settings', 'Elec', 2, 'supervised', null, false],
    ['PDU · L4 functional', 'Elec', 2, 'in progress', null, false],
    ['Generator · L3 startup', 'Elec', 1, 'gap', null, false],
    ['Issue classification', 'All', 3, 'in progress', null, false],
    ['IST · witness role', 'All', 0, 'gap', null, false],
    ['Redline / as-built', 'All', 3, 'in progress', null, false],
  ];

  const statusTone = { cleared: 'ok', 'in progress': 'primary', supervised: 'ai', gap: 'warn' };

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Knowledge & Onboarding', 'Competency']} role="Lead CxA">
        <WConsole cells={[
          { tone: 'primary', label: 'crew', value: '5' },
          { tone: 'ok', label: 'cleared L4', value: '3' },
          { tone: 'ai', label: 'ramping', value: '2' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0, padding: 24, gap: 20, overflow: 'hidden' }}>

        {/* ── left: crew ───────────────────────────────────────────── */}
        <div style={{ width: 250, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 11, minHeight: 0 }}>
          <WSectionLabel tone="primary">crew · DC-12</WSectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden' }}>
            {crew.map(([n, lvl, skills_n, prog, sel], i) => (
              <WBox key={i} seed={`cr${i}`} style={{ padding: 11, borderColor: sel ? 'var(--ui-primary-line)' : 'var(--ui-line)', background: sel ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <WAvatar initials={n.split(' ').map(x => x[0]).join('')} size={30} seed={n} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <WT size={12.5} weight={600}>{n}</WT>
                    <WT size={9.5} mono color="ink-faint">{lvl} · {skills_n} skills</WT>
                  </div>
                  {lvl === 'Lead' ? <span style={{ fontSize: 12, color: 'var(--ui-ai)' }}>★</span> : null}
                </div>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <WBar value={prog * 100} color={prog === 1 ? 'ok' : 'primary'} height={5} />
                  <WT size={9} mono color="ink-faint" style={{ flexShrink: 0 }}>{Math.round(prog * 100)}%</WT>
                </div>
              </WBox>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          <WBox seed="legend" style={{ padding: 11 }}>
            <WT size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>ladder</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {[['Observed → Assisted → Performed', 'primary'], ['Cleared · unwitnessed', 'ok'], ['Supervised only', 'ai'], ['Gap · not started', 'warn']].map(([t, tone], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 999, background: `var(--ui-${tone})`, flexShrink: 0 }} />
                  <WT size={10.5} color="ink-soft">{t}</WT>
                </div>
              ))}
            </div>
          </WBox>
        </div>

        {/* ── center: competency matrix ────────────────────────────── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WBox seed="matrix" style={{ padding: 0, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* selected tech header */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-3)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <WAvatar initials="JO" size={40} seed="J. Okafor" />
              <div style={{ flex: 1 }}>
                <WH size={19} weight={600}>J. Okafor</WH>
                <WT size={11} mono color="ink-faint">Junior tech · started 6 wk ago · on CRAH-12 this week</WT>
              </div>
              <div style={{ textAlign: 'right' }}>
                <WT size={10} mono color="ok">CLEARED UNWITNESSED</WT>
                <WT size={12} weight={600} color="ok">CRAH L4 · CRAH pre-func</WT>
              </div>
              <div style={{ width: 1, height: 36, background: 'var(--ui-line)' }} />
              <div style={{ textAlign: 'right' }}>
                <WT size={10} mono color="warn">BLOCKED ON</WT>
                <WT size={12} weight={600} color="warn">Generator · IST witness</WT>
              </div>
            </div>

            {/* column header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.7fr 130px 1fr 120px', padding: '8px 18px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
              {['competency', 'ladder', 'status', 'signed by'].map((h, i) => (
                <WT key={i} size={9.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, textAlign: i === 0 ? 'left' : 'left' }}>{h}</WT>
              ))}
            </div>

            {/* rows */}
            <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
              {skills.map(([skill, disc, stage, status, by, mentor], i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.7fr 130px 1fr 120px', alignItems: 'center', padding: '11px 18px', borderBottom: '1px solid var(--ui-line)', background: status === 'gap' ? 'var(--ui-warn-soft)' : 'transparent' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <WPill tone="ink" size="sm" seed={`disc${i}`}>{disc}</WPill>
                    <WT size={13} weight={500}>{skill}</WT>
                  </div>
                  <StageTrack stage={stage} mentor={mentor} />
                  <div>
                    <WPill tone={statusTone[status]} size="sm" seed={`st${i}`}>{status}</WPill>
                  </div>
                  <div>
                    {by ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <WAvatar initials={by.split(' ').map(x => x[0]).join('')} size={20} seed={by} />
                        <WT size={10.5} color="ink-soft">{by}</WT>
                      </div>
                    ) : status === 'gap' ? <WT size={10.5} color="warn">—</WT>
                      : <WBtn variant="outline" tone="primary" size="sm">Sign off</WBtn>}
                  </div>
                </div>
              ))}
            </div>

            {/* matrix footer */}
            <div style={{ padding: '11px 18px', borderTop: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <WAI compact>✦ ready for sign-off</WAI>
              <WT size={11.5} color="ink-soft" style={{ flex: 1 }}>Okafor has performed <b>PDU breaker settings</b> 4× clean under supervision — eligible for a clearance check.</WT>
              <WBtn tone="primary" size="md" icon={<span>✓</span>}>Schedule sign-off</WBtn>
            </div>
          </WBox>
        </div>

        {/* ── right: personalized path ─────────────────────────────── */}
        <div style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          <WSectionLabel tone="ai" dot>onboarding path · auto-built</WSectionLabel>

          <WBox seed="tied" style={{ padding: 12, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <WT size={11} color="ai" style={{ lineHeight: 1.4 }}><b>Tied to this week’s gear.</b> Okafor is assigned CRAH-12 &amp; PDU-09 — so the path front-loads exactly those, not a generic syllabus.</WT>
          </WBox>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden', minHeight: 0 }}>
            {[
              ['NEXT', 'Shadow B. Lee · PDU-09 breaker settings', 'shadow · 45 min · today', 'primary', true],
              ['THEN', 'Micro-lesson · coordination study vs. defaults', 'lesson · 6 min', 'ai', false],
              ['THEN', 'Supervised sign-off · PDU L4 functional', 'check · with R. Vance', 'primary', false],
              ['GAP', 'Generator L3 startup — not yet observed', 'shadow · schedule wk 8', 'warn', false],
              ['GAP', 'IST witness role — prerequisite L4 cleared', 'locked · 2 prereqs', 'warn', false],
            ].map(([k, t, meta, tone, active], i) => (
              <WBox key={i} seed={`pa${i}`} style={{ padding: 11, borderColor: active ? 'var(--ui-primary-line)' : 'var(--ui-line)', background: active ? 'var(--ui-primary-soft)' : 'var(--ui-panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <WT size={8.5} mono color={tone} style={{ letterSpacing: 0.5 }}>{k}</WT>
                  <div style={{ flex: 1 }} />
                  {active ? <WPill tone="primary" size="sm" seed="now">▶ start</WPill> : null}
                </div>
                <WT size={12} weight={600} style={{ marginTop: 5, lineHeight: 1.3 }}>{t}</WT>
                <WT size={9.5} mono color="ink-faint" style={{ marginTop: 3 }}>{meta}</WT>
              </WBox>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <WBox seed="ramp" style={{ padding: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>projected ramp</WT>
              <WT size={11} weight={600} color="ok">6 wk ahead of avg</WT>
            </div>
            <div style={{ marginTop: 9 }}>
              <WSparkline points={[1, 2, 3, 3, 4, 5, 6, 7]} width={272} height={36} color="ok" />
            </div>
            <WT size={9.5} mono color="ink-faint" style={{ marginTop: 3 }}>cleared competencies / week · in-flow lessons accelerate the curve</WT>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

Object.assign(window, { CompetencyLadder, StageTrack });
