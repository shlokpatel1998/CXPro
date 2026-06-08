/* screens/ai-mentor.jsx — FEATURE C
   MentorInFlow — the AI mentor explains the why & the nuance as a junior works,
   grounded in verified lessons + specs. Every correction becomes a 20s micro-lesson,
   and recurring mistakes roll into targeted training (the rework loop). */

// a chat bubble for the mentor thread
function MentorMsg({ from = 'mentor', children, cite }) {
  const isMentor = from === 'mentor';
  const isYou = from === 'you';
  return (
    <div style={{ display: 'flex', justifyContent: isYou ? 'flex-end' : 'flex-start' }}>
      <div style={{ maxWidth: '86%', display: 'flex', flexDirection: 'column', gap: 4, alignItems: isYou ? 'flex-end' : 'flex-start' }}>
        {isMentor ? <WT size={8.5} mono color="ai" style={{ letterSpacing: 0.4, paddingLeft: 2 }}>✦ MENTOR</WT> : null}
        <div style={{
          padding: '8px 11px', borderRadius: 12,
          borderBottomLeftRadius: isMentor ? 3 : 12, borderBottomRightRadius: isYou ? 3 : 12,
          background: isYou ? 'var(--ui-primary)' : (isMentor ? 'var(--ui-ai-soft)' : 'var(--ui-panel-3)'),
          border: `1px solid ${isYou ? 'transparent' : (isMentor ? 'var(--ui-ai-line)' : 'var(--ui-line)')}`,
          color: isYou ? 'var(--ui-on-primary)' : 'var(--ui-ink)',
        }}>
          <WT size={11.5} color={isYou ? 'on-primary' : 'ink'} style={{ lineHeight: 1.45 }}>{children}</WT>
          {cite ? (
            <div style={{ marginTop: 6, display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {cite.map((c, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '1px 6px', borderRadius: 5, background: 'var(--ui-panel)', border: '1px solid var(--ui-ai-line)', color: 'var(--ui-ai)', fontFamily: 'Geist Mono, monospace', fontSize: 8.5 }}>📎 {c}</span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MentorInFlow() {
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Lessons Learned', 'AI mentor in the flow']} role="Junior Tech">
        <WConsole cells={[
          { tone: 'ai', label: 'micro-lessons', value: '5' },
          { tone: 'ok', label: 'ramp', value: '6 wk' },
          { tone: 'primary', label: 'grounded in', value: 'verified' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0, padding: 24, gap: 22, overflow: 'hidden' }}>

        {/* ── left: pitch ──────────────────────────────────────────── */}
        <div style={{ width: 296, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
          <div>
            <WSectionLabel tone="ai" dot>feature C · ai mentor</WSectionLabel>
            <WBrandHeading size={31} style={{ marginTop: 10 }}>The lead tech, <em>over every shoulder.</em></WBrandHeading>
            <WT size={12.5} color="ink-soft" style={{ marginTop: 9, lineHeight: 1.5 }}>
              As a junior works, the mentor watches the step they’re on and offers the nuance a senior would — the why behind the procedure, the gotcha before the mistake. It speaks only from verified lessons and the spec, and never signs for them.
            </WT>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {[
              ['Explains the why', 'Not “do step 14” — why the end-switch lies, so the lesson sticks.'],
              ['Catches before sign-off', 'Flags an out-of-range or skipped nuance while it’s still fixable.'],
              ['Grounded, never freelancing', 'Every answer cites a verified lesson or spec §. No verified source → it says so.'],
            ].map(([t, d], i) => (
              <WBox key={i} seed={`m${i}`} style={{ padding: 11 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WT size={12.5} weight={600}>{t}</WT>
                </div>
                <WT size={11} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.35 }}>{d}</WT>
              </WBox>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <WBox seed="guard" style={{ padding: 12, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <WT size={10.5} color="ai" style={{ lineHeight: 1.4 }}><b>Mentor, not autopilot.</b> It teaches and warns; the human still performs the test and signs the record. Confidence is shown, sources are always one tap away.</WT>
          </WBox>
        </div>

        {/* ── center: phone — mentor thread ────────────────────────── */}
        <FieldPhone title="CX Pro · Field" context="Test L4-12 · CRAH-12 · Step 14" foot={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <WWell style={{ flex: 1, padding: '8px 11px' }}>
              <WT size={11} color="ink-faint">Ask the mentor…</WT>
            </WWell>
            <span style={{ width: 36, height: 36, borderRadius: 999, background: 'var(--ui-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff', fontSize: 15 }}>🎤</span>
          </div>
        }>
          <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0, overflow: 'hidden' }}>
            {/* the step the junior is on */}
            <WBox seed="step" style={{ padding: 10, flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ width: 18, height: 18, borderRadius: 999, border: '1.5px solid var(--ui-line-strong)', flexShrink: 0 }} />
                <WT size={11.5} weight={600} style={{ flex: 1 }}>Step 14 · Verify damper end-switch</WT>
                <WPill tone="warn" size="sm" seed="open">open</WPill>
              </div>
            </WBox>

            {/* the conversation */}
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden' }}>
              <MentorMsg from="you">Damper end-switch reads closed. Marking step 14 complete.</MentorMsg>
              <MentorMsg from="mentor" cite={['LSN-0142 verified', 'spec 23-09 §2.7']}>
                Hold on — did you give it a 3-second dwell? On CRAH units the switch reads closed <i>before</i> the blade seats. Re-read after the dwell or you may sign off a damper that’s still cracked.
              </MentorMsg>
              <MentorMsg from="you">Huh, why does the switch lead?</MentorMsg>
              <MentorMsg from="mentor" cite={['from B. Lee · 3 units']}>
                The end-switch trips off blade angle, not full seal — the last few degrees take a beat under spring load. B. Lee found it on units 4, 7 &amp; 12. Verified lesson, so it’s now a standing check.
              </MentorMsg>
            </div>

            {/* micro-lesson offer */}
            <WBox seed="ml" style={{ padding: 10, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={{ fontSize: 12 }}>🎓</span>
                <WT size={11} weight={600} color="ai" style={{ flex: 1 }}>20-sec micro-lesson · CRAH dampers</WT>
                <WBtn tone="ai" size="sm">Watch</WBtn>
              </div>
            </WBox>
          </div>
        </FieldPhone>

        {/* ── right: corrections → micro-lessons + rework loop ─────── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>

          {/* corrections become micro-lessons */}
          <WBox seed="corr" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <WSectionLabel tone="primary">every correction becomes a micro-lesson</WSectionLabel>
              <WT size={10} mono color="ink-faint">closes pain 8 · “corrections don’t teach”</WT>
            </div>

            {/* the chain */}
            <div style={{ display: 'flex', alignItems: 'stretch', gap: 8 }}>
              {[
                ['CORRECTION', 'Lead reclassified J. Okafor’s “reading” → “deficiency” on PDU-09', 'warn'],
                ['→', '', 'line'],
                ['AI MAKES A LESSON', '20s card: how to tell a reading from a deficiency, with this example', 'ai'],
                ['→', '', 'line'],
                ['DELIVERED', 'Pushed to J. Okafor · watched ✓ · logged to their path', 'ok'],
              ].map(([k, v, tone], i) => (
                tone === 'line'
                  ? <div key={i} style={{ alignSelf: 'center', color: 'var(--ui-ink-faint)', fontSize: 18, flexShrink: 0 }}>→</div>
                  : <WBox key={i} seed={`c${i}`} style={{ padding: 11, flex: 1, borderColor: `var(--ui-${tone}-line)`, background: `var(--ui-${tone}-soft)` }}>
                      <WT size={8.5} mono color={tone} style={{ letterSpacing: 0.4 }}>{k}</WT>
                      <WT size={11} color="ink" style={{ marginTop: 5, lineHeight: 1.35 }}>{v}</WT>
                    </WBox>
              ))}
            </div>
            <WT size={10.5} color="ink-soft" style={{ lineHeight: 1.4 }}>The junior doesn’t just get overruled — they get the <b>reasoning</b>, once, in the place they’ll use it again. Every fix the system or a lead makes is a teaching moment, captured automatically.</WT>
          </WBox>

          {/* the rework loop */}
          <WBox seed="loop" style={{ padding: 16, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <WSectionLabel tone="warn" dot>the rework loop · recurring mistakes → targeted training</WSectionLabel>
            </div>

            <div style={{ display: 'flex', gap: 14, flex: 1, minHeight: 0 }}>
              {/* detected pattern */}
              <WBox seed="pat" style={{ padding: 13, flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
                <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>✦ pattern detected</WT>
                <WT size={13.5} weight={600} style={{ lineHeight: 1.3 }}>Breaker-setting deficiencies on PDUs — 6 in 3 weeks, 4 different techs</WT>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
                  {[['root cause', 'manufacturer default ≠ the coordination study', 'warn'], ['scope', 'all PDUs not yet at L4', 'ink-soft']].map(([k, v, tone], i) => (
                    <div key={i} style={{ display: 'flex', gap: 8 }}>
                      <WT size={9.5} mono color="ink-faint" style={{ width: 66, flexShrink: 0, textTransform: 'uppercase' }}>{k}</WT>
                      <WT size={11} weight={500} color={tone === 'warn' ? 'warn' : 'ink'}>{v}</WT>
                    </div>
                  ))}
                </div>
                <div style={{ flex: 1 }} />
                <WBar value={62} color="warn" />
                <WT size={9.5} mono color="ink-faint">repeat-defect rate · trending down since training pushed</WT>
              </WBox>

              {/* the response */}
              <WBox seed="resp" style={{ padding: 13, flex: 1, display: 'flex', flexDirection: 'column', gap: 9, borderColor: 'var(--ui-ok-line)' }}>
                <WT size={10} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>response · one tap for the lead</WT>
                {[
                  ['✓', 'Standing check added to PDU template — “confirm setting vs. coord study”', 'ok'],
                  ['🎓', 'Targeted micro-lesson assigned to the 4 techs + all juniors', 'primary'],
                  ['💡', 'Mentor now warns at the breaker step on every PDU', 'ai'],
                ].map(([g, t, tone], i) => (
                  <div key={i} style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 13, flexShrink: 0 }}>{g}</span>
                    <WT size={11.5} weight={500} style={{ flex: 1, lineHeight: 1.35 }}>{t}</WT>
                  </div>
                ))}
                <div style={{ flex: 1 }} />
                <WBtn tone="ok" size="md" block icon={<span>✓</span>}>Apply all · close the loop</WBtn>
              </WBox>
            </div>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

Object.assign(window, { MentorInFlow, MentorMsg });
