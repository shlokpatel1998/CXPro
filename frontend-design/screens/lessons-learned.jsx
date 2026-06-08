/* screens/lessons-learned.jsx — FEATURE A (hero)
   LessonsLearned — the in-context "Log a lesson" button: 2 taps, voice or text + photo,
   AI tags it to gear/phase/discipline, visible immediately but badged unverified
   until a lead promotes it. Shows 3 button treatments + where it embeds + the composer. */

// the reusable button itself, in its three treatments
function LessonChip({ variant = 'inline', tone = 'ai' }) {
  if (variant === 'glyph') {
    return (
      <span style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid var(--ui-${tone}-line)`, background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>✦</span>
    );
  }
  if (variant === 'fab') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 999, background: `var(--ui-${tone})`, color: `var(--ui-on-${tone})`, boxShadow: 'var(--ui-shadow-accent)', fontFamily: 'Geist, sans-serif', fontSize: 12.5, fontWeight: 600 }}>
        <span>✦</span> Log a lesson
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 7, border: `1px solid var(--ui-${tone}-line)`, background: `var(--ui-${tone}-soft)`, color: `var(--ui-${tone})`, fontFamily: 'Geist, sans-serif', fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 10 }}>✦</span> Log a lesson
    </span>
  );
}

function LessonsLearned() {
  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Lessons Learned', 'The in-flow button']} role="Field Tech">
        <WConsole cells={[
          { tone: 'ai', label: 'avg log', value: '14s' },
          { tone: 'primary', label: 'this project', value: '212' },
          { tone: 'ok', label: 'verified', value: '78%' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0, padding: 24, gap: 22, overflow: 'hidden' }}>

        {/* ── left: pitch + where it lives ─────────────────────────── */}
        <div style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
          <div>
            <WSectionLabel tone="ai" dot>feature A · lessons learned</WSectionLabel>
            <WBrandHeading size={31} style={{ marginTop: 10 }}>Catch the nuance <em>the moment it happens.</em></WBrandHeading>
            <WT size={12.5} color="ink-soft" style={{ marginTop: 9, lineHeight: 1.5 }}>
              One button rides on every step, test, issue and asset. Hold it, say what you learned — or type it — and AI files it against the right gear, phase and discipline. No retro. No wiki. The lesson is captured while it’s still warm.
            </WT>
          </div>

          <WBox seed="where" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
            <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>where it embeds</WT>

            {/* embed 1 — a test step row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
              <span style={{ width: 18, height: 18, borderRadius: 5, border: '1.5px solid var(--ui-ok)', color: 'var(--ui-ok)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, flexShrink: 0 }}>✓</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <WT size={11.5} weight={500}>Step 14 · Verify damper end-switch</WT>
                <WT size={9.5} mono color="ink-faint">test L4-12 · CRAH-12</WT>
              </div>
              <LessonChip variant="inline" />
            </div>

            {/* embed 2 — an issue card */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
              <WPill tone="warn" size="sm" seed="i1">major</WPill>
              <div style={{ flex: 1, minWidth: 0 }}>
                <WT size={11.5} weight={500}>Issue #2471 · condensate</WT>
                <WT size={9.5} mono color="ink-faint">closed · verified fix</WT>
              </div>
              <LessonChip variant="glyph" />
            </div>

            {/* embed 3 — a checklist item */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)' }}>
              <span style={{ width: 18, height: 18, borderRadius: 999, border: '1.5px solid var(--ui-line-strong)', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <WT size={11.5} weight={500}>Pre-func · breaker setting</WT>
                <WT size={9.5} mono color="ink-faint">PDU-09 · mechanical</WT>
              </div>
              <LessonChip variant="inline" />
            </div>

            <WT size={10.5} color="ink-soft" style={{ lineHeight: 1.4 }}>The button inherits its context — asset, test, phase, location — so the tech adds <b>zero</b> metadata.</WT>
          </WBox>

          <div style={{ flex: 1 }} />
          <WNote>
            Two taps, never a form. The crew says what they learned; AI does the filing and a lead does the trusting.
          </WNote>
        </div>

        {/* ── center: the three button treatments ──────────────────── */}
        <div style={{ width: 360, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          <WSectionLabel tone="primary">button UX · 3 directions</WSectionLabel>

          {/* A — inline chip (recommended) */}
          <WBox seed="varA" style={{ padding: 14, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <WT size={12.5} weight={700}>A · Inline chip</WT>
              <WPill tone="ai" size="sm" seed="rec">★ recommended</WPill>
            </div>
            <WT size={11} color="ink-soft" style={{ marginTop: 5, lineHeight: 1.4 }}>Sits at the end of any record row. Highest discoverability, reads as “add a note here,” never blocks the work.</WT>
            <div style={{ marginTop: 10, padding: '12px', borderRadius: 8, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LessonChip variant="inline" />
            </div>
          </WBox>

          {/* B — gutter glyph */}
          <WBox seed="varB" style={{ padding: 14 }}>
            <WT size={12.5} weight={700}>B · Gutter glyph</WT>
            <WT size={11} color="ink-soft" style={{ marginTop: 5, lineHeight: 1.4 }}>A quiet ✦ in the margin, expands on tap. Lowest footprint for dense tables — but easy to miss.</WT>
            <div style={{ marginTop: 10, padding: '12px', borderRadius: 8, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <LessonChip variant="glyph" />
              <WT size={10.5} color="ink-faint">→ expands to composer</WT>
            </div>
          </WBox>

          {/* C — context FAB */}
          <WBox seed="varC" style={{ padding: 14 }}>
            <WT size={12.5} weight={700}>C · Context FAB</WT>
            <WT size={11} color="ink-soft" style={{ marginTop: 5, lineHeight: 1.4 }}>A floating button, always reachable one-handed on mobile. Knows the screen, but detached from the specific record.</WT>
            <div style={{ marginTop: 10, padding: '12px', borderRadius: 8, background: 'var(--ui-panel)', border: '1px solid var(--ui-line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LessonChip variant="fab" />
            </div>
          </WBox>

          <WBox seed="rule" style={{ padding: 12, borderColor: 'var(--ui-primary-line)', background: 'var(--ui-primary-soft)' }}>
            <WT size={10.5} color="primary" style={{ lineHeight: 1.4 }}><b>Ship A on desktop + records; C on the field phone.</b> Same composer, same captured context — only the entry point changes per surface.</WT>
          </WBox>
        </div>

        {/* ── right: the composer sheet ────────────────────────────── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <WSectionLabel tone="ai" dot>the composer · voice / text / photo</WSectionLabel>

          <WBox seed="sheet" style={{ marginTop: 12, padding: 0, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderColor: 'var(--ui-ai-line)' }}>
            {/* sheet header */}
            <div style={{ padding: '11px 14px', borderBottom: '1px solid var(--ui-line)', background: 'var(--ui-panel-3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <WT size={13.5} weight={700}>Log a lesson</WT>
                <WT size={9.5} mono color="ink-faint" style={{ marginTop: 1 }}>on · Step 14 · damper end-switch · CRAH-12</WT>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {['Voice', 'Text', 'Photo'].map((m, i) => (
                  <span key={i} style={{ padding: '4px 11px', borderRadius: 7, fontFamily: 'Geist, sans-serif', fontSize: 11.5, fontWeight: i === 0 ? 600 : 500,
                    background: i === 0 ? 'var(--ui-ai-soft)' : 'var(--ui-panel)', color: i === 0 ? 'var(--ui-ai)' : 'var(--ui-ink-faint)',
                    border: `1px solid ${i === 0 ? 'var(--ui-ai-line)' : 'var(--ui-line)'}` }}>{m}</span>
                ))}
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 0, padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, overflow: 'hidden' }}>
              {/* left of sheet: voice → transcript */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
                {/* recorder */}
                <div className="wk-well" style={{ padding: 14, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 44, height: 44, borderRadius: 999, background: 'var(--ui-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 0 5px var(--ui-ai-soft)' }}>
                    <span style={{ width: 15, height: 15, borderRadius: 4, background: '#fff' }} />
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, height: 30 }}>
                    {[8, 16, 11, 22, 14, 26, 12, 19, 9, 24, 13, 20, 8, 17, 11, 23, 10, 15, 7, 18].map((h, i) => (
                      <span key={i} style={{ width: 3, height: h, borderRadius: 2, background: 'var(--ui-ai)', opacity: 0.35 + (i % 4) * 0.18 }} />
                    ))}
                  </div>
                  <WT size={10} mono color="ai" style={{ flexShrink: 0 }}>0:11</WT>
                </div>

                {/* transcript */}
                <WBox seed="tr" style={{ padding: 12, flex: 1, minHeight: 0, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
                  <WT size={9.5} mono color="ai" style={{ letterSpacing: 0.4, marginBottom: 6 }}>✦ TRANSCRIBING</WT>
                  <WT size={12.5} color="ink" style={{ lineHeight: 1.5 }}>
                    “Heads up on CRAH-12 — the damper end-switch reads closed before the blade actually seats. Give it a three-second dwell or you’ll sign off a damper that’s still cracked. Saw the same thing on units 4 and 7.”<span style={{ color: 'var(--ui-ai)' }}> ▌</span>
                  </WT>
                </WBox>
              </div>

              {/* right of sheet: AI draft */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
                <WT size={9.5} mono color="ai" style={{ letterSpacing: 0.4 }}>✦ AI DRAFT — REVIEW &amp; FILE</WT>

                <WBox seed="draft" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9, flex: 1, minHeight: 0 }}>
                  <div>
                    <WT size={9.5} mono color="ink-faint" style={{ letterSpacing: 0.4, marginBottom: 3 }}>LESSON</WT>
                    <WT size={12.5} weight={600} style={{ lineHeight: 1.35 }}>Dwell 3s after the end-switch reads closed — it leads the blade seating on CRAH units.</WT>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', rowGap: 6, columnGap: 10 }}>
                    {[
                      ['applies to', 'all CRAH units (24)', 'ai'],
                      ['phase', 'L4 functional', 'primary'],
                      ['discipline', 'Mechanical', 'primary'],
                      ['links', 'Step 14 · spec 23-09 §2.7', 'ai'],
                    ].map(([k, v, tone], i) => (
                      <React.Fragment key={i}>
                        <WT size={10} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 0.4, alignSelf: 'center' }}>{k}</WT>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ fontSize: 9, color: `var(--ui-${tone})` }}>✦</span>
                          <WT size={11.5} weight={500}>{v}</WT>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    <WPill tone="ink" size="sm" seed="t1">＋ photo</WPill>
                    <WPill tone="ai" size="sm" seed="t2">✦ make a check?</WPill>
                  </div>

                  <div style={{ flex: 1 }} />
                  <WBox seed="esc" style={{ padding: 9, borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)' }}>
                    <WT size={10.5} color="ai" style={{ lineHeight: 1.4 }}><b>✦ Suggestion:</b> turn this into a standing checklist item on the CRAH template so the next tech can’t miss it.</WT>
                  </WBox>
                </WBox>

                {/* governance footer */}
                <WBox seed="gov" style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <WPill tone="ai" size="sm" seed="unv">● unverified</WPill>
                    <WT size={10.5} color="ink-soft" style={{ flex: 1, lineHeight: 1.35 }}>Visible to the team now · trusted once a lead promotes it.</WT>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <WBtn variant="outline" tone="ink-soft" size="md" style={{ flex: 1, justifyContent: 'center' }}>Save draft</WBtn>
                    <WBtn tone="ai" size="md" style={{ flex: 1.4, justifyContent: 'center' }} icon={<span>✦</span>}>Post &amp; send to verify</WBtn>
                  </div>
                </WBox>
              </div>
            </div>
          </WBox>
        </div>
      </div>
    </WFrame>
  );
}

Object.assign(window, { LessonsLearned, LessonChip });
