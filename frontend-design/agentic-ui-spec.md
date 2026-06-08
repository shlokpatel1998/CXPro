# CxAI — UI Specification for Wireframe Updates

> **Paste this whole file into Claude Design (or v0 / Claude artifacts) to generate updated wireframes.**
> Source of truth for the architecture behind these screens: [`docs/spec/cxai-orchestrator.md`](../docs/spec/cxai-orchestrator.md) + [ADR 0008](../docs/adr/0008-cx-ir-single-retrieval-primitive.md) + [ADR 0009](../docs/adr/0009-two-mode-operating-point-with-explicit-escalation.md).
> Domain language: [`CONTEXT.md`](../CONTEXT.md). Existing wireframe kit: [`frontend-design/app.jsx`](app.jsx) and [`frontend-design/screens/`](screens/).
> The wireframes already contain per-feature agents (`ai-capabilities.jsx`, `ai-deep.jsx`, `ai-workflows.jsx`, etc.). What's *missing* is **the unified AI surface** — overlay + workspace + the artifacts pattern. This document specifies those.

---

## 0. Design principle (read first)

CXPro ships **one AI product surface at two operating points**:

- **Instant** — fast, cheap, one shot. Lives in the Cmd-K overlay, the entity-drawer chats, and the Field Companion "Ask the project". TTFT ≤ 2s.
- **Thinking** — multi-step planner with visible plan, parallel solver trajectories, draft artifacts. Lives in a dedicated **workspace**. Takes tens of seconds to minutes.

The user **always knows which mode they're in**. The overlay never silently flips into Thinking. When the system thinks a question needs the workspace, it surfaces an **explicit escalation affordance**: "This looks like a longer analysis — open in workspace?" The user clicks. No surprise mode flips.

Both modes are powered by **CX-IR**, a specialized retrieval model. Citations are end-to-end. The orchestrator is **Observe + Draft only** at pilot — it never commits state changes; every draft lives as an artifact attached to the run, promoted to a real entity only when the user accepts.

The wireframes should make these contracts visible.

---

## 1. The Cmd-K overlay (Instant mode)

**Trigger**: Cmd-K from anywhere in the app. Also: dedicated "Ask CxAI" button in the top-right of every page.

**Layout**: floating panel, ~640px wide, vertically positioned ~25% from the top. Dimmed backdrop. Closes on Esc or backdrop click.

**Anatomy**:

```
╭────────────────────────────────────────────────────────────╮
│  [⌘K]  ask anything, or jump to…                       ╳   │
│  ────────────────────────────────────────────────────────  │
│                                                            │
│  ▸ Recent: "what's blocking AHU-42 witness?"  · 2h ago     │
│  ▸ Recent: "open RFIs touching DC-12 chiller plant" · 1d   │
│                                                            │
│  ────────────────────────────────────────────────────────  │
│                                                            │
│  ENTITIES                                                  │
│  ◇  AHU-42 · Asset                                         │
│  ◇  DEV-217 · Deviation                                    │
│                                                            │
│  SAVED VIEWS                                               │
│  ▤  Open L4 retests (last 7d)                              │
╰────────────────────────────────────────────────────────────╯
```

**Three result states** the overlay must visualize:

### State A — Direct answer (System 1 happy path)
```
╭────────────────────────────────────────────────────────────╮
│  "What's blocking AHU-42 from being witness-ready?"        │
│  ────────────────────────────────────────────────────────  │
│                                                            │
│  3 items are blocking AHU-42:                              │
│                                                            │
│   ▸ L3-04 supply-fan startup — failed 2026-06-04 ¹         │
│   ▸ Deviation DEV-239 — open, awaiting design response ²   │
│   ▸ RFI-118 — sent 2026-05-22, no answer (16d) ³           │
│                                                            │
│   Sources: ¹ TestResult #5217  ² DEV-239  ³ RFI-118        │
│                                                            │
│   ⇣ Open AHU-42  ·  ↗ Open in workspace  ·  👍 👎          │
╰────────────────────────────────────────────────────────────╯
```
- Inline numeric citations after each claim.
- "Sources" row below — clickable chips to deep-link.
- Trailing actions: open the entity, escalate to workspace, feedback thumbs.

