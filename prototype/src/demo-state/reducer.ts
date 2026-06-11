import type { DemoStep, DemoAction, FixtureOverlay, ReducerResult } from "./types";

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

export function demoReducer(
  currentStep: DemoStep,
  action: DemoAction,
  currentOverlay: FixtureOverlay = {}
): ReducerResult {
  if (action.kind === "switch-persona") {
    return { nextStep: currentStep, fixtureOverlay: currentOverlay };
  }

  switch (currentStep) {
    case "onboarding": {
      if (action.kind === "advance") {
        return { nextStep: "oca-dashboard", fixtureOverlay: currentOverlay };
      }
      break;
    }

    case "oca-dashboard": {
      if (action.kind === "advance") {
        return { nextStep: "ai-drafts-ready", fixtureOverlay: currentOverlay };
      }
      break;
    }

    case "ai-drafts-ready": {
      if (action.kind === "accept-all-drafts") {
        const checklistStatuses = Object.fromEntries(
          DRAFT_CHECKLIST_IDS.map((id) => [id, "active" as const])
        );
        return {
          nextStep: "checklists-active",
          fixtureOverlay: {
            ...currentOverlay,
            checklistStatuses,
            acceptedDraftIds: DRAFT_CHECKLIST_IDS,
          },
        };
      }
      break;
    }

    case "checklists-active": {
      if (action.kind === "advance") {
        return { nextStep: "field-execution", fixtureOverlay: currentOverlay };
      }
      break;
    }

    case "field-execution": {
      if (action.kind === "fail-step") {
        return {
          nextStep: "step-failed",
          fixtureOverlay: {
            ...currentOverlay,
            failedStepId: action.stepId,
            checklistStatuses: {
              ...currentOverlay.checklistStatuses,
              "cl-ups-01-l2": "failed",
            },
          },
        };
      }
      break;
    }

    case "step-failed": {
      if (action.kind === "advance") {
        return { nextStep: "deviation-proposed", fixtureOverlay: currentOverlay };
      }
      break;
    }

    case "deviation-proposed": {
      if (action.kind === "confirm-deviation") {
        return {
          nextStep: "handover-preview",
          fixtureOverlay: {
            ...currentOverlay,
            deviationState: "confirmed",
          },
        };
      }
      break;
    }

    case "handover-preview": {
      break;
    }
  }

  return { nextStep: currentStep, fixtureOverlay: currentOverlay };
}
