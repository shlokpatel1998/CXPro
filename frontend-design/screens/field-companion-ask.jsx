/* screens/field-companion-ask.jsx — FEATURE C
   FieldAsk — grounded, cited voice Q&A over drawings, specs & sequence-of-ops.
   Works offline on a cached project brain. Kills the phone-call-to-the-trailer lookup. */

function FieldAsk() {
  const chips = ['Breaker setting PDU-04?', 'CRAH-12 sequence of ops', 'Min clearance front', 'Filter MERV rating', 'Who signs L4?'];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Field companion', 'Ask the project']} role="Field Tech">
        <WConsole cells={[
          { tone: 'ai', label: 'answered', value: '< 3s' },
          { tone: 'ok', label: 'cited', value: '100%' },
          { tone: 'ok', label: 'offline', value: 'cached' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0, padding: 26, gap: 26, justifyContent: 'center', overflow: 'hidden' }}>
        {/* explainer */}
        <div style={{ width: 312, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <WSectionLabel tone="primary" dot>feature C · ask the project</WSectionLabel>
            <WBrandHeading size={32} style={{ marginTop: 10 }}>The spec in your ear — <em>not the trailer.</em></WBrandHeading>
            <WT size={12.5} color="ink-soft" style={{ marginTop: 9, lineHeight: 1.5 }}>
              Every answer comes straight from this project’s own drawings, specs and sequence‑of‑ops — never the open web — and shows its source so the tech can verify in one tap. It runs on a cached project brain, so it works in a dead‑signal gear room.
            </WT>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {[
              ['Grounded & cited', 'Pulls the exact figure from the spec or drawing and links it — no hallucinated numbers.', 'primary'],
              ['Offline brain', 'Project documents are vector‑indexed on‑device; answers don’t need a signal.', 'ok'],
              ['Field‑phrased', 'Ask it the way you’d ask a foreman — “what torque,” “which breaker,” “who signs.”', 'ai'],
            ].map(([t, d, tone], i) => (
              <WBox key={i} seed={`ax${i}`} style={{ padding: 11 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WIcon glyph="✦" color={tone} />
                  <WT size={12.5} weight={600}>{t}</WT>
                </div>
                <WT size={11} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.35 }}>{d}</WT>
              </WBox>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <WBox seed="trust" style={{ padding: 12, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <WT size={10.5} color="ink-soft" style={{ lineHeight: 1.4 }}><b style={{ color: 'var(--ui-ok)' }}>No source, no answer.</b> If the project docs don’t cover it, the assistant says so and offers to raise an RFI — it never guesses.</WT>
          </WBox>
        </div>

        {/* phone */}
        <FieldPhone context="Hall A · AHU-007" foot={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <WWell style={{ flex: 1, padding: '9px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <WT size={11.5} color="ink-faint">Ask anything · works offline</WT>
            </WWell>
            <span style={{ width: 44, height: 44, borderRadius: 999, background: 'var(--ui-primary)', color: 'var(--ui-on-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>🎙</span>
          </div>
        }>
          <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0, overflow: 'hidden' }}>
            {/* user voice query */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <div style={{ maxWidth: '88%', padding: '9px 12px', borderRadius: 14, borderTopRightRadius: 4, background: 'var(--ui-primary-soft)', border: '1px solid var(--ui-primary-line)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span style={{ fontSize: 10, color: 'var(--ui-primary)' }}>🎙</span>
                  <WT size={9} mono color="primary" style={{ letterSpacing: 0.3 }}>VOICE</WT>
                </div>
                <WT size={12.5} color="ink" style={{ lineHeight: 1.4 }}>What’s the torque spec for the AHU-007 anchor bolts?</WT>
              </div>
            </div>

            {/* AI grounded answer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginLeft: 2 }}>
                <span style={{ fontSize: 10, color: 'var(--ui-ai)' }}>✦</span>
                <WT size={9} mono color="ai" style={{ letterSpacing: 0.4 }}>FROM THIS PROJECT</WT>
              </div>
              <WBox seed="ans" style={{ padding: 12, borderColor: 'var(--ui-ai-line)' }}>
                {/* headline number */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <WH size={28} mono>45</WH>
                  <WT size={14} color="ink-soft" weight={500}>ft·lb</WT>
                </div>
                <WT size={11.5} color="ink" style={{ marginTop: 4, lineHeight: 1.45 }}>
                  ⅜″ anchor bolts to the housekeeping pad, torqued to <b>45 ft·lb</b>. Use a calibrated wrench; re‑check after 24 h per the seismic detail.
                </WT>

                {/* citations */}
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ui-line)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <WT size={9} mono color="ink-faint" style={{ letterSpacing: 0.4 }}>SOURCES · TAP TO OPEN</WT>
                  {[
                    ['spec', '23-05-48 §2.4 · seismic anchorage'],
                    ['drawing', 'M-204 · detail 3/M-501'],
                  ].map(([k, v], i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)' }}>
                      <WPill tone="primary" size="sm" seed={`src${i}`}>{k}</WPill>
                      <WT size={11} weight={500} style={{ flex: 1 }}>{v}</WT>
                      <WT size={11} color="primary">→</WT>
                    </div>
                  ))}
                </div>
              </WBox>
            </div>

            {/* quick field questions */}
            <div style={{ marginTop: 'auto' }}>
              <WT size={9.5} mono color="ink-faint" style={{ letterSpacing: 0.4, marginBottom: 6 }}>COMMON HERE</WT>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {chips.map((c, i) => (
                  <span key={i} style={{ padding: '5px 9px', borderRadius: 999, border: '1px solid var(--ui-line)', background: 'var(--ui-panel)', fontFamily: 'Geist, sans-serif', fontSize: 10.5, color: 'var(--ui-ink-soft)' }}>{c}</span>
                ))}
              </div>
            </div>
          </div>
        </FieldPhone>
      </div>

      <WNote style={{ position: 'absolute', bottom: 16, right: 20, width: 182 }}>
        Numbers render big & monospaced — readable at arm’s length on a ladder, in glare.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { FieldAsk });