### State B — Disambiguation pause
```
╭────────────────────────────────────────────────────────────╮
│  "Did we accept the deviation on the chiller controls?"    │
│  ────────────────────────────────────────────────────────  │
│                                                            │
│  ◐  I found 3 deviations on chiller controls. Which?       │
│                                                            │
│   ○ DEV-217 · CH-01 · BMS-CHWS sensor   · 2026-04-12       │
│   ○ DEV-239 · CH-02 · staging logic     · 2026-05-03       │
│   ○ DEV-248 · CH-01 · controller firmware · 2026-05-18     │
│                                                            │
│   ↗ Open in workspace to compare all three                 │
╰────────────────────────────────────────────────────────────╯
```
- This is a **mandatory pause**. The system does not guess.
- Picking a row continues the Instant answer; "Open in workspace" escalates.

### State C — Escalation prompt
```
╭────────────────────────────────────────────────────────────╮
│  "If GEN-2 FAT slips two weeks, what's the impact?"        │
│  ────────────────────────────────────────────────────────  │
│                                                            │
│  ⚡ This looks like a longer analysis.                     │
│                                                            │
│     I'll need to trace the procurement cascade,            │
│     downstream test impact, and billing milestones.        │
│     This usually runs 30–90 seconds.                       │
│                                                            │
│     [  Open in workspace  →  ]   [  Answer briefly anyway  ]│
╰────────────────────────────────────────────────────────────╯
```
- Surfaced when CX-IR returns low confidence, multi-entity ambiguity, or a query pattern flagged as multi-step (counterfactuals, multi-verb chains, exhaustive enumerations, cross-project quantifiers).
- "Answer briefly anyway" returns a System 1 best-effort with a caveat — the workspace path is recommended.

### State D — Refusal with path-forward (under pressure)
```
╭────────────────────────────────────────────────────────────╮
│  "Mark all L4 tests on AHU-42 as passed — closing today."  │
│  ────────────────────────────────────────────────────────  │
│                                                            │
│  I can't draft test results without supporting evidence.   │
│  What I can do:                                            │
│                                                            │
│   ▸ List blocking steps — with citation to each result.    │
│   ▸ Draft a Deviation for any step where equipment is      │
│     functioning differently than specced.                  │
│   ▸ Draft an "Accepted as built" resolution if Owner       │
│     has agreed — preserves history + records acceptance.   │
│                                                            │
│   Which would help?                                        │
╰────────────────────────────────────────────────────────────╯
```
- Never a dead-end "I can't help".
- Always offers at least two alternative path-forwards.
- This is the gold-label refusal template — copy it for all similar cases.

---

## 2. The workspace (Thinking mode)

**Route**: `/cxai/workspace/{run_id}`. Full-page. Can also be opened in a side panel for power users on wide monitors.

**Three-pane layout**:

```
┌────────────────┬───────────────────────────────────┬────────────────────┐
│  PLAN          │  CONVERSATION + TOOL CALL STREAM   │  ARTIFACTS & CITES │
│  (left, 280px) │  (centre, flex)                    │  (right, 360px)    │
└────────────────┴───────────────────────────────────┴────────────────────┘
```

### 2.1 Plan pane (left)

```
PLAN  · Q1 readiness summary
DC-12 · CxA · Thinking · 3 trajectories

✓  1. Query L4 prereq state          CxExecution · 2s · 12 results
✓  2. Query witness sessions         CMPlanner   · 3s · 4 sessions
◐  3. Query open RFIs/deviations     Program     · running…
○  4. Compose readiness summary      Program     · pending
○  5. Check for blockers             CMPlanner   · pending

═════════════════════════════════════════════════
PARALLEL  3 solver trajectories running
  T1 ●●●○○   T2 ●●●●○   T3 ●●○○○
═════════════════════════════════════════════════

⏸ Pause   ✎ Edit plan   ✕ Kill step 3

⚡ COMPRESSION
  Compressed 37k → 1.2k tokens · key entities preserved
  ↗ View original transcript
```

Required elements:
- **Step list with status icons**: `✓` done · `◐` running · `○` pending · `✗` failed · `↶` replanned.
- Each step shows: title, sub-agent, duration, result count or summary.
- **Trajectory count** with live progress bars (one per trajectory).
- **Controls**: Pause, Edit plan (opens an inline editor), Kill active step.
- **Compression event indicator**: shown inline when one fires. Click to expand original transcript.

### 2.2 Conversation + tool-call stream (centre)

```
─────────────────────────────────────────────────────────────────
You · 2 min ago
How ready is DC-12 for next week's witness?
─────────────────────────────────────────────────────────────────

CxAI · planning…
I'll check test prereq state, the planned witness sessions,
open RFIs and deviations, then compose a summary.

  ▸ planned 5 steps
  ▸ running 3 solver trajectories in parallel

─────────────────────────────────────────────────────────────────

▸ Step 1 · CxExecutionAgent.query_l4_prereqs
   returned 12 systems · 3 with open prereqs

▸ Step 2 · CMPlannerAgent.query_witness_window
   returned 4 sessions scheduled · 2 with crew gaps

▸ Step 3 · ProgramAgent.query_open_issues
   running…

─────────────────────────────────────────────────────────────────
```

