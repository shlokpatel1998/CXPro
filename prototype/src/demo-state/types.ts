export type DemoStep =
  | "onboarding"
  | "oca-dashboard"
  | "ai-drafts-ready"
  | "checklists-active"
  | "field-execution"
  | "step-failed"
  | "deviation-proposed"
  | "handover-preview";

export type DemoAction =
  | { kind: "advance" }
  | { kind: "accept-all-drafts" }
  | { kind: "fail-step"; stepId: string }
  | { kind: "confirm-deviation" }
  | { kind: "switch-persona"; persona: "cm" | "oca" | "cx_engineer" | "field_tech" };

export interface FixtureOverlay {
  checklistStatuses?: Record<string, "draft" | "active" | "in_progress" | "awaiting_witness" | "failed" | "complete">;
  failedStepId?: string;
  deviationState?: "proposed" | "confirmed";
  acceptedDraftIds?: string[];
}

export interface DemoState {
  currentStep: DemoStep;
  persona: "cm" | "oca" | "cx_engineer" | "field_tech";
  overlay: FixtureOverlay;
}

export interface ReducerResult {
  nextStep: DemoStep;
  fixtureOverlay: FixtureOverlay;
}
