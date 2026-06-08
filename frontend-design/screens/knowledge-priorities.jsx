/* screens/knowledge-priorities.jsx — Knowledge & Onboarding: research synthesis board
   KnowledgePriorities — the lead-tech bottleneck → ranked → the 4 surfaces we build.
   Mirrors FieldPriorities. Metrics illustrative. */

function KnowledgePriorities() {
  const pains = [
    ['The lead tech is the bottleneck', 'One senior CxA holds the nuance. Juniors queue for answers, work stalls, and the knowledge never scales past the person.', 'single point', 'warn', 'kills A·C'],
    ['Ramp takes months, not weeks', 'A new tech needs a project or two before they catch the subtle stuff — sequence-of-ops gotchas, gear quirks, what “good” looks like.', '8–12 mo', 'warn', 'kills C·D'],
    ['Nuance lives in people’s heads', '“Always re-check the damper end-switch before you sign it.” Never written down — and it walks out the door when someone leaves.', 'tribal', 'warn', 'kills A·B'],
    ['The same mistakes repeat', 'A deficiency caught on PDU-01 reappears on PDU-09 because the fix never became a standard check on that asset type.', 'rework', 'warn', 'kills B'],
    ['Lessons-learned happens too late', 'The closeout retro captures lessons after the project — when they can’t help the project that just paid to learn them.', 'post-mortem', 'ink-soft', 'kills A'],
    ['Onboarding is generic & off-floor', 'Slide decks and 300-page PDFs, disconnected from the actual gear the tech will be standing in front of tomorrow.', 'off-floor', 'ai', 'kills D'],
    ['No view of who’s cleared for what', 'Leads can’t see at a glance which juniors are signed off to run an L4 unwitnessed — so they over-supervise or under-cover.', 'blind', 'ink-soft', 'kills D'],
    ['Corrections don’t teach', 'AI or the lead fixes a junior’s classification or reading — but the junior never learns the why, so they repeat it.', 'no feedback', 'ai', 'kills C'],
  ];

  // scatter: [label, effortX 0..1, impactY 0..1, tone, building?]
  const feats = [
    ['Lessons in the flow', 0.3, 0.94, 'ai', true],
    ['Verified knowledge base', 0.5, 0.82, 'primary', true],
    ['AI mentor · the “why”', 0.66, 0.88, 'ai', true],
    ['Competency ladder', 0.52, 0.66, 'primary', true],
    ['Onboarding paths', 0.6, 0.5, 'ok', true],
    ['VR / sim training', 0.93, 0.55, 'ink-faint', false],
    ['Cert tracking (NICET)', 0.28, 0.32, 'ink-faint', false],
  ];

  const build = [
    ['A', 'Lessons Learned · in the flow', 'ai', 'One button on any step, test, issue or asset. Voice or text + photo → AI tags it to the equipment, phase & discipline. Visible immediately, badged unverified until a lead promotes it.', 'pain 1·3·5'],
    ['B', 'Verified knowledge base', 'primary', 'Raw captures → reviewed → trusted lessons, tied to the asset register and surfaced just-in-time at the same gear next time — not buried in a wiki nobody opens.', 'pain 3·4'],
    ['C', 'AI mentor in the flow', 'ai', 'Explains the why and the nuance as juniors work, grounded in verified lessons + specs. Every correction becomes a 20-second micro-lesson the tech actually sees.', 'pain 1·2·8'],
    ['D', 'Competency ladder + onboarding', 'primary', 'A live skills matrix per tech — what they’re signed off to do, where the gaps are — that builds a personalized learning path tied to the real equipment they’ll touch.', 'pain 2·6·7'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', padding: 34, background: 'var(--ui-bg)', display: 'flex', flexDirection: 'column', gap: 20, overflow: 'hidden' }}>
      {/* header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexShrink: 0 }}>
        <div style={{ maxWidth: 780 }}>
          <WSectionLabel tone="primary" dot>knowledge &amp; onboarding · research → priorities</WSectionLabel>
          <WBrandHeading size={46} style={{ marginTop: 12 }}>Your best engineer can only stand in one hall. <em>Their judgment shouldn’t.</em></WBrandHeading>
          <WT size={13} color="ink-soft" style={{ marginTop: 10, maxWidth: 700, lineHeight: 1.5 }}>
            Commissioning quality rides on a handful of senior techs whose nuance lives in their heads. Juniors ramp slowly, the same mistakes recur across halls, and lessons get written down only at closeout. We mapped where that judgment leaks, then ranked the surfaces that capture it in the flow and feed it back — so the team gets better while it works, not after.
          </WT>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end', flexShrink: 0 }}>
          <WConsole cells={[
            { tone: 'warn', label: 'gaps mapped', value: '8' },
            { tone: 'primary', label: 'surfaces ranked', value: '7' },
            { tone: 'ok', label: 'building', value: '4' },
          ]} />
          <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>persona · junior tech ⇄ lead CxA</WT>
          <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>loop · capture → verify → surface → learn</WT>
        </div>
      </div>

      {/* main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1.05fr 0.95fr', gap: 16, flex: 1, minHeight: 0 }}>

        {/* ── gaps ─────────────────────────────── */}
        <WBox seed="gaps" style={{ padding: 18, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WSectionLabel tone="warn">01 · where judgment leaks</WSectionLabel>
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
            <div className="wk-well" style={{ position: 'absolute', inset: '0 8px 26px 30px', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'var(--ui-line)' }} />
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'var(--ui-line)' }} />
              <WT size={9} mono color="ok" style={{ position: 'absolute', top: 7, left: 9, letterSpacing: 0.4 }}>QUICK WINS</WT>
              <WT size={9} mono color="ai" style={{ position: 'absolute', top: 7, right: 9, letterSpacing: 0.4, textAlign: 'right' }}>BIG BETS</WT>
              <WT size={9} mono color="ink-faint" style={{ position: 'absolute', bottom: 7, left: 9, letterSpacing: 0.4 }}>FILL-INS</WT>
              <WT size={9} mono color="ink-faint" style={{ position: 'absolute', bottom: 7, right: 9, letterSpacing: 0.4, textAlign: 'right' }}>MONEY PIT</WT>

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
            <WT size={9.5} mono color="ink-faint" style={{ position: 'absolute', left: 30, right: 8, bottom: 6, textAlign: 'center', letterSpacing: 0.6 }}>BUILD EFFORT →</WT>
            <WT size={9.5} mono color="ink-faint" style={{ position: 'absolute', left: -2, top: '45%', transform: 'rotate(-90deg)', transformOrigin: 'left', letterSpacing: 0.6, whiteSpace: 'nowrap' }}>TEAM IMPACT →</WT>
          </div>

          <WBox seed="why" style={{ padding: 11, marginTop: 8, borderColor: 'var(--ui-primary-line)', background: 'var(--ui-primary-soft)' }}>
            <WT size={10.5} color="primary" style={{ lineHeight: 1.4 }}><b>The loop, not a course:</b> capture a lesson where it happens → a human verifies it → it’s surfaced at the same gear next time → the mentor explains the why. Onboarding is a by-product.</WT>
          </WBox>
        </WBox>

        {/* ── shortlist ──────────────────────────────── */}
        <WBox seed="build" style={{ padding: 18, display: 'flex', flexDirection: 'column', minHeight: 0, borderColor: 'var(--ui-primary-line)' }}>
          <WSectionLabel tone="primary" dot>03 · what we’re building</WSectionLabel>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
            {build.map(([k, t, tone, d, kills], i) => (
              <WBox key={i} seed={`bd${i}`} style={{ padding: 12, borderColor: i === 0 ? 'var(--ui-ai-line)' : 'var(--ui-line)', background: i === 0 ? 'var(--ui-ai-soft)' : 'var(--ui-panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 20, height: 20, flexShrink: 0, borderRadius: 6, background: `var(--ui-${tone})`, color: `var(--ui-on-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 11, fontWeight: 700 }}>{k}</span>
                  <WT size={13.5} weight={600} style={{ flex: 1 }}>{t}</WT>
                  {i === 0 ? <WPill tone="ai" size="sm" seed="top">★ highest</WPill> : null}
                </div>
                <WT size={11} color="ink-soft" style={{ marginTop: 6, lineHeight: 1.4 }}>{d}</WT>
                <FCChip tone="ink-soft">{kills}</FCChip>
              </WBox>
            ))}
          </div>
        </WBox>
      </div>

      {/* design principles strip */}
      <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1, alignSelf: 'center', flexShrink: 0 }}>knowledge rules →</WT>
        {[
          ['Capture in 2 taps', 'never leave the workflow to log it'],
          ['The “why,” not the “what”', 'nuance over procedure'],
          ['Lessons find you', 'surfaced at the step, not in a wiki'],
          ['Human verifies', 'raw is visible; a lead promotes to trusted'],
          ['Tied to real gear', 'every lesson maps to the asset register'],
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

Object.assign(window, { KnowledgePriorities });
