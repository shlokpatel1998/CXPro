import { describe, it, expect } from "vitest";
import { demoReducer } from "../demo-state/reducer";
import type { DemoStep, DemoAction, FixtureOverlay } from "../demo-state/types";

const ALL_STEPS: DemoStep[] = [
  "onboarding",
  "oca-dashboard",
  "ai-drafts-ready",
  "checklists-active",
  "field-execution",
  "step-failed",
  "deviation-proposed",
  "handover-preview",
];

const DRAFT_CHECKLIST_IDS = [
  "cl-ups-01-l2",
  "cl-ups-02-l2",
  "cl-ups-03-l2",
  "cl-ups-04-l2",
  "cl-gen-1-l2",
  "cl-ats-1-l2",
  "cl-ats-2-l2",
  "cl-crah-01-l2",
  "cl-crah-02-l2",
  "cl-chwp-1-l2",
  "cl-ct-1-l2",
  "cl-fm200-1-l2",
];

describe("demoReducer — documented (step, action) pairs", () => {
  it("onboarding + advance → oca-dashboard", () => {
    const result = demoReducer("onboarding", { kind: "advance" });
    expect(result.nextStep).toBe("oca-dashboard");
  });

  it("oca-dashboard + advance → ai-drafts-ready", () => {
    const result = demoReducer("oca-dashboard", { kind: "advance" });
    expect(result.nextStep).toBe("ai-drafts-ready");
  });

  it("ai-drafts-ready + accept-all-drafts → checklists-active", () => {
    const result = demoReducer("ai-drafts-ready", { kind: "accept-all-drafts" });
    expect(result.nextStep).toBe("checklists-active");
  });

  it("checklists-active + advance → field-execution", () => {
    const result = demoReducer("checklists-active", { kind: "advance" });
    expect(result.nextStep).toBe("field-execution");
  });

  it("field-execution + fail-step → step-failed", () => {
    const result = demoReducer("field-execution", { kind: "fail-step", stepId: "step-1" });
    expect(result.nextStep).toBe("step-failed");
  });

  it("step-failed + advance → deviation-proposed", () => {
    const result = demoReducer("step-failed", { kind: "advance" });
    expect(result.nextStep).toBe("deviation-proposed");
  });

  it("deviation-proposed + confirm-deviation → handover-preview", () => {
    const result = demoReducer("deviation-proposed", { kind: "confirm-deviation" });
    expect(result.nextStep).toBe("handover-preview");
  });

  it("handover-preview + advance → stays at handover-preview", () => {
    const result = demoReducer("handover-preview", { kind: "advance" });
    expect(result.nextStep).toBe("handover-preview");
  });
});

describe("demoReducer — unhandled actions return currentStep", () => {
  it("onboarding + fail-step → stays at onboarding", () => {
    const result = demoReducer("onboarding", { kind: "fail-step", stepId: "s1" });
    expect(result.nextStep).toBe("onboarding");
  });

  it("ai-drafts-ready + advance → stays at ai-drafts-ready", () => {
    const result = demoReducer("ai-drafts-ready", { kind: "advance" });
    expect(result.nextStep).toBe("ai-drafts-ready");
  });

  it("field-execution + advance → stays at field-execution", () => {
    const result = demoReducer("field-execution", { kind: "advance" });
    expect(result.nextStep).toBe("field-execution");
  });
});

describe("demoReducer — full arc replay", () => {
  it("replays onboarding → handover-preview with all overlay arrays populated", () => {
    let step: DemoStep = "onboarding";
    let overlay: FixtureOverlay = {};

    const advance = (): void => {
      const r = demoReducer(step, { kind: "advance" }, overlay);
      step = r.nextStep;
      overlay = r.fixtureOverlay;
    };

    // Step 1: onboarding → oca-dashboard
    advance();
    expect(step).toBe("oca-dashboard");

    // Step 2: oca-dashboard → ai-drafts-ready
    advance();
    expect(step).toBe("ai-drafts-ready");

    // Step 3: accept-all-drafts → checklists-active
    const r3 = demoReducer(step, { kind: "accept-all-drafts" }, overlay);
    step = r3.nextStep;
    overlay = r3.fixtureOverlay;
    expect(step).toBe("checklists-active");

    // Step 4: checklists-active → field-execution
    advance();
    expect(step).toBe("field-execution");

    // Step 5: fail-step → step-failed
    const r5 = demoReducer(step, { kind: "fail-step", stepId: "step-verify-bypass" }, overlay);
    step = r5.nextStep;
    overlay = r5.fixtureOverlay;
    expect(step).toBe("step-failed");

    // Step 6: step-failed → deviation-proposed
    advance();
    expect(step).toBe("deviation-proposed");

    // Step 7: confirm-deviation → handover-preview
    const r7 = demoReducer(step, { kind: "confirm-deviation" }, overlay);
    step = r7.nextStep;
    overlay = r7.fixtureOverlay;
    expect(step).toBe("handover-preview");

    // Final assertions: all overlay arrays populated
    expect(overlay.acceptedDraftIds).toHaveLength(12);
    expect(overlay.acceptedDraftIds).toEqual(expect.arrayContaining(DRAFT_CHECKLIST_IDS));
    expect(overlay.checklistStatuses).toBeDefined();
    expect(overlay.checklistStatuses!["cl-ups-01-l2"]).toBe("failed");
    expect(overlay.failedStepId).toBe("step-verify-bypass");
    expect(overlay.deviationState).toBe("confirmed");
  });
});

describe("demoReducer — switch-persona property test", () => {
  const personas: Array<"cm" | "oca" | "cx_engineer" | "field_tech"> = [
    "cm",
    "oca",
    "cx_engineer",
    "field_tech",
  ];

  for (const step of ALL_STEPS) {
    for (const persona of personas) {
      it(`switch-persona from '${step}' with persona '${persona}' preserves currentStep`, () => {
        const action: DemoAction = { kind: "switch-persona", persona };
        const overlay: FixtureOverlay = { deviationState: "proposed" };
        const result = demoReducer(step, action, overlay);
        expect(result.nextStep).toBe(step);
        expect(result.fixtureOverlay).toEqual(overlay);
      });
    }
  }
});

describe("demoReducer — accept-all-drafts overlay contents", () => {
  it("populates all 12 draft checklist IDs as active", () => {
    const result = demoReducer("ai-drafts-ready", { kind: "accept-all-drafts" });
    expect(result.fixtureOverlay.acceptedDraftIds).toHaveLength(12);
    for (const id of DRAFT_CHECKLIST_IDS) {
      expect(result.fixtureOverlay.acceptedDraftIds).toContain(id);
      expect(result.fixtureOverlay.checklistStatuses?.[id]).toBe("active");
    }
  });
});

describe("demoReducer — fail-step overlay contents", () => {
  it("records the failing stepId and marks cl-ups-01-l2 as failed", () => {
    const result = demoReducer("field-execution", { kind: "fail-step", stepId: "step-abc" });
    expect(result.fixtureOverlay.failedStepId).toBe("step-abc");
    expect(result.fixtureOverlay.checklistStatuses?.["cl-ups-01-l2"]).toBe("failed");
  });
});

describe("demoReducer — confirm-deviation overlay contents", () => {
  it("sets deviationState to confirmed", () => {
    const result = demoReducer("deviation-proposed", { kind: "confirm-deviation" });
    expect(result.fixtureOverlay.deviationState).toBe("confirmed");
  });
});
