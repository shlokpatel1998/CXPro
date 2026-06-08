/* screens/field-companion.jsx — Field Companion: research synthesis + hero capture screen
   FieldPhone   — clean app-chrome phone (NOT the SMS messaging phone)
   FieldPriorities — pain-point research → ranked, highest-value AI feature shortlist
   FieldCapture — the #1 feature: one-button photo+voice → classified, routed, cited record
   Matches the low-fi wireframe kit. Metrics illustrative. */

// ── Shared field-app phone shell ────────────────────────────────────────────
function FieldPhone({ title = 'CX Pro · Field', context, children, foot, w = 300, h = 600 }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: 36, background: 'var(--ui-panel)',
      border: '2.5px solid var(--ui-line-strong)', boxShadow: 'var(--ui-shadow)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0,
    }}>
      {/* status bar */}
      <div style={{ height: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', flexShrink: 0 }}>
        <WT size={10.5} mono weight={600}>9:41</WT>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: 8.5, color: 'var(--ui-warn)' }}>offline · queued</span>
          <span style={{ width: 14, height: 8, border: '1px solid var(--ui-ink-soft)', borderRadius: 2 }} />
        </div>
      </div>
      {/* app header w/ live location context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', flexShrink: 0 }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--ui-ink)', color: 'var(--ui-panel)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>✦</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <WT size={12.5} weight={600}>{title}</WT>
          {context ? <WT size={9.5} color="ai" mono style={{ letterSpacing: 0.2 }}>◎ {context}</WT> : null}
        </div>
        <WAvatar initials="BL" size={24} seed="bl" />
      </div>
      {/* body */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)', overflow: 'hidden' }}>
        {children}
      </div>
      {/* optional bottom action bar */}
      {foot ? (
        <div style={{ padding: '9px 12px', borderTop: '1px solid var(--ui-line)', background: 'var(--ui-panel)', flexShrink: 0 }}>{foot}</div>
      ) : null}
    </div>
  );
}

