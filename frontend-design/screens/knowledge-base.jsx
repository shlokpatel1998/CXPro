/* screens/knowledge-base.jsx — FEATURE B
   KnowledgeBase — raw captures → reviewed → trusted lessons, tied to the asset register
   and surfaced just-in-time at the same gear next time. Lead curates; hybrid trust model. */

function KnowledgeBase() {
  // raw verification queue — lead promotes / merges / dismisses
  const queue = [
    ['CRAH end-switch dwell', 'B. Lee', 'CRAH-12 · L4', 3, true],
    ['PDU torque re-check at 24h', 'M. Ortiz', 'PDU-09 · pre-func', 1, false],
    ['Witness needs 48h notice', 'A. Kraus', 'IST-3 · sched', 2, false],
    ['Gen day-tank float sticks', 'B. Lee', 'GEN-02 · L3', 1, false],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Lessons Learned', 'Knowledge base']} role="Lead CxA">
        <WConsole cells={[
          { tone: 'ai', label: 'raw queue', value: '7' },
          { tone: 'ok', label: 'verified', value: '166' },
          { tone: 'primary', label: 'surfaced / wk', value: '430' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0, padding: 24, gap: 20, overflow: 'hidden' }}>

        {/* ── left: verification queue ─────────────────────────────── */}
        <div style={{ width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <WSectionLabel tone="ai" dot>verify queue</WSectionLabel>
            <WT size={10} mono color="ink-faint">lead promotes</WT>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, overflow: 'hidden', minHeight: 0 }}>
            {queue.map(([t, who, ctx, merged, active], i) => (
              <WBox key={i} seed={`q${i}`} style={{ padding: 11, borderColor: active ? 'var(--ui-ai-line)' : 'var(--ui-line)', background: active ? 'var(--ui-ai-soft)' : 'var(--ui-panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WPill tone="ai" size="sm" seed={`u${i}`}>● unverified</WPill>
                  {merged > 1 ? <WT size={9.5} mono color="ink-soft">↩ {merged} similar</WT> : null}
                </div>
                <WT size={12.5} weight={600} style={{ marginTop: 6 }}>{t}</WT>
                <WT size={9.5} mono color="ink-faint" style={{ marginTop: 2 }}>{who} · {ctx}</WT>
                {active ? (
                  <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
                    <WBtn tone="ok" size="sm" style={{ flex: 1, justifyContent: 'center' }} icon={<span>✓</span>}>Promote</WBtn>
                    <WBtn variant="outline" tone="ink-soft" size="sm" style={{ justifyContent: 'center' }}>Merge</WBtn>
                  </div>
                ) : null}
              </WBox>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <WBox seed="trust" style={{ padding: 11, borderColor: 'var(--ui-primary-line)', background: 'var(--ui-primary-soft)' }}>
            <WT size={10.5} color="primary" style={{ lineHeight: 1.4 }}><b>Hybrid trust:</b> raw lessons are visible the instant they’re logged — just badged unverified. Promotion makes them load-bearing for checks &amp; the mentor.</WT>
          </WBox>
        </div>

        {/* ── center: the verified lesson ──────────────────────────── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <WWell style={{ flex: 1, padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <WT size={12} color="ink-faint">⌕</WT>
              <WT size={12} color="ink-soft">search lessons · “CRAH damper”</WT>
              <div style={{ flex: 1 }} />
              <WAI compact>✦ ask the knowledge base</WAI>
            </WWell>
          </div>

          <WBox seed="lesson" style={{ marginTop: 12, padding: 0, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* lesson header */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WPill tone="ok" seed="ver">✓ verified</WPill>
                <WPill tone="ink" size="sm" seed="d1">Mechanical</WPill>
                <WPill tone="ink" size="sm" seed="d2">L4 functional</WPill>
                <div style={{ flex: 1 }} />
                <WT size={9.5} mono color="ink-faint">LSN-0142</WT>
              </div>
              <WH size={21} weight={600} style={{ marginTop: 10 }}>Dwell 3 seconds after the damper end-switch reads closed</WH>
              <WT size={12.5} color="ink-soft" style={{ marginTop: 5, lineHeight: 1.45, maxWidth: 620 }}>
                The end-switch leads the blade seating on CRAH units — it signals closed before the damper is fully seated. Verifying immediately can sign off a damper that’s still cracked. Hold a 3s dwell, then re-read.
              </WT>
            </div>

            <div style={{ flex: 1, minHeight: 0, padding: 18, display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 18, overflow: 'hidden' }}>
              {/* provenance + applies-to */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
                <div>
                  <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 }}>applies to · auto-linked</WT>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {['CRAH-01 … CRAH-24', 'Spec 23-09 §2.7', 'Test L4-12 · Step 14', 'CRAH asset template'].map((c, i) => (
                      <WPill key={i} tone={i < 1 ? 'primary' : 'ink'} size="sm" seed={`a${i}`}>{c}</WPill>
                    ))}
                  </div>
                </div>

                <div>
                  <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 }}>provenance</WT>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      ['captured', 'B. Lee · voice · Step 14 · Mar 14', 'ai'],
                      ['merged from', '3 near-identical captures (units 4, 7, 12)', 'ink-soft'],
                      ['verified by', 'R. Vance · Lead CxA · Mar 15', 'ok'],
                    ].map(([k, v, tone], i) => (
                      <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <WT size={10} mono color="ink-faint" style={{ width: 78, flexShrink: 0, textTransform: 'uppercase', letterSpacing: 0.3 }}>{k}</WT>
                        <span style={{ width: 6, height: 6, borderRadius: 999, background: `var(--ui-${tone})`, flexShrink: 0 }} />
                        <WT size={11.5} weight={500}>{v}</WT>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ flex: 1 }} />
                <WBox seed="becamecheck" style={{ padding: 12, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, color: 'var(--ui-ok)' }}>✓</span>
                    <WT size={12} weight={600} color="ok">Promoted to a standing check</WT>
                  </div>
                  <WT size={11} color="ink-soft" style={{ marginTop: 4, lineHeight: 1.4 }}>Now Step 14a on the CRAH template — every tech is prompted, every unit going forward. The lesson can’t be missed.</WT>
                </WBox>
              </div>

              {/* impact + surfacing */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
                <WBox seed="impact" style={{ padding: 14 }}>
                  <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>impact since verified</WT>
                  <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                    <div>
                      <WH size={28} weight={700} mono>43</WH>
                      <WT size={10.5} color="ink-soft">times surfaced</WT>
                    </div>
                    <div>
                      <WH size={28} weight={700} mono color="ok">5</WH>
                      <WT size={10.5} color="ink-soft">repeat defects avoided</WT>
                    </div>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <WSparkline points={[2, 4, 3, 6, 5, 9, 8, 12, 11]} width={240} height={40} color="primary" />
                    <WT size={9.5} mono color="ink-faint" style={{ marginTop: 2 }}>surfaces / week — adoption climbing</WT>
                  </div>
                </WBox>

                <WBox seed="ack" style={{ padding: 13, flex: 1, minHeight: 0 }}>
                  <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 9 }}>who’s seen it</WT>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[['B. Lee', 'author', 'ok'], ['J. Okafor', 'acknowledged at Step 14', 'ok'], ['T. Ruiz', 'surfaced — not yet there', 'ai']].map(([n, s, tone], i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <WAvatar initials={n.split(' ').map(x => x[0]).join('')} size={22} seed={n} />
                        <div style={{ flex: 1 }}>
                          <WT size={11.5} weight={500}>{n}</WT>
                          <WT size={9.5} mono color={tone === 'ok' ? 'ok' : 'ai'}>{s}</WT>
                        </div>
                        {tone === 'ok' ? <span style={{ fontSize: 11, color: 'var(--ui-ok)' }}>✓</span> : null}
                      </div>
                    ))}
                  </div>
                </WBox>
              </div>
            </div>
          </WBox>
        </div>

        {/* ── right: surfaced just-in-time ─────────────────────────── */}
        <div style={{ width: 312, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          <WSectionLabel tone="primary">surfaced just-in-time</WSectionLabel>

          {/* the moment it reaches a tech */}
          <WBox seed="jit" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '9px 12px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-3)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, border: '1.5px solid var(--ui-ok)', color: 'var(--ui-ok)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>✓</span>
              <WT size={11.5} weight={600} style={{ flex: 1 }}>Step 14 · damper end-switch</WT>
              <WT size={9} mono color="ink-faint">T. Ruiz · now</WT>
            </div>
            <div style={{ padding: 12 }}>
              <WBox seed="popped" style={{ padding: 11, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11 }}>💡</span>
                  <WT size={10} mono color="ok" style={{ letterSpacing: 0.4 }}>VERIFIED LESSON · BEFORE YOU SIGN</WT>
                </div>
                <WT size={12} weight={500} style={{ marginTop: 6, lineHeight: 1.4 }}>Dwell 3s after it reads closed — the switch leads the blade. Re-read before signing.</WT>
                <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
                  <WBtn tone="ok" size="sm" style={{ flex: 1, justifyContent: 'center' }}>Got it</WBtn>
                  <WBtn variant="ghost" tone="ink-soft" size="sm">Why?</WBtn>
                </div>
              </WBox>
              <WT size={10} color="ink-soft" style={{ marginTop: 9, lineHeight: 1.4 }}>It appears <b>only at the gear &amp; step it’s about</b> — the tech meets it exactly when it matters, then it logs the acknowledgement.</WT>
            </div>
          </WBox>

          <WBox seed="reach" style={{ padding: 13, flex: 1, minHeight: 0 }}>
            <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 }}>how a verified lesson reaches people</WT>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {[
                ['At the step', 'inline on the matching test step / checklist item', 'primary'],
                ['In the mentor', 'grounds the AI mentor’s answers on that gear', 'ai'],
                ['In onboarding', 'auto-added to the path for that equipment type', 'primary'],
                ['Weekly digest', '“what we learned on DC-12” to the whole crew', 'ok'],
              ].map(([t, d, tone], i) => (
                <div key={i} style={{ display: 'flex', gap: 9 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: `var(--ui-${tone})`, marginTop: 4, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <WT size={12} weight={600}>{t}</WT>
                    <WT size={10.5} color="ink-soft" style={{ lineHeight: 1.35 }}>{d}</WT>
                  </div>
                </div>
              ))}
            </div>
          </WBox>
        </div>
      </div>

      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 190 }}>
        The wiki nobody opens is dead. A lesson only counts when it shows up at the gear — and logs that the tech saw it.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { KnowledgeBase });
