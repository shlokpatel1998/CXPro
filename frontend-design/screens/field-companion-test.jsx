/* screens/field-companion-test.jsx — FEATURE D
   FieldProceed — readiness gate before a test ("can I proceed?"), then step-by-step
   reading capture with voice / gauge-OCR and live out-of-range flags vs design values. */

const FC_TEST_NAV = [
  '§ today', 'My walk', 'Capture', 'Ask', 'Tests',
  '§ work', 'Assets', 'Checklists', 'Issues', 'Documents',
];

function GateRow({ label, detail, state }) {
  const ok = state === 'ok', warn = state === 'warn';
  const tone = ok ? 'ok' : warn ? 'warn' : 'ai';
  const glyph = ok ? '✓' : warn ? '!' : '✦';
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '9px 0', borderBottom: '1px dashed var(--ui-line)' }}>
      <span style={{ width: 20, height: 20, flexShrink: 0, borderRadius: 999, background: `var(--ui-${tone}-soft)`, border: `1px solid var(--ui-${tone}-line)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{glyph}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <WT size={12.5} weight={600}>{label}</WT>
        <WT size={11} color={warn ? 'warn' : 'ink-soft'} style={{ marginTop: 1, lineHeight: 1.35 }}>{detail}</WT>
      </div>
    </div>
  );
}

function ReadingRow({ label, value, unit, band, state, src }) {
  const tone = state === 'ok' ? 'ok' : 'warn';
  return (
    <WBox seed={`rd${label}`} style={{ padding: '10px 12px', borderColor: state === 'warn' ? 'var(--ui-warn-line)' : 'var(--ui-line)', background: state === 'warn' ? 'var(--ui-warn-soft)' : 'var(--ui-panel)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <WT size={11} color="ink-soft">{label}</WT>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 9, color: src === 'OCR' ? 'var(--ui-ai)' : 'var(--ui-primary)' }}>{src === 'OCR' ? '◎' : '🎙'}</span>
          <WT size={8.5} mono color="ink-faint">{src}</WT>
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
          <WH size={26} mono style={{ color: `var(--ui-${tone})` }}>{value}</WH>
          <WT size={12} color="ink-soft">{unit}</WT>
        </div>
        <div style={{ textAlign: 'right' }}>
          <WT size={9} mono color="ink-faint" style={{ letterSpacing: 0.3 }}>DESIGN</WT>
          <WT size={11} mono color={state === 'warn' ? 'warn' : 'ink-soft'} weight={500}>{band}</WT>
        </div>
      </div>
    </WBox>
  );
}

function FieldProceed() {
  const gate = [
    ['Pre‑functional signed', 'A‑ITR + B‑ITR closed & signed by BL · 2 days ago', 'ok'],
    ['Witnesses confirmed', 'MechCo (R. Salas) + Owner rep (T. Okafor) replied C', 'ok'],
    ['Test script loaded', 'L4 transfer · 12 steps · rev C (latest)', 'ok'],
    ['Upstream energized', '✦ PDU-04 fed from UPS-B — UPS-A still in test, not in path', 'ai'],
    ['LOTO / safe to touch', 'Arc‑flash PPE cat 2 · no active permits on this gear', 'ok'],
    ['Open deficiencies', '1 minor open (#2455 · label) — non‑blocking, CxA may proceed', 'warn'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Field companion', 'PDU-04 · L4']} role="CxA">
        <WConsole cells={[
          { tone: 'ok', label: 'checks passed', value: '5/6' },
          { tone: 'ai', label: 'live readings', value: '3' },
          { tone: 'warn', label: 'out of range', value: '1' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Tests" items={FC_TEST_NAV} />

        <div style={{ flex: 1, minWidth: 0, padding: 18, display: 'flex', gap: 16, minHeight: 0 }}>
          {/* ── readiness gate ── */}
          <div style={{ width: 380, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
            <div>
              <WSectionLabel tone="primary" dot>feature D · proceed‑check</WSectionLabel>
              <WT size={12.5} color="ink-soft" style={{ marginTop: 6 }}>One check before the walk over — so a wasted trip is impossible.</WT>
            </div>

            <WBox seed="gate" style={{ padding: 0, overflow: 'hidden', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              {/* verdict */}
              <div style={{ padding: 14, borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-ok-soft)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 12, background: 'var(--ui-ok)', color: 'var(--ui-on-ok)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 }}>✓</span>
                <div style={{ flex: 1 }}>
                  <WH size={20} style={{ color: 'var(--ui-ok)' }}>Clear to start L4</WH>
                  <WT size={11.5} color="ink-soft">PDU-04 · automatic transfer test · est. 40 min</WT>
                </div>
                <WStamp k="rev" v="C" />
              </div>
              {/* checks */}
              <div style={{ padding: '4px 14px 12px', flex: 1, minHeight: 0, overflow: 'hidden' }}>
                {gate.map((g, i) => <GateRow key={i} label={g[0]} detail={g[1]} state={g[2]} />)}
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <WBtn tone="ok" size="md" style={{ flex: 1, justifyContent: 'center' }}>Start test</WBtn>
                  <WBtn variant="outline" tone="ink-soft" size="md">Notify witnesses</WBtn>
                </div>
              </div>
            </WBox>
          </div>

          {/* ── live test runner ── */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
            <WBox seed="runner" style={{ flex: 1, minHeight: 0, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* runner header */}
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <WT size={10.5} mono color="ink-faint" style={{ letterSpacing: 0.6 }}>L4 · AUTOMATIC TRANSFER TEST</WT>
                  <WH size={17} style={{ marginTop: 2 }}>Step 4 of 12 · Simulate utility failure</WH>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <WPill tone="warn" seed="rec"><span className="wk-live-dot" style={{ width: 6, height: 6, marginRight: 4 }} />recording</WPill>
                  <WStamp k="elapsed" v="06:12" />
                </div>
              </div>
              <WBar value={(4 / 12) * 100} color="primary" height={4} style={{ borderRadius: 0 }} />

              <div style={{ flex: 1, minHeight: 0, padding: 16, display: 'flex', flexDirection: 'column', gap: 13, overflow: 'hidden' }}>
                {/* instruction */}
                <WBox seed="instr" style={{ padding: 13 }}>
                  <WT size={14} weight={500} style={{ lineHeight: 1.4 }}>Open the utility main to force a transfer. Record transfer time and the generator pickup, and confirm critical load is carried.</WT>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <WPill tone="ink" size="sm" seed="ref1">SOO §4.2</WPill>
                    <WPill tone="ink" size="sm" seed="ref2">script L4-PDU rev C</WPill>
                  </div>
                </WBox>

                {/* readings */}
                <div>
                  <WT size={10.5} mono color="ink-faint" style={{ letterSpacing: 0.6, marginBottom: 7 }}>CAPTURE READINGS · VOICE OR POINT AT THE GAUGE</WT>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                    <ReadingRow label="Transfer time" value="8.2" unit="s" band="≤ 10 s" state="ok" src="VOICE" />
                    <ReadingRow label="Output voltage" value="481" unit="V" band="480 ±2%" state="ok" src="OCR" />
                    <ReadingRow label="Gen pickup" value="11.4" unit="s" band="≤ 10 s" state="warn" src="VOICE" />
                  </div>
                </div>

                {/* AI out-of-range flag → ties back to capture */}
                <WBox seed="flag" style={{ padding: 12, borderColor: 'var(--ui-warn-line)', background: 'var(--ui-warn-soft)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <WIcon glyph="✦" color="warn" />
                    <div style={{ flex: 1 }}>
                      <WT size={12.5} weight={600} color="warn">Gen pickup 11.4 s exceeds design ≤ 10 s</WT>
                      <WT size={11} color="ink-soft" style={{ marginTop: 2, lineHeight: 1.4 }}>I can mark this step failed and open a deficiency on the generator controls (routed to the EPMS vendor), with these readings and the SOO clause attached.</WT>
                      <div style={{ display: 'flex', gap: 7, marginTop: 9 }}>
                        <WBtn tone="warn" size="sm">Fail step + log deficiency</WBtn>
                        <WBtn variant="outline" tone="ink-soft" size="sm">Re‑take reading</WBtn>
                        <WBtn variant="ghost" tone="ink-soft" size="sm">Within tolerance — pass</WBtn>
                      </div>
                    </div>
                  </div>
                </WBox>

                <div style={{ flex: 1 }} />
                {/* step nav */}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <WBtn variant="outline" tone="ink-soft" size="md">← Step 3</WBtn>
                  <div style={{ flex: 1 }} />
                  <WT size={11} color="ink-soft">8 steps remaining · ~28 min</WT>
                  <WBtn tone="primary" size="md">Save & next step →</WBtn>
                </div>
              </div>
            </WBox>
          </div>
        </div>
      </div>

      <WNote style={{ position: 'absolute', bottom: 14, right: 18, width: 176 }}>
        Readings checked against design the instant they’re captured — failures surface on the gear, not in review.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { FieldProceed, GateRow, ReadingRow });
