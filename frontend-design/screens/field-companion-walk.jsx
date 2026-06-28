/* screens/field-companion-walk.jsx — FEATURE B
   FieldWalk — a bay map of just my work, AI-sequenced into an efficient route,
   with "while you're here" nearby items and a can-I-proceed status per stop.
   Tablet / large-phone field view. */

const FC_WALK_NAV = [
  '§ today', 'My walk', 'Capture', 'Ask', 'Tests',
  '§ work', 'Assets', 'Checklists', 'Issues', 'Documents',
];

function FieldWalk() {
  // map assets: [id, x, y, status]  status: done | active | blocked | idle
  const assets = [
    ['PDU-01', 120, 120, 'done'], ['PDU-02', 230, 120, 'done'], ['PDU-03', 340, 120, 'active'],
    ['PDU-04', 450, 120, 'mine'], ['PDU-05', 560, 120, 'idle'], ['PDU-06', 670, 120, 'idle'],
    ['CRAH-10', 150, 300, 'done'], ['CRAH-11', 300, 300, 'mine'], ['CRAH-12', 450, 300, 'blocked'],
    ['CRAH-13', 600, 300, 'idle'], ['UPS-A', 250, 470, 'mine'], ['UPS-B', 470, 470, 'idle'],
    ['ATS-3', 640, 470, 'mine'],
  ];
  const statusColor = { done: 'ok', active: 'primary', blocked: 'warn', mine: 'ai', idle: 'ink-faint' };

  // ordered route through "mine" stops (by id) → coordinates
  const route = ['PDU-04', 'CRAH-11', 'UPS-A', 'ATS-3'];
  const coord = Object.fromEntries(assets.map(([id, x, y]) => [id, [x, y]]));
  const routePts = route.map((id) => coord[id]);
  const youAt = [60, 470];

  const stops = [
    ['PDU-04', 'L4 functional · witness', '40 min', 'ready', 'ok'],
    ['CRAH-11', 'Pre-func checklist · 6 items left', '25 min', 'ready', 'ok'],
    ['UPS-A', 'Capture 2 open deficiencies', '15 min', 'ready', 'ok'],
    ['ATS-3', 'L4 transfer test', '40 min', 'blocked · report unsigned', 'warn'],
  ];

  return (
    <WFrame style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--ui-bg)' }}>
      <WHeader crumbs={['DC-12 · Hudson Valley', 'Field companion', 'My walk']} role="Field Tech">
        <WConsole cells={[
          { tone: 'ai', label: 'stops today', value: '4' },
          { tone: 'ok', label: 'est. on floor', value: '2.1h' },
          { tone: 'warn', label: 'blocked', value: '1' },
        ]} />
      </WHeader>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <WSideNav active="My walk" items={FC_WALK_NAV} />

        {/* map canvas */}
        <div style={{ flex: 1, minWidth: 0, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <WSectionLabel tone="ai" dot>feature B · spatial today</WSectionLabel>
              <WT size={12.5} color="ink-soft" style={{ marginTop: 6 }}>Just your work, laid on the floor and sequenced to save steps — not a list to decode.</WT>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {[['mine', 'assigned'], ['active', 'in progress'], ['done', 'complete'], ['blocked', 'blocked']].map(([s, l], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 999, background: `var(--ui-${statusColor[s]})` }} />
                  <WT size={10.5} color="ink-soft">{l}</WT>
                </div>
              ))}
            </div>
          </div>

          {/* the map */}
          <WBox seed="map" className="wk-well" style={{ flex: 1, minHeight: 0, padding: 0, position: 'relative', overflow: 'hidden' }}>
            <div className="wk-blueprint fine" style={{ position: 'absolute', inset: 0, opacity: 0.6 }} />
            {/* hall labels */}
            <WT size={10} mono color="ink-faint" style={{ position: 'absolute', top: 12, left: 16, letterSpacing: 1 }}>HALL A · DATA</WT>
            <WStamp k="lvl" v="01" style={{ position: 'absolute', top: 10, right: 14 }} />

            <svg viewBox="0 0 760 560" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              {/* route line */}
              <polyline
                points={[youAt, ...routePts].map((p) => p.join(',')).join(' ')}
                fill="none" stroke="var(--ui-ai)" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" opacity="0.8"
              />
              {/* you-are-here */}
              <g>
                <circle cx={youAt[0]} cy={youAt[1]} r="11" fill="var(--ui-ai-soft)" stroke="var(--ui-ai)" strokeWidth="2" />
                <circle cx={youAt[0]} cy={youAt[1]} r="4" fill="var(--ui-ai)" />
                <text x={youAt[0]} y={youAt[1] + 26} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize="11" fill="var(--ui-ai)" fontWeight="600">YOU</text>
              </g>
              {/* asset dots */}
              {assets.map(([id, x, y, st], i) => {
                const c = `var(--ui-${statusColor[st]})`;
                const ri = route.indexOf(id);
                return (
                  <g key={i}>
                    {st === 'mine' || st === 'blocked' ? <circle cx={x} cy={y} r="15" fill="none" stroke={st === 'blocked' ? 'var(--ui-warn)' : 'var(--ui-ai)'} strokeWidth="1.5" opacity="0.5" /> : null}
                    <rect x={x - 9} y={y - 9} width="18" height="18" rx="4" fill={c} opacity={st === 'idle' ? 0.35 : 1} />
                    {ri >= 0 ? (
                      <text x={x} y={y + 4} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize="11" fontWeight="700" fill={st === 'blocked' ? 'var(--ui-on-warn)' : 'var(--ui-on-ai)'}>{ri + 1}</text>
                    ) : null}
                    <text x={x} y={y + 26} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize="9.5" fill="var(--ui-ink-soft)">{id}</text>
                  </g>
                );
              })}
            </svg>

            {/* AI route caption */}
            <WBox seed="rcap" style={{ position: 'absolute', bottom: 12, left: 12, padding: '8px 11px', borderColor: 'var(--ui-ai-line)', background: 'var(--ui-ai-soft)', maxWidth: 320 }}>
              <WT size={10.5} color="ai" style={{ lineHeight: 1.4 }}><b>✦ Route saved you ~600 ft.</b> Ordered by location, prerequisites & witness windows — not by ticket number.</WT>
            </WBox>
          </WBox>
        </div>

        {/* route rail */}
        <div style={{ width: 312, flexShrink: 0, borderLeft: '1px solid var(--ui-line)', background: 'var(--ui-panel-2)', padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <WT size={10.5} mono color="ink-faint" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>your walk · AI‑sequenced</WT>
            <WBtn tone="ai" size="sm" variant="outline" icon={<span>✦</span>}>re‑plan</WBtn>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {stops.map(([id, what, time, state, tone], i, arr) => (
              <div key={i} style={{ display: 'flex', gap: 11, alignItems: 'stretch' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ width: 26, height: 26, borderRadius: 999, flexShrink: 0, background: 'var(--ui-ai)', color: 'var(--ui-on-ai)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Geist Mono, monospace', fontSize: 12, fontWeight: 700 }}>{i + 1}</span>
                  {i < arr.length - 1 ? <span style={{ flex: 1, width: 2, background: 'var(--ui-ai-line)', minHeight: 12 }} /> : null}
                </div>
                <WBox seed={`st${i}`} style={{ padding: '9px 11px', marginBottom: 9, flex: 1, borderColor: tone === 'warn' ? 'var(--ui-warn-line)' : 'var(--ui-line)', background: tone === 'warn' ? 'var(--ui-warn-soft)' : 'var(--ui-panel)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <WT size={13} weight={700}>{id}</WT>
                    <WT size={9.5} mono color="ink-faint">{time}</WT>
                  </div>
                  <WT size={11} color="ink-soft" style={{ marginTop: 2, lineHeight: 1.35 }}>{what}</WT>
                  <div style={{ marginTop: 6 }}>
                    <WPill tone={tone} size="sm" seed={`ps${i}`}>{tone === 'warn' ? '⚠ ' : '● '}{state}</WPill>
                  </div>
                </WBox>
              </div>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          {/* while you're here */}
          <WBox seed="nearby" style={{ padding: 11, borderStyle: 'dashed', borderColor: 'var(--ui-ai-line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <WIcon glyph="✦" color="ai" />
              <WT size={11.5} weight={600}>While you’re at PDU-04</WT>
            </div>
            <WT size={11} color="ink-soft" style={{ marginTop: 4, lineHeight: 1.4 }}>PDU-03 next door is mid‑pre‑func and 2 items from done. Knock it out now to save a trip back to row 1?</WT>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <WBtn tone="ai" size="sm">Add to walk</WBtn>
              <WBtn variant="ghost" tone="ink-soft" size="sm">Dismiss</WBtn>
            </div>
          </WBox>
        </div>
      </div>

      <WNote style={{ position: 'absolute', bottom: 14, left: 216, width: 168 }}>
        Tablet / large phone. Map is the project drawing, not a custom diagram — pins stay true to as‑built.
      </WNote>
    </WFrame>
  );
}

Object.assign(window, { FieldWalk });
