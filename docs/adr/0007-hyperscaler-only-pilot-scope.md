---
status: accepted
---

# Pilot scope is hyperscaler data centers only — government/hospital and pharma CQV are out of scope

CXPro originally targeted three buyer segments: hyperscale data centers (primary), Ontario government/hospital projects, and pharma CQV (IQ/OQ/PQ). The pilot prototype is now scoped to **hyperscaler only**. The architecture (Demo Hyperscaler project, the "200 tests in 30 days, System 1 handover in 90 days" demo narrative, the regulatory seeds, the persona dashboards) was already weighted toward hyperscalers; the other two segments were aspirational expansion. They are now explicitly cut from the v0/v1 surface: Ontario OBC 2025, NRCan Guide, FDA 21 CFR Part 11, pharma IQ/OQ/PQ language, FedRAMP / Protected B, French bilingual, hospital-specific Space hierarchies. The decision was driven by the recognition that each non-hyperscaler segment requires fundamentally different product posture — pharma CQV mandates electronic-signature rigor that contradicts the AI-first UX (a single draft of an OQ protocol by an ungrounded LLM is a regulatory-grade incident), Ontario hospital procurement requires AHJ-flow surfaces and conservative paper-trail compliance, and government work requires authorization regimes (FedRAMP, Protected B) that would dominate engineering budget for years. Trying to win all three with one prototype would dilute the demo narrative and double the regulatory-content surface. The hyperscaler segment alone is large enough to sustain the company through Year 2.

## Consequences

- All non-hyperscaler verticals removed from `docs/architecture.md` §1, §6, §13, §14 and from `CONTEXT.md` examples and `RegulatoryFramework` enumeration.
- Regulatory seed content for v0/v1 is reduced to: ASHRAE 202, NFPA 72, LEED v4.1 (data-center scope). OBC 2025 / NRCan / FDA Part 11 dropped.
- `Space.kind` examples updated to hyperscaler-canonical: `campus / building / floor / data_hall / rack_row / room`. `wing` retained in the enum but de-emphasized — hospital-specific examples removed.
- ADR 0003 (recursive Space/System/Asset) is retained — hyperscaler layout variability alone justifies recursion. Justification text updated to drop pharma + hospital examples; see ADR 0003.
- Persona set unchanged (CM, OCA, Cx Engineer, Field Tech, Design Engineer, Owner/FM, AI Agent) — all map cleanly to hyperscaler engagements.
- AHJ / AHJInspection aggregates retained — hyperscaler builds still require local electrical inspector sign-off for energization milestones.
- LEED retained at narrower scope — hyperscaler operators (Microsoft, Google, Meta) actively pursue LEED certification for their builds.
- Demo project (`Demo Hyperscaler`) elevated from one example to the single canonical fixture set.
- Re-entering pharma or government later remains possible — the bounded-context architecture isolates regulatory content and language adaptation behind `RegulatoryFramework` and `BrandingProfile`. The decision is reversible at the cost of a vertical-specific compliance pack, not a re-architecture.

## Tradeoff acknowledged

We are walking away from non-hyperscaler revenue for at least 18 months. The bet is that a focused hyperscaler-only product wins a paid pilot faster than a three-vertical generalist, and that the resulting reference customer (Equinix-tier or larger) opens more doors than a broader-but-shallower offering would.