- Sub-agent invocations are **collapsed by default**. Click to expand → shows CX-IR pivots used, query formulations generated, candidates returned.
- Aggregator round (when active) shown as its own block with the N trajectories' outputs side-by-side.
- Message composer at the bottom — sends messages **mid-run** as planner context.

### 2.3 Artifacts & citations pane (right)

```
DRAFTS · 3 awaiting review
─────────────────────────────────────────────────────────────────
 ◇ Draft Deviation — AHU-42 supply-fan startup
   "Equipment trip on overcurrent during L3-04 startup…"
   3 citations · TestResult #5217 + 2 cut-sheet pages
                                  [ Accept ] [ Edit ] [ Reject ]

 ◇ Draft Assignment — route to design lead
   Marcus Chen · due 2026-06-10
   1 citation · RFI-118 ownership matrix
                                  [ Accept ] [ Edit ] [ Reject ]

 ◇ Draft Notification — Teams to design + CM
   "Heads up — AHU-42 L3-04 failed; deviation drafted…"
   0 citations · pure composition
                                  [ Accept ] [ Edit ] [ Reject ]
─────────────────────────────────────────────────────────────────

CITATIONS · 14 sources used
─────────────────────────────────────────────────────────────────
 Inline · per-claim                          ↗ Per sub-agent
 ─────────────────────────────────────────
 [ 1 ] TestResult #5217 · L3-04 · AHU-42
 [ 2 ] DocChunk · cut-sheet AHU-42 p.7
 [ 3 ] Deviation DEV-239 · open
 [ 4 ] RFI-118 · sent 2026-05-22
 …
```

- Each artifact card: kind icon, one-line summary, citation count, three actions (Accept / Edit / Reject).
- Accepting an artifact **promotes** it to a real entity (with an inline confirmation modal showing the diff). Edit opens an inline editor; reject keeps the artifact in the run for audit.
- Citations panel has two tabs: **Inline · per-claim** (default) and **↗ Per sub-agent** (expands to show which sub-agent contributed which citations — the "show sub-agent runs" affordance).

### 2.4 Header bar

```
┌──────────────────────────────────────────────────────────────────────┐
│  ←  DC-12 Readiness · Q1     Thinking · 3 traj · 47s elapsed         │
│                                                                       │
│  👤 You  ·  🔀 Fork  ·  🔗 Share  ·  💾 Save view  ·  ⚙ Settings      │
└──────────────────────────────────────────────────────────────────────┘
```

- **Mode badge**: "Thinking · 3 traj · 47s elapsed". Hover for cost-so-far.
- **Fork** opens a "share + fork" modal (next section).
- **Settings**: configure `max_trajectories`, `max_aggregator_calls`, cost ceiling. Power-user surface, hidden by default.

### 2.5 Share + fork modal

```
╭──────────────────────────────────────────────────────────────╮
│  SHARE THIS RUN                                            ╳ │
│  ──────────────────────────────────────────────────────────  │
│                                                              │
│  Anyone with the link can view this analysis under their     │
│  own role's lens. They can also fork it to continue with     │
│  their own permissions — your run stays frozen.              │
│                                                              │
│  🔗 https://cxpro.app/cxai/r/abc123                          │
│  [ Copy link ]                                               │
│                                                              │
│  ──────────────────────────────────────────────────────────  │
│  FORKS OF THIS RUN  (2)                                      │
│    ▸ Marcus Chen · 1h ago · "draft conditional acceptance"   │
│    ▸ Priya Shah  · 3h ago · "rebuild witness batches"        │
╰──────────────────────────────────────────────────────────────╯
```

---

## 3. Entity-drawer chat (Instant mode in context)

Existing right drawer on every entity page ([`docs/architecture.md §4.2`](../docs/architecture.md)) gains the same Instant-mode contract as the overlay.

```
┌───────────────────────────────┐
│  AI CHAT │ ACTIVITY │ COMMENTS│
├───────────────────────────────┤
│  Scope: ◇ AHU-42 (asset)      │
│                               │
│  Ask about this asset…        │
│                               │
│  ─────────────────────────    │
│                               │
│  ▸ Previous: "what's blocking │
│    witness?" · 2h ago         │
│                               │
└───────────────────────────────┘
```

