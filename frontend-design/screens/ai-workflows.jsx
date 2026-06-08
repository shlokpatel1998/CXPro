/* screens/ai-workflows.jsx — three CxAI workflow views:
   Extract (docs → data) · Generate (specs → test scripts) · Forecast (savings).
   Metrics illustrative. Uses SaveChip from ai-capabilities.jsx. */

const AI_NAV = [
  '§ project', 'Dashboard', 'Schedule', 'Team',
  '§ work', 'Assets', 'Checklists', 'Tests', 'Issues',
  '§ cxai', 'Agents', 'Extract', 'Generate', 'Forecast',
  '§ knowledge', 'Documents', 'Reports', 'Audit log',
];

// ── EXTRACT — drawings / specs / photos → structured asset register ──────────
function AIExtract() {
  const boxes = [
    { x: 8, y: 14, w: 20, h: 12, tag: 'PDU-04', conf: 'ok' },
    { x: 34, y: 10, w: 18, h: 11, tag: 'UPS-2A', conf: 'ok' },
    { x: 60, y: 16, w: 22, h: 13, tag: 'SWGR-1', conf: 'ok' },
    { x: 14, y: 44, w: 19, h: 12, tag: 'ATS-3', conf: 'warn' },
    { x: 42, y: 50, w: 20, h: 12, tag: 'GEN-2', conf: 'ok' },
    { x: 68, y: 46, w: 18, h: 14, tag: 'STS-7', conf: 'warn' },
  ];
  const rows = [
    ['PDU-04', 'Power distribution unit', '480V · 225 kVA · N+1', 96, 'E-401 @ B3', 'auto'],
    ['UPS-2A', 'Uninterruptible power supply', '500 kVA · double-conv', 94, 'E-402 @ C1', 'auto'],
    ['SWGR-1', 'Switchgear lineup', '4000A · 480V', 92, 'E-401 @ A2', 'auto'],
    ['GEN-2', 'Standby generator', '2.5 MW · diesel · NFPA 110', 90, 'E-405 @ D4', 'auto'],
    ['ATS-3', 'Automatic transfer switch', 'tag clash w/ register', 61, 'E-403 @ B2', 'review'],
    ['STS-7', 'Static transfer switch', 'rating illegible on sheet', 58, 'E-404 @ C3', 'review'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Extract']} role="CxA">
        <WConsole cells={[
          { tone: 'ai', label: 'parsing', value: '6 dwgs' },
          { tone: 'ok', label: 'high-conf', value: '71' },
          { tone: 'warn', label: 'review', value: '13' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Extract" items={AI_NAV} />

        {/* source viewer */}
        <div style={{ flex: 1.25, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, borderRight: '1px solid var(--ui-line)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <WPill tone="primary" filled seed="f1">E-401 · SLD</WPill>
              <WPill tone="ink" seed="f2">Mech schedule</WPill>
              <WPill tone="ink" seed="f3">Field photo · PDU-04</WPill>
            </div>
            <WStamp k="sheet" v="1 / 6" />
          </div>

          <WBox seed="canvas" style={{ flex: 1, position: 'relative', overflow: 'hidden', padding: 0 }}>
            <div className="wk-blueprint fine" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
            <div style={{ position: 'absolute', top: 10, left: 12 }}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>E-401 · one-line diagram · electrical</WT>
            </div>
            {boxes.map((b, i) => (
              <div key={i} style={{
                position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`,
                border: `1.5px ${b.conf === 'warn' ? 'dashed' : 'solid'} var(--ui-${b.conf})`,
                background: `color-mix(in oklab, var(--ui-${b.conf}) 10%, transparent)`,
                borderRadius: 4,
              }}>
                <span style={{
                  position: 'absolute', top: -9, left: 6, padding: '1px 6px', borderRadius: 3,
                  background: `var(--ui-${b.conf})`, color: `var(--ui-on-${b.conf})`,
                  fontFamily: 'Geist Mono, monospace', fontSize: 9.5, fontWeight: 600, whiteSpace: 'nowrap',
                }}>{b.tag}</span>
              </div>
            ))}
            <div style={{ position: 'absolute', bottom: 10, left: 12, display: 'flex', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, border: '1.5px solid var(--ui-ok)', background: 'color-mix(in oklab, var(--ui-ok) 10%, transparent)', borderRadius: 2 }} />
                <WT size={11} color="ink-soft">high confidence</WT>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, border: '1.5px dashed var(--ui-warn)', borderRadius: 2 }} />
                <WT size={11} color="ink-soft">needs review</WT>
              </div>
            </div>
          </WBox>

          <WBox seed="src-note" style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ui-ai-soft)', borderColor: 'var(--ui-ai-line)' }}>
            <WIcon glyph="✦" color="ai" />
            <WT size={12} color="ink-soft" style={{ flex: 1 }}>Reading drawings, equipment schedules <b style={{ color: 'var(--ui-ink)' }}>and</b> field photos together — nameplate values cross-checked against the SLD before a tag is created.</WT>
          </WBox>
        </div>

        {/* results */}
        <div style={{ width: 540, flexShrink: 0, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--ui-panel-2)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <WH size={18}>84 assets detected</WH>
              <WT size={12} color="ink-soft">71 high-confidence · 13 need review</WT>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <WPill tone="primary" filled seed="r1">all</WPill>
              <WPill tone="warn" seed="r2">review 13</WPill>
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7, overflow: 'hidden' }}>
            {rows.map(([tag, type, attr, conf, src, st], i) => {
              const review = st === 'review';
              return (
                <WBox key={i} seed={`row${i}`} style={{ padding: 10, borderColor: review ? 'var(--ui-warn-line)' : 'var(--ui-line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <WT size={13} mono weight={600}>{tag}</WT>
                    <WT size={12} color="ink-soft" style={{ flex: 1 }}>{type}</WT>
                    {review
                      ? <WPill tone="warn" size="sm">review</WPill>
                      : <WPill tone="ok" size="sm">auto</WPill>}
                  </div>
                  <WT size={11.5} color={review ? 'warn' : 'ink-soft'} style={{ marginTop: 4 }}>{attr}</WT>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 7 }}>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <WBar value={conf} color={review ? 'warn' : 'ok'} height={5} />
                      <WT size={10.5} mono color={review ? 'warn' : 'ok'} style={{ width: 30 }}>{conf}%</WT>
                    </div>
                    <SaveChip tone="primary">src · {src}</SaveChip>
                  </div>
                </WBox>
              );
            })}
          </div>

          <WBox seed="commit" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <div>
              <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>vs. manual entry</WT>
              <WT size={13} weight={600} style={{ marginTop: 2 }}>≈ 11 h → 18 min / hall</WT>
            </div>
            <WBtn tone="ai" size="md">Verify &amp; commit 71</WBtn>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

// ── GENERATE — specs → L1–L5 test scripts / checklists ──────────────────────
function AIGenerate() {
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Generate']} role="CxA">
        <WConsole cells={[
          { tone: 'ai', label: 'engine', value: 'CxAI' },
          { tone: 'ok', label: 'library', value: '1.9k' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Generate" items={AI_NAV} />

        {/* scope builder */}
        <div style={{ width: 360, flexShrink: 0, padding: 16, display: 'flex', flexDirection: 'column', gap: 14, borderRight: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
          <div>
            <WSectionLabel tone="ai" dot>2-click generator</WSectionLabel>
            <WH size={18} style={{ marginTop: 8 }}>Generate test script</WH>
            <WT size={12} color="ink-soft" style={{ marginTop: 2 }}>Pick equipment + level — the engine drafts a standards-cited script from the attached specs.</WT>
          </div>

          {[
            ['equipment type', ['PDU', 'UPS', 'CRAH', 'Generator', 'Switchgear']],
            ['uptime tier', ['Tier II', 'Tier III', 'Tier IV']],
            ['commissioning level', ['L1 FAT', 'L3 Pre-func', 'L4 FPT', 'L5 IST']],
          ].map(([label, opts], i) => (
            <div key={i}>
              <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{label}</WT>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {opts.map((o, j) => {
                  const sel = (i === 0 && j === 0) || (i === 1 && j === 1) || (i === 2 && j === 2);
                  return <WPill key={j} tone={sel ? 'primary' : 'ink'} filled={sel} seed={`o${i}${j}`}>{o}</WPill>;
                })}
              </div>
            </div>
          ))}

          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>standards · auto-cited</WT>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['ASHRAE 202', 'NETA ATS', 'NFPA 110', 'Uptime Tier'].map((s, i) => (
                <WPill key={i} tone="ai" seed={`s${i}`}>✦ {s}</WPill>
              ))}
            </div>
          </div>

          <div>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>source documents</WT>
            {['Spec 26 05 00 · submittal', 'PDU-04 cut sheet · rev C'].map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px dashed var(--ui-line)' }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, border: '1.4px solid var(--ui-line-strong)' }} />
                <WT size={12}>{d}</WT>
              </div>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <WBtn tone="ai" size="lg" block icon={<span>✦</span>}>Generate script</WBtn>
          <WT size={11} color="ink-faint" mono style={{ textAlign: 'center' }}>~90 sec · vs. 4 h manual authoring</WT>
        </div>

        {/* generated preview */}
        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <WH size={20}>PDU-04 · L4 Functional Performance Test</WH>
                <WPill tone="ai" filled seed="dr"><WLiveDot tone="on-ai" size={5} /> draft</WPill>
              </div>
              <WT size={12} color="ink-soft" style={{ marginTop: 4 }}>Tier III · 480V / 225 kVA · 14 steps · generated from 2 sources · every step cites a standard</WT>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <WBtn variant="outline" tone="ink-soft" size="sm">Regenerate</WBtn>
              <WBtn tone="primary" size="sm">Save to Template Center</WBtn>
            </div>
          </div>

          <WBox seed="script" style={{ flex: 1, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {[
              ['A · Pre-test verification', [
                ['Confirm PDU isolated and LOTO applied per site MOP', 'LOTO verified, zero-energy confirmed', 'NFPA 70E'],
                ['Verify input/output breaker ratings vs. nameplate', 'Matches cut sheet rev C — 225 kVA', 'Spec 26 05 00'],
              ]],
              ['B · Functional sequence', [
                ['Energize primary; record input voltage all phases', '480V ±2% balanced across A/B/C', 'NETA ATS 7.16'],
                ['Apply 25 / 50 / 75 / 100% load via load bank', 'Output stable, THD < 5% at each step', 'ASHRAE 202'],
                ['Initiate utility-loss; confirm transfer to UPS bus', 'Transfer < 10 ms, no load drop', 'Uptime Tier III'],
              ]],
              ['C · Integrated checks', [
                ['Validate BMS/EPMS alarm + metering points', 'All points map & alarm correctly', 'Spec 25 90 00'],
              ]],
            ].map(([sec, steps], i) => (
              <div key={i} style={{ borderBottom: '1px solid var(--ui-line)' }}>
                <div style={{ padding: '8px 14px', background: 'var(--ui-panel-3)' }}>
                  <WT size={11.5} mono weight={600} color="ink-soft" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>{sec}</WT>
                </div>
                {steps.map(([step, accept, cite], j) => (
                  <div key={j} style={{ display: 'flex', gap: 10, padding: '9px 14px', borderTop: j > 0 ? '1px dashed var(--ui-line)' : 'none' }}>
                    <span style={{ width: 16, height: 16, borderRadius: 3, border: '1.4px solid var(--ui-line-strong)', flexShrink: 0, marginTop: 1 }} />
                    <div style={{ flex: 1 }}>
                      <WT size={12.5}>{step}</WT>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <WT size={11} color="ok">✓ accept: {accept}</WT>
                      </div>
                    </div>
                    <SaveChip tone="ai">✦ {cite}</SaveChip>
                  </div>
                ))}
              </div>
            ))}
          </WBox>

          <WBox seed="gen-roi" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <WT size={12.5} color="ink-soft">Reused across 24 identical PDUs in this hall →</WT>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <WT size={13} weight={600}>~96 authoring hours saved</WT>
              <WH size={20} style={{ color: 'var(--ui-ok)' }}>~$8.6k</WH>
            </div>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

// ── FORECAST — analyze & save money ─────────────────────────────────────────
function AIForecast() {
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'CxAI · Forecast']} role="Owner Rep">
        <WConsole cells={[
          { tone: 'ai', label: 'model', value: 'live' },
          { tone: 'ok', label: 'updated', value: '2m' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="Forecast" items={AI_NAV} />

        <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
          {/* savings hero */}
          <WBox seed="hero" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <WSectionLabel tone="ok" dot>projected savings · DC-12</WSectionLabel>
              <WT size={13} color="ink-soft" style={{ maxWidth: 460 }}>Modeled from current burn, test pass rates and crew utilization — refreshed live as results post.</WT>
            </div>
            <div style={{ display: 'flex', gap: 28 }}>
              <div><WH size={30} style={{ color: 'var(--ui-ok)' }}>$1.6M</WH><WT size={11} color="ink-soft">total avoided</WT></div>
              <div><WH size={30} style={{ color: 'var(--ui-ok)' }}>−9 d</WH><WT size={11} color="ink-soft">schedule pulled in</WT></div>
              <div><WH size={30} style={{ color: 'var(--ui-ok)' }}>1,180 h</WH><WT size={11} color="ink-soft">admin removed</WT></div>
            </div>
          </WBox>

          {/* top analysis row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <WBox seed="ctf" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <WAI compact>cost-to-finish</WAI>
                <WT size={11} color="ink-faint">live burn vs. plan</WT>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginTop: 8 }}>
                <div>
                  <WH size={28}>$1.42M</WH>
                  <WT size={11.5} color="ink-soft">remaining · vs $1.31M plan</WT>
                  <WT size={11.5} color="warn" style={{ marginTop: 2 }}>+$94k variance — AHU rework</WT>
                </div>
                <div style={{ flex: 1 }}>
                  <WSparkline points={[40, 35, 33, 30, 26, 23, 19, 15, 13, 11]} width={260} height={56} color="primary" />
                </div>
              </div>
            </WBox>

            <WBox seed="risk" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <WAI compact>go-live risk · Aug 14</WAI>
                <WT size={11} color="ink-faint">Tier III · IST gating</WT>
              </div>
              <div style={{ display: 'flex', gap: 14, marginTop: 8, alignItems: 'center' }}>
                <WDonut value={72} size={66} color="warn" label="confidence" />
                <div style={{ flex: 1 }}>
                  <WT size={12.5}>Forecast <b style={{ color: 'var(--ui-warn)' }}>Aug 17 (+3 d)</b>. Drivers: BMS integration scope, PDU-04 rework.</WT>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <WPill tone="ai" filled seed="wi1">run “what-if”</WPill>
                    <WPill tone="primary" seed="wi2">view drivers</WPill>
                  </div>
                </div>
              </div>
            </WBox>
          </div>

          {/* failure prediction + crew leveling */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 14, flex: 1, minHeight: 0 }}>
            <WBox seed="fail" style={{ padding: 14, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WH size={15}>Failure prediction</WH>
                </div>
                <WT size={11} color="ink-soft">assets likely to fail L4 — pre-empt before witness</WT>
              </div>
              <WT size={11.5} color="ink-soft" style={{ marginTop: 4, marginBottom: 8 }}>Each avoided re-test saves a vendor mobilization + a CxA witness slot.</WT>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1, minHeight: 0 }}>
                {[
                  ['CRAH-12', 'chilled-water valve hysteresis pattern', 78, 'pre-balance loop'],
                  ['ATS-3', 'transfer-time drift across last 4 units', 64, 're-check timing relay'],
                  ['PDU-04', 'ground-fault sensor flagged twice', 59, 'verify CT polarity'],
                  ['UPS-2A', 'battery runtime trending low', 41, 'load-test string 2'],
                ].map(([tag, why, p, fix], i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: '1px dashed var(--ui-line)' }}>
                    <WT size={12.5} mono weight={600} style={{ width: 64 }}>{tag}</WT>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <WT size={12}>{why}</WT>
                      <WT size={11} color="ai" style={{ marginTop: 1 }}>→ {fix}</WT>
                    </div>
                    <div style={{ width: 70, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <WBar value={p} color={p > 65 ? 'warn' : 'ai'} height={5} />
                      <WT size={10.5} mono color={p > 65 ? 'warn' : 'ai'}>{p}%</WT>
                    </div>
                  </div>
                ))}
              </div>
            </WBox>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
              <WBox seed="crew" style={{ padding: 14, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <WIcon glyph="✦" color="ai" />
                  <WH size={15}>Crew &amp; resource leveling</WH>
                </div>
                <WT size={11.5} color="ink-soft" style={{ marginTop: 4 }}>Proposed re-sequence batches PDU witness tests into 2 vendor visits instead of 6.</WT>
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <div style={{ flex: 1 }}>
                    <WT size={11} color="ink-soft">witness days</WT>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <WT size={13} color="ink-faint" style={{ textDecoration: 'line-through' }}>18</WT>
                      <WH size={22} style={{ color: 'var(--ui-ok)' }}>11</WH>
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <WT size={11} color="ink-soft">truck-rolls</WT>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <WT size={13} color="ink-faint" style={{ textDecoration: 'line-through' }}>6</WT>
                      <WH size={22} style={{ color: 'var(--ui-ok)' }}>2</WH>
                    </div>
                  </div>
                </div>
                <WBtn tone="ai" size="sm" style={{ marginTop: 12 }} block>Apply re-sequence</WBtn>
              </WBox>

              <WBox seed="save-sum" style={{ padding: 14, borderColor: 'var(--ui-ok-line)', background: 'var(--ui-ok-soft)' }}>
                <WT size={10.5} mono color="ok" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>from these two actions</WT>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                  <WH size={26} style={{ color: 'var(--ui-ok)' }}>~$214k</WH>
                  <WT size={12} color="ink-soft">+ 4 days recovered</WT>
                </div>
              </WBox>
            </div>
          </div>
        </div>
      </div>

      <WNote style={{ position: 'absolute', bottom: 16, right: 18, width: 150 }}>
        forecasts propose — CxA still owns the call on readiness & sign-off.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { AIExtract, AIGenerate, AIForecast });
