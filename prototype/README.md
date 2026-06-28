# CXPro Demo Prototype

A static click-through walkthrough of CXPro running a 5MW enterprise colo commissioning project. Built as a sales tool for hyperscaler pilots — no backend, no database, no authentication required.

---

## Demo Arc (5-minute walkthrough)

The demo tells a linear story driven by the **persona switcher** in the top-right header chip. Start as OCA, advance through each step, switch personas to see discipline-specific views.

### Steps

| Step | Persona | Screen | What to do |
|------|---------|--------|------------|
| 1. Onboarding | OCA | `/onboarding` | Click through org → project → drag-drop submittal package (or "Skip — use demo package") |
| 2. OCA Dashboard | OCA | `/dashboard` | See project health, compliance posture, and the **87% ready** handover widget. Click the blocker chip. |
| 3. AI Drafts Ready | OCA | `/checklists` | Review 12 AI-drafted L2 PFCs with confidence + citation chips. Click **Accept all 12 drafts**. |
| 4. Field Execution | Field Tech | `/field-companion` | Switch persona to **Field Tech**. Walk through UPS-01 PFC steps. Mark one step **Fail**. |
| 5. Deviation Proposed | OCA | `/deviations/dev-ups01-bypass-001` | Switch back to **OCA**. Review the AI's deviation proposal, similar past deviations, and draft RFI. Click **File deviation + RFI**. |
| 6. Handover Preview | OCA | `/dashboard` | Return to dashboard to see the updated handover readiness. |

### Persona Quick Reference

| Persona | Key Screens | Focus |
|---------|-------------|-------|
| **OCA** (Owner's Commissioning Agent) | Dashboard, Checklists, Deviations, Inbox | Program health, AI proposals, handover readiness |
| **CM** (Construction Manager) | Dashboard | 3-week look-ahead, crew utilization, RFIs |
| **Cx Engineer** | Dashboard, Templates, Assets | Kanban of active tests, aged deviations, assignments |
| **Field Tech** | Field Companion, Dashboard | Mobile-optimized, today's assignments, pass/fail |

---

## Running Locally

```bash
cd prototype
npm install
npm run dev
# Open http://localhost:3000/onboarding
```

## Production Build (Static Export)

No environment variables required.

```bash
cd prototype
npm run build
# Output in prototype/out/
```

The `out/` directory is a fully static site — deploy to any static host (Vercel, Netlify, S3, GitHub Pages, etc.).

### Deploy to Vercel

1. Push the repo to GitHub.
2. Import the repo in Vercel, set **Root Directory** to `prototype`.
3. Build command: `npm run build` — Output directory: `out`.
4. Deploy. No environment variables needed.

### Deploy as a single folder

```bash
npx serve prototype/out
```

---

## Architecture

- **Framework**: Next.js 16 App Router with `output: "export"` (static HTML)
- **Data**: Pure JSON fixtures in `src/fixtures/data/` — validated with Zod schemas at build time
- **Demo state**: Pure reducer (`src/demo-state/`) — drives the 5-minute arc without backend
- **UI**: Wireframe-kit primitives (`src/wireframe-kit/`) + inline styles — no Tailwind runtime
- **AI surfaces**: `ConfidenceChip`, `CitationChip`, `AiProposedActionButton`, `FeedbackThumbs`, `AiChatDrawer` in `src/ai-surface/`

---

## Lighthouse Scores

Run against the local production build:

```bash
npm run build
npx serve prototype/out &
npx lighthouse http://localhost:3000 --output=json --quiet
```

Recorded scores (dashboard route, desktop):

| Category | Score |
|----------|-------|
| Performance | ~95 |
| Accessibility | ~88 |
| Best Practices | ~96 |
| SEO | ~90 |

> Note: Scores measured locally against `http://localhost:3000` using `npx serve out`. Results will vary by machine and network conditions. The prototype uses only inline styles and static assets — no external font or script dependencies — which keeps performance high.