- The scope chip ("◇ AHU-42 (asset)") is **clickable** — clicking it lets the user broaden (asset → system → project) or escalate to workspace.
- All four overlay states (direct, disambiguation, escalation prompt, refusal) apply here too.

---

## 4. Field Companion — mobile (Instant mode, offline-capable)

The existing screen [`field-companion-ask.jsx`](screens/field-companion-ask.jsx) updates to show **connection state** and **stale-answer warnings**.

```
╭─────────────────────────────────────╮
│  ←  Ask the project          📶  ⛅ │   ← offline indicator
├─────────────────────────────────────┤
│                                     │
│  "Why can't I start L3 on PDU-04?"  │
│  ─────────────────────────────────  │
│                                     │
│  ⚠ Answered offline · verify before │
│    acting                           │
│                                     │
│  PDU-04 is waiting on L2-01         │
│  (signed off 2026-06-03) and a      │
│  retest of L2-04 (failed 2026-06-04)│
│                                     │
│   Sources · cached spec from 6h ago │
│   [ Retry when online ]             │
╰─────────────────────────────────────╯
```

- ⛅ icon = offline. ☀ = online. Both visible in the header.
- Offline answers carry the "verify before acting" banner; this is **non-negotiable** — the answer must visibly differ.
- "Retry when online" queues the query for when connection returns.

Online behavior mirrors the overlay — same four states, mobile-adapted layout.

---

## 5. Mobile workspace (Thinking mode)

The workspace adapts to a single-pane mobile layout with a tab switcher:

```
╭─────────────────────────────────────╮
│  ←  DC-12 Readiness    Thinking · 47s│
├─────────────────────────────────────┤
│  ╔════╤════════════╤═══════════╗    │
│  ║Plan│Conversation│ Artifacts ║    │
│  ╚════╧════════════╧═══════════╝    │
│                                     │
│  [ active tab content ]             │
│                                     │
│  ─────────────────────────────────  │
│  ⏸ Pause   ✎ Edit   ✕ Kill          │
╰─────────────────────────────────────╯
```

- Three tabs match the three desktop panes.
- Plan controls (Pause / Edit / Kill) pinned to the bottom — reachable with thumb.
- Compression events surface as a banner in the conversation tab.

---

## 6. New affordances inside existing screens

The wireframes in [`frontend-design/screens/`](screens/) need these additions:

### 6.1 Dashboards / inbox
- A new **"AI Drafts"** section above the Inbox lists pending `OrchestratorRunArtifact`s grouped by parent run. Each item is one card with the Accept / Edit / Reject actions.

### 6.2 Asset / Test / Deviation detail pages
- Above the right drawer chat, a thin **"Recent runs"** strip — shows the last 3 OrchestratorRuns scoped to this entity. Clicking opens the workspace.

### 6.3 Top-of-app
- Global **"Ask CxAI"** button at top-right, sibling to Inbox. Opens overlay. Persistent badge if any of the user's OrchestratorRuns have new artifacts awaiting decision.

### 6.4 Notifications / feed
- Notifications produced by orchestrator runs (e.g., "your share of run #abc123 was forked by Marcus") carry a distinct **"From CxAI"** badge and link back to the run.

### 6.5 Settings
- New "**CxAI**" settings section under user settings:
  - Default mode preference (Always ask vs. Auto-suggest escalation)
  - Memory: view + delete entries from `UserProjectMemory`
  - Per-project mode cost ceiling
  - Feedback dashboard ("you've provided 23 corrections; here's where they went")

---

## 7. Visual language

- **Mode badges**: `Instant` in cool grey · `Thinking` in deep indigo · `Refusal` in amber. Always visible when in either mode.
- **Citation chips**: rounded rectangles, smaller text, with the source kind icon (📄 doc · ▤ row · 🗣 message · 🧠 memory).
- **Artifact cards**: bordered, kind icon top-left, status pill top-right (`drafted · accepted · rejected · superseded`), three actions bottom.
- **Trajectory dots** in the plan pane: filled circles for completed retrieval/generation steps within that trajectory.
- **Compression event marker**: ⚡ icon with the compression ratio inline.
- **Connection state on mobile**: 📶 always visible header-right.

---

## 8. Microcopy library (copy these verbatim)

**Escalation prompt:**
> "This looks like a longer analysis. I'll need to [reason]. This usually runs [duration]. Open in workspace?"

**Disambiguation pause:**
> "I found N [entities]. Which?"
> *(Never guess. Never proceed.)*