// little evidence/frequency chip for the research board
function FCChip({ children, tone = 'ink-soft' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 6px', borderRadius: 4,
      background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, border: `1px solid var(--ui-${tone}-line)`,
      fontFamily: 'Geist Mono, ui-monospace, monospace', fontSize: 9, fontWeight: 500, letterSpacing: 0.2,
      lineHeight: 1.3, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// RESEARCH BOARD — field pain points → ranked, highest-value AI features
// ════════════════════════════════════════════════════════════════════════════
function FieldPriorities() {
  const pains = [
    ['Capture happens later, at the trailer', 'Tech spots a deficiency, photographs it, then re-logs + classifies + routes it hours later — or never. Findings evaporate.', 'every day', 'warn', 'kills A'],
    ['As-built drifts from as-documented', 'What’s installed ≠ the drawing ≠ the test script. IST flags intended changes & misses real gaps — the #1 source of rework.', 'high rework', 'warn', 'kills A'],
    ['Walking blind', 'Hundreds of assets across halls. No spatial sense of what’s mine, what’s next, or what I could knock out while I’m standing here.', 'daily waste', 'ai', 'kills B'],
    ['Lookups stall the work', 'Torque spec, MERV rating, breaker setting, sequence-of-ops — buried in 300-page PDFs on a 6" screen, or a phone call to the trailer.', 'hourly', 'ai', 'kills C'],
    ['Wasted trips to gear', 'Show up to test, can’t proceed: pre-func unsigned, witness no-show, a prior deficiency still open, gear not energized, LOTO unclear.', 'costly', 'warn', 'kills B·D'],
    ['Readings keyed in by hand', 'Meter / gauge / load-bank values transcribed later → errors, and out-of-range values aren’t caught while the tech is still on the gear.', 'error-prone', 'ai', 'kills D'],
    ['End-of-day write-ups', 'The daily field report is manual; the morning coordination huddle needs status that’s already stale by the time it’s typed.', 'every day', 'ink-soft', 'kills A'],
    ['No signal on the floor', 'Concrete halls, basements, Faraday-cage gear rooms. Anything that needs a live connection is dead weight in the field.', 'constant', 'ink-soft', 'baseline'],
  ];

  // scatter: [label, effortX 0..1, impactY 0..1, tone, building?]
  const feats = [
    ['Capture‑anything', 0.46, 0.93, 'ai', true],
    ['Ask the project', 0.24, 0.78, 'primary', true],
    ['My Walk', 0.74, 0.84, 'primary', true],
    ['Proceed‑check + readings', 0.55, 0.7, 'primary', true],
    ['Daily report draft', 0.2, 0.52, 'ok', true],
    ['AR overlay on gear', 0.92, 0.6, 'ink-faint', false],
    ['Wearable / voice‑only', 0.84, 0.38, 'ink-faint', false],
  ];

  const build = [
    ['A', 'Capture‑anything', 'ai', 'One button. Photo + voice → AI classifies into the right record (deficiency, checklist result, reading, redline, RFI), routes it, pins it to the drawing, cites the spec. Closes the trailer gap.', 'pain 1·2·7'],
    ['B', 'My Walk · spatial today', 'primary', 'A bay map of just my work, AI‑sequenced into an efficient route, with “while you’re here” nearby items and a live can‑I‑proceed check per stop.', 'pain 3·5'],
    ['C', 'Ask the project', 'primary', 'Grounded, cited voice Q&A over drawings, specs & sequence‑of‑ops. Works offline on a cached project brain. No more phone calls to the trailer.', 'pain 4'],
    ['D', 'Proceed‑check + live readings', 'ok', 'Readiness gate before a test, then step‑by‑step capture with voice / gauge‑OCR and live out‑of‑range flags against design values.', 'pain 5·6'],
  ];

  const W = 1440, Hh = 1000;
  return (
    <WFrame style={{ width: '100%', height: '100%', padding: 34, background: 'var(--ui-bg)', display: 'flex', flexDirection: 'column', gap: 20, overflow: 'hidden' }}>
      {/* header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexShrink: 0 }}>
        <div style={{ maxWidth: 760 }}>
          <WSectionLabel tone="ai" dot>field companion · research → priorities</WSectionLabel>
          <WBrandHeading size={46} style={{ marginTop: 12 }}>Most Cx tools are built for the trailer. <em>The floor is where it’s won.</em></WBrandHeading>
          <WT size={13} color="ink-soft" style={{ marginTop: 10, maxWidth: 660, lineHeight: 1.5 }}>
            Commissioning is document‑heavy, repetitive and sequence‑driven — exactly the work AI lifts best. We mapped where the field actually loses time, then ranked the AI surfaces that recover the most of it. Engineers still make every call; AI removes the admin lag and blind spots between them.
          </WT>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end', flexShrink: 0 }}>
          <WConsole cells={[
            { tone: 'warn', label: 'pains mapped', value: '8' },
            { tone: 'ai', label: 'features ranked', value: '7' },
            { tone: 'ok', label: 'building', value: '4' },
          ]} />
          <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>persona · CxA / field tech / trade</WT>
          <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>device · phone + tablet · offline‑first</WT>
        </div>
      </div>

      {/* main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1.05fr 0.95fr', gap: 16, flex: 1, minHeight: 0 }}>

        {/* ── pain points ─────────────────────────────── */}
        <WBox seed="pains" style={{ padding: 18, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WSectionLabel tone="warn">01 · what slows the floor down</WSectionLabel>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
            {pains.map(([t, d, freq, tone, kill], i) => (
              <div key={i} style={{ display: 'flex', gap: 11 }}>
                <span style={{ width: 22, height: 22, flexShrink: 0, borderRadius: 6, background: 'var(--ui-panel-3)', border: '1px solid var(--ui-line)', color: 'var(--ui-ink-faint)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 11, fontWeight: 600 }}>{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <WT size={13} weight={600}>{t}</WT>
                    <FCChip tone={tone}>{freq}</FCChip>
                  </div>
                  <WT size={11} color="ink-soft" style={{ marginTop: 2, lineHeight: 1.4 }}>{d}</WT>
                </div>
              </div>
            ))}
          </div>
        </WBox>

        {/* ── priority matrix ─────────────────────────── */}
        <WBox seed="matrix" style={{ padding: 18, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <WSectionLabel tone="primary">02 · impact vs. build effort</WSectionLabel>
            <WT size={10} mono color="ink-faint">● building &nbsp; ○ later</WT>
          </div>

          <div style={{ flex: 1, position: 'relative', marginTop: 16, minHeight: 0 }}>
            {/* plot frame */}
            <div className="wk-well" style={{ position: 'absolute', inset: '0 8px 26px 30px', borderRadius: 8, overflow: 'hidden' }}>
              {/* quadrant grid */}
              <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'var(--ui-line)' }} />
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'var(--ui-line)' }} />
              {/* quadrant labels */}
              <WT size={9} mono color="ok" style={{ position: 'absolute', top: 7, left: 9, letterSpacing: 0.4 }}>QUICK WINS</WT>
              <WT size={9} mono color="ai" style={{ position: 'absolute', top: 7, right: 9, letterSpacing: 0.4, textAlign: 'right' }}>BIG BETS</WT>
              <WT size={9} mono color="ink-faint" style={{ position: 'absolute', bottom: 7, left: 9, letterSpacing: 0.4 }}>FILL‑INS</WT>
              <WT size={9} mono color="ink-faint" style={{ position: 'absolute', bottom: 7, right: 9, letterSpacing: 0.4, textAlign: 'right' }}>MONEY PIT</WT>

              {/* dots */}
              {feats.map(([label, x, y, tone, on], i) => (
                <div key={i} style={{ position: 'absolute', left: `${8 + x * 84}%`, top: `${8 + (1 - y) * 84}%`, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                  <span style={{
                    width: on ? 13 : 11, height: on ? 13 : 11, borderRadius: 999, flexShrink: 0,
                    background: on ? `var(--ui-${tone})` : 'transparent',
                    border: `2px solid var(--ui-${tone}${on ? '' : '-line'})`,
                    boxShadow: on ? `0 0 0 4px var(--ui-${tone}-soft)` : 'none',
                  }} />
                  <WT size={10.5} weight={on ? 600 : 400} color={on ? 'ink' : 'ink-faint'} style={{ background: 'var(--ui-panel-3)', padding: '0 3px', borderRadius: 3 }}>{label}</WT>
                </div>
              ))}
            </div>
            {/* axis labels */}
            <WT size={9.5} mono color="ink-faint" style={{ position: 'absolute', left: 30, right: 8, bottom: 6, textAlign: 'center', letterSpacing: 0.6 }}>BUILD EFFORT →</WT>
            <WT size={9.5} mono color="ink-faint" style={{ position: 'absolute', left: -2, top: '45%', transform: 'rotate(-90deg)', transformOrigin: 'left', letterSpacing: 0.6, whiteSpace: 'nowrap' }}>FIELD IMPACT →</WT>
          </div>

          <WBox seed="why" style={{ padding: 11, marginTop: 8, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <WT size={10.5} color="ai" style={{ lineHeight: 1.4 }}><b>Why AI here, not a chatbot:</b> these are control workflows — capture, classify, route, check against design. AI cuts the admin lag; the human still signs.</WT>
          </WBox>
        </WBox>

        {/* ── shortlist ──────────────────────────────── */}
        <WBox seed="build" style={{ padding: 18, display: 'flex', flexDirection: 'column', minHeight: 0, borderColor: 'var(--ui-ai-line)' }}>
          <WSectionLabel tone="ai" dot>03 · what we’re building</WSectionLabel>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
            {build.map(([k, t, tone, d, kills], i) => (
              <WBox key={i} seed={`bd${i}`} style={{ padding: 12, borderColor: i === 0 ? 'var(--ui-ai-line)' : 'var(--ui-line)', background: i === 0 ? 'var(--ui-ai-soft)' : 'var(--ui-panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 20, height: 20, flexShrink: 0, borderRadius: 6, background: `var(--ui-${tone})`, color: `var(--ui-on-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 11, fontWeight: 700 }}>{k}</span>
                  <WT size={13.5} weight={600} style={{ flex: 1 }}>{t}</WT>
                  {i === 0 ? <WPill tone="ai" size="sm" seed="top">★ highest</WPill> : null}
                </div>
                <WT size={11} color="ink-soft" style={{ marginTop: 6, lineHeight: 1.4 }}>{d}</WT>
                <FCChip tone="ink-soft" >{kills}</FCChip>
              </WBox>
            ))}
          </div>
        </WBox>
      </div>

      {/* design principles strip */}
      <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, alignSelf: 'center', writingMode: 'horizontal-tb', flexShrink: 0 }}>field rules →</WT>
        {[
          ['Offline‑first', 'queue & sync; never block on signal'],
          ['Glove‑size targets', '≥44px hit areas, one‑handed reach'],
          ['Voice & camera first', 'hands are busy and dirty'],
          ['Always cite the source', 'spec §, drawing, prior result'],
          ['AI drafts, human signs', 'nothing auto‑submits to the record'],
        ].map(([t, d], i) => (
          <WBox key={i} seed={`pr${i}`} style={{ padding: '9px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <WT size={12} weight={600}>{t}</WT>
            <WT size={10.5} color="ink-soft">{d}</WT>
          </WBox>
        ))}
      </div>
    </WFrame>
  );
}

Object.assign(window, { FieldPhone, FieldPriorities, FCChip });
