/* screens/field-companion-capture.jsx — FEATURE A (hero)
   FieldCapture — one button: photo + voice → AI classifies into the right record,
   routes it, pins it to the drawing, cites the spec. Closes the "log it at the trailer" gap. */

// reusable: a captured-photo placeholder with a flagged region
function FCPhoto({ tag, h = 150, flag = true }) {
  return (
    <div style={{ width: '100%', height: h, borderRadius: 10, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', position: 'relative', overflow: 'hidden' }}>
      <div className="wk-blueprint fine" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
      {flag ? <span style={{ position: 'absolute', top: '38%', left: '32%', width: 64, height: 44, border: '2px dashed var(--ui-warn)', borderRadius: 4, boxShadow: '0 0 0 3px color-mix(in oklab, var(--ui-warn) 16%, transparent)' }} /> : null}
      <WT size={9} mono color="ink-faint" style={{ position: 'absolute', bottom: 6, left: 8 }}>{tag}</WT>
      <span style={{ position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: 999, background: 'var(--ui-warn)' }} />
    </div>
  );
}

function FieldCapture() {
  const alts = [
    ['Deficiency', 'warn', true],
    ['Checklist result', 'ink-soft', false],
    ['Reading', 'ink-soft', false],
    ['Redline', 'ink-soft', false],
    ['RFI', 'ink-soft', false],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Field companion', 'Capture']} role="Field Tech">
        <WConsole cells={[
          { tone: 'ai', label: 'avg capture', value: '12s' },
          { tone: 'ok', label: 'auto‑routed', value: '96%' },
          { tone: 'warn', label: 'logged‑later', value: '0' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0, padding: 26, gap: 26, justifyContent: 'center', overflow: 'hidden' }}>
        {/* explainer */}
        <div style={{ width: 296, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <WSectionLabel tone="ai" dot>feature A · capture‑anything</WSectionLabel>
            <WBrandHeading size={32} style={{ marginTop: 10 }}>One button between <em>seeing</em> and <em>logging.</em></WBrandHeading>
            <WT size={12.5} color="ink-soft" style={{ marginTop: 9, lineHeight: 1.5 }}>
              The tech points the phone, holds the button, and talks. By the time they look back up, it’s a structured record — classified, routed to the right sub, pinned to the drawing, and citing the spec. Nothing waits for the trailer.
            </WT>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {[
              ['Knows where it is', 'Last QR scan + plan location auto‑tag the asset & pin the drawing — no typing.'],
              ['Classifies & routes', 'Photo + voice → deficiency vs. reading vs. redline; severity, discipline, ball‑in‑court.'],
              ['Cites as it files', 'Links the spec §, the design value, and the prior identical result it learned from.'],
            ].map(([t, d], i) => (
              <WBox key={i} seed={`cx${i}`} style={{ padding: 11 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WT size={12.5} weight={600}>{t}</WT>
                </div>
                <WT size={11} color="ink-soft" style={{ marginTop: 3, lineHeight: 1.35 }}>{d}</WT>
              </WBox>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <WBox seed="adopt" style={{ padding: 12, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <WT size={10.5} color="ai" style={{ lineHeight: 1.4 }}><b>Same engine, five outputs.</b> The crew never picks a form — they just capture. AI sorts it into the right place and a human confirms with one tap.</WT>
          </WBox>
        </div>

        {/* phone 1 — capturing */}
        <FieldPhone context="Hall A · near PDU-04" foot={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <WT size={10.5} color="ink-soft">Hold to capture · release to log</WT>
              <WT size={9} mono color="ai">listening · 0:08</WT>
            </div>
            <span style={{ width: 56, height: 56, borderRadius: 999, background: 'var(--ui-warn)', border: '4px solid var(--ui-warn-soft)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ width: 20, height: 20, borderRadius: 5, background: '#fff' }} />
            </span>
          </div>
        }>
          <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 11, minHeight: 0 }}>
            {/* live viewfinder */}
            <div style={{ position: 'relative' }}>
              <FCPhoto tag="CRAH-12 · condensate drain" h={188} />
              <span style={{ position: 'absolute', top: 8, left: 8, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 999, background: 'rgba(0,0,0,0.55)', color: '#fff', fontFamily: 'Geist Mono, monospace', fontSize: 9.5 }}>
                <span className="wk-live-dot" style={{ width: 6, height: 6, color: '#ff5a5a' }} /> REC
              </span>
            </div>

            {/* live transcript */}
            <WBox seed="trans" style={{ padding: 11, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)', flex: 1, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <WT size={9.5} mono color="ai" style={{ letterSpacing: 0.4 }}>✦ TRANSCRIBING</WT>
                {/* mini waveform */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                  {[7, 13, 9, 17, 11, 19, 8, 14, 10, 16, 6, 12, 9, 15].map((h, i) => (
                    <span key={i} style={{ width: 2.5, height: h, borderRadius: 2, background: 'var(--ui-ai)', opacity: 0.4 + (i % 3) * 0.2 }} />
                  ))}
                </div>
              </div>
              <WT size={12} color="ink" style={{ lineHeight: 1.45 }}>
                “CRAH‑12 condensate drain isn’t trapped — water’s pooling under the unit on the slab. Pretty steady drip.”<span style={{ color: 'var(--ui-ai)' }}> ▌</span>
              </WT>
            </WBox>

            <div style={{ display: 'flex', gap: 6 }}>
              <WPill tone="ink" seed="p1">📷 4 photos</WPill>
              <WPill tone="ink" seed="p2">◎ location locked</WPill>
              <WPill tone="ai" seed="p3">✦ asset matched</WPill>
            </div>
          </div>
        </FieldPhone>

        {/* phone 2 — AI result */}
        <FieldPhone context="Hall A · near PDU-04" foot={
          <div style={{ display: 'flex', gap: 8 }}>
            <WBtn variant="outline" tone="ink-soft" size="md" style={{ flex: 1, justifyContent: 'center' }}>Edit</WBtn>
            <WBtn tone="ai" size="md" style={{ flex: 2, justifyContent: 'center' }} icon={<span>✦</span>}>Looks right — file it</WBtn>
          </div>
        }>
          <div style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WT size={10} mono color="ai" style={{ letterSpacing: 0.4 }}>✦ CAPTURED — HERE’S WHAT I LOGGED</WT>
            </div>

            {/* classification switcher */}
            <div>
              <WT size={9.5} mono color="ink-faint" style={{ marginBottom: 5, letterSpacing: 0.4 }}>FILED AS · TAP TO RECLASSIFY</WT>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {alts.map(([n, tone, on], i) => (
                  <span key={i} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 9px', borderRadius: 7,
                    border: `1px solid ${on ? 'var(--ui-warn-line)' : 'var(--ui-line)'}`,
                    background: on ? 'var(--ui-warn-soft)' : 'var(--ui-panel)',
                    color: on ? 'var(--ui-warn)' : 'var(--ui-ink-faint)',
                    fontFamily: 'Geist, sans-serif', fontSize: 11, fontWeight: on ? 600 : 500,
                  }}>
                    {on ? <span style={{ fontSize: 9 }}>✦</span> : null}{n}
                  </span>
                ))}
              </div>
            </div>

            {/* the record */}
            <WBox seed="rec" style={{ padding: 0, overflow: 'hidden', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '9px 11px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <WT size={12.5} weight={700}>Issue #2471</WT>
                <div style={{ display: 'flex', gap: 5 }}>
                  <WPill tone="warn" size="sm" seed="sev">major</WPill>
                  <WPill tone="ink" size="sm" seed="disc">Mechanical</WPill>
                </div>
              </div>
              <div style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 9, flex: 1, minHeight: 0 }}>
                <WT size={12.5} weight={500} style={{ lineHeight: 1.35 }}>CRAH-12 condensate drain not trapped — standing water on slab.</WT>

                {/* AI-filled fields */}
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', rowGap: 6, columnGap: 10 }}>
                  {[
                    ['asset', 'CRAH-12 · Hall A', 'primary'],
                    ['routed to', 'MechCo · R. Salas', 'ai'],
                    ['drawing', 'M-204 · pinned ✓', 'primary'],
                    ['spec', '23-08-00 §3.4 traps', 'ai'],
                  ].map(([k, v, tone], i) => (
                    <React.Fragment key={i}>
                      <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.4, alignSelf: 'center' }}>{k}</WT>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontSize: 9, color: `var(--ui-${tone})` }}>✦</span>
                        <WT size={11.5} weight={500}>{v}</WT>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {/* pinned mini drawing */}
                <div style={{ position: 'relative', height: 56, borderRadius: 8, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', overflow: 'hidden', flexShrink: 0 }}>
                  <div className="wk-blueprint" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
                  <span style={{ position: 'absolute', top: 14, left: '34%', width: 14, height: 14, borderRadius: 999, background: 'var(--ui-warn)', border: '2px solid #fff', boxShadow: '0 0 0 3px color-mix(in oklab, var(--ui-warn) 25%, transparent)' }} />
                  <WT size={8.5} mono color="ink-faint" style={{ position: 'absolute', bottom: 5, left: 8 }}>M-204 · CRAH-12 location</WT>
                </div>
              </div>
            </WBox>
          </div>
        </FieldPhone>
      </div>

      <WNote style={{ position: 'absolute', bottom: 16, right: 20, width: 188 }}>
        Reclassify chips let the tech override AI in one tap — every correction trains the per‑project model.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { FieldCapture, FCPhoto });