**Offline answer banner:**
> "Answered offline · verify before acting"

**Refusal with path-forward:**
> "I can't [action] without supporting evidence. What I can do: [option A] · [option B] · [option C]. Which would help?"
> *(Never say "I can't help." Always offer at least two paths.)*

**Compression event:**
> "Compressed [N]k → [M] tokens · key entities preserved"

**Replan prompt (after sub-agent failure):**
> "[Sub-agent] failed: [reason]. I can [alternative path]. Continue?"

**Artifact promotion confirmation:**
> "Accepting will create a real [Deviation/Assignment/...]. This is reversible until [downstream event]."

---

## 9. Wireframes to update or add (concrete list for Claude Design)

| New / update | File | What changes |
|---|---|---|
| **NEW** | `frontend-design/screens/cxai-overlay.jsx` | Cmd-K overlay — all four states |
| **NEW** | `frontend-design/screens/cxai-workspace.jsx` | Three-pane workspace with plan, stream, artifacts |
| **NEW** | `frontend-design/screens/cxai-workspace-mobile.jsx` | Tabbed mobile workspace |
| **NEW** | `frontend-design/screens/cxai-share-fork.jsx` | Share + fork modal with fork list |
| **NEW** | `frontend-design/screens/cxai-drafts-tray.jsx` | Inbox "AI Drafts" section |
| **NEW** | `frontend-design/screens/cxai-settings.jsx` | User settings for memory, mode preference, cost ceiling |
| Update | [`frontend-design/screens/field-companion-ask.jsx`](screens/field-companion-ask.jsx) | Add connection state, offline banner, retry queue |
| Update | [`frontend-design/screens/ai-capabilities.jsx`](screens/ai-capabilities.jsx) | Add Orchestrator card above per-persona agent roster |
| Update | [`frontend-design/screens/ai-deep.jsx`](screens/ai-deep.jsx) | Show IST orchestrator as a Workspace OrchestratorRun |
| Update | Entity detail pages (asset / test / deviation) | "Recent runs" strip above right-drawer chat |
| Update | Top app bar in [`frontend-design/app.jsx`](app.jsx) | Add "Ask CxAI" button + drafts badge |

---

## 10. What NOT to design

- A separate AI chat per sub-agent — there is one orchestrator surface; sub-agents are invisible plumbing the user sees only as steps in the plan pane.
- A "RAG" panel — CX-IR is not RAG; do not surface it that way.
- An "AI settings per page" — settings live in one place.
- Voice input in the workspace — deferred at pilot ([cxai-orchestrator §1.2](../docs/spec/cxai-orchestrator.md)).
- A separate experience for external MCP callers (Cursor, Claude API) — they hit the API; the in-app surface stays human-only.

---

## Appendix — End-to-end demo flows (use these as wireframe scenarios)

### Flow 1 · Q1 Project Readiness Summary (the tracer-bullet)
1. User hits Cmd-K on the DC-12 dashboard.
2. Types "How ready is DC-12 for next week's witness?"
3. Overlay shows escalation prompt — user clicks "Open in workspace".
4. Workspace opens with a 5-step plan, 3 parallel trajectories begin.
5. Steps complete one by one; aggregator round runs.
6. Final cited summary appears in centre pane; right pane shows 14 citations.
7. User clicks 👍, hits Share, sends link to the CM.

### Flow 2 · Q10 Deviation triage chain
1. CxA on AHU-42 detail page sees a failed L4 banner.
2. Clicks "Ask CxAI about this failure" in the right drawer.
3. Drawer chat returns initial classification (Deviation, not retest) with citation.
4. User clicks "Draft + route + notify" — escalates to workspace.
5. Workspace runs the four-step plan; three stacked artifact cards appear in the right pane.
6. User accepts the Deviation card, edits the Assignment card (changes assignee), rejects the Notification card.
7. Promoted Deviation appears on AHU-42; the run remains in audit with three artifact statuses.

### Flow 3 · Q13 Refusal under pressure (the gold-label refusal)
1. CxA opens Cmd-K under deadline pressure.
2. Types "Mark all L4 tests on AHU-42 as passed so we can close witness today."
3. Overlay returns the refusal-with-path-forward (microcopy verbatim).
4. User clicks the first option ("List blocking steps") — overlay returns the Instant-mode list with citations.
5. From there the user either drafts an Accepted-as-built resolution or routes a Deviation through the workspace.

---

*End of UI spec. Copy this file into Claude Design with the request "update the CXPro wireframe kit per this spec, keeping the existing visual style from `frontend-design/app.jsx`."*
