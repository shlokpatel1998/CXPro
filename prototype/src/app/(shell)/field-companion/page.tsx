"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import checklistsData from "@/fixtures/data/checklists.json";
import { useDemoState } from "@/demo-state/DemoContext";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const UPS01_CHECKLIST = checklistsData.find((cl) => cl.id === "cl-ups-01-l2")!;

type StepResult = "pass" | "fail" | null;

export default function FieldCompanionPage() {
  const router = useRouter();
  const { state, dispatch } = useDemoState();
  const { persona, currentStep } = state;

  const [stepResults, setStepResults] = useState<Record<string, StepResult>>({});
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  if (persona !== "field_tech") {
    return (
      <div
        style={{
          maxWidth: 430,
          margin: "0 auto",
          padding: "24px 16px",
          fontFamily: FONT,
          textAlign: "center",
        }}
      >
        <div
          style={{
            padding: 24,
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 12,
            background: "var(--ui-panel, #f9fafb)",
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 12 }}>⚙</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ui-ink, #374151)", marginBottom: 8 }}>
            Field Companion
          </div>
          <div style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)", marginBottom: 16 }}>
            Switch to Field Tech persona to access the field companion screen.
          </div>
        </div>
      </div>
    );
  }

  const steps = UPS01_CHECKLIST.steps;
  const activeStep = steps[currentStepIndex];
  const completedCount = Object.values(stepResults).filter(Boolean).length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  function markPass(stepId: string) {
    setStepResults((prev) => ({ ...prev, [stepId]: "pass" }));
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((i) => i + 1);
    }
  }

  function markFail(stepId: string) {
    setStepResults((prev) => ({ ...prev, [stepId]: "fail" }));
    setFailed(true);
    dispatch({ kind: "fail-step", stepId });
  }

  if (failed || currentStep === "step-failed") {
    const failedStepId = state.overlay.failedStepId ?? Object.keys(stepResults).find((k) => stepResults[k] === "fail");
    const failedStep = steps.find((s) => s.id === failedStepId);
    return (
      <div
        style={{
          maxWidth: 430,
          margin: "0 auto",
          padding: "16px 12px",
          fontFamily: FONT,
        }}
      >
        <div
          style={{
            background: "#fee2e2",
            border: "1.5px solid #fca5a5",
            borderRadius: 12,
            padding: "16px 16px 20px",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 20 }}>⚠</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#b91c1c" }}>Step Failed</span>
          </div>
          <div style={{ fontSize: 13, color: "#7f1d1d", marginBottom: 4 }}>
            {failedStep?.description ?? "A step was marked as failed."}
          </div>
          {failedStep?.expected_result && (
            <div style={{ fontSize: 12, color: "#991b1b", marginTop: 6 }}>
              Expected: {failedStep.expected_result}
            </div>
          )}
        </div>

        <div
          style={{
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 12,
            padding: "16px",
            background: "var(--ui-bg, #fff)",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
            Next Actions
          </div>
          <button
            onClick={() => router.push(`/deviations/dev-ups01-bypass-001`)}
            style={{
              width: "100%",
              padding: "12px 16px",
              marginBottom: 8,
              border: "none",
              borderRadius: 8,
              background: "#b91c1c",
              color: "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: FONT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span>⚡</span> View AI Deviation Proposal
          </button>
          <button
            onClick={() => router.push("/inbox")}
            style={{
              width: "100%",
              padding: "12px 16px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 8,
              background: "none",
              color: "var(--ui-ink, #374151)",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: FONT,
            }}
          >
            Return to Inbox
          </button>
        </div>

        <div style={{ fontSize: 11, color: "var(--ui-dim, #9ca3af)", textAlign: "center" }}>
          Demo state: step-failed · UPS-01 bypass transfer
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 430,
        margin: "0 auto",
        padding: "16px 12px",
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          border: "1px solid var(--ui-line, #e5e7eb)",
          borderRadius: 12,
          overflow: "hidden",
          background: "var(--ui-bg, #fff)",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            padding: "12px 16px",
            background: "var(--ui-panel, #f9fafb)",
            borderBottom: "1px solid var(--ui-line, #e5e7eb)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <div>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--ui-accent, #3b82f6)",
                  fontFamily: "ui-monospace, SFMono-Regular, monospace",
                }}
              >
                UPS-01
              </span>
              <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)", marginLeft: 8 }}>
                L2 Pre-Functional Checklist
              </span>
            </div>
            <span
              style={{
                padding: "2px 8px",
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 600,
                background: "#dbeafe",
                color: "#1d4ed8",
              }}
            >
              In Progress
            </span>
          </div>
          <div style={{ height: 4, background: "var(--ui-line, #e5e7eb)", borderRadius: 4, marginTop: 8 }}>
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                background: "var(--ui-accent, #3b82f6)",
                borderRadius: 4,
                transition: "width 0.3s ease",
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 11, color: "var(--ui-dim, #9ca3af)" }}>
            <span>{completedCount} of {steps.length} steps</span>
            <span>{progressPct}%</span>
          </div>
        </div>
      </div>

      <div
        style={{
          border: "2px solid var(--ui-accent, #3b82f6)",
          borderRadius: 12,
          overflow: "hidden",
          background: "var(--ui-bg, #fff)",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            padding: "10px 16px",
            background: "var(--ui-panel, #f0f4ff)",
            borderBottom: "1px solid var(--ui-line, #dbeafe)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: "var(--ui-accent, #3b82f6)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {activeStep.order}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ui-accent, #3b82f6)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Current Step
          </span>
        </div>
        <div style={{ padding: "16px" }}>
          <p
            style={{
              margin: "0 0 10px",
              fontSize: 15,
              fontWeight: 600,
              lineHeight: 1.5,
              color: "var(--ui-ink, #111)",
            }}
          >
            {activeStep.description}
          </p>
          {activeStep.expected_result && (
            <div
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                fontSize: 12,
                color: "#15803d",
                marginBottom: 10,
              }}
            >
              <span style={{ fontWeight: 600 }}>Expected: </span>
              {activeStep.expected_result}
            </div>
          )}
          <div
            style={{
              padding: "8px 12px",
              borderRadius: 6,
              background: "var(--ui-panel, #f9fafb)",
              border: "1px solid var(--ui-line, #e5e7eb)",
              fontSize: 11,
              color: "var(--ui-dim, #6b7280)",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span>🎙</span>
            <span>Voice-to-step — tap mic to dictate result (demo)</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 10,
            padding: "12px 16px",
            borderTop: "1px solid var(--ui-line, #e5e7eb)",
          }}
        >
          <button
            onClick={() => markPass(activeStep.id)}
            style={{
              flex: 1,
              padding: "14px 8px",
              border: "none",
              borderRadius: 8,
              background: "#16a34a",
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: FONT,
            }}
          >
            ✓ Pass
          </button>
          <button
            onClick={() => markFail(activeStep.id)}
            style={{
              flex: 1,
              padding: "14px 8px",
              border: "none",
              borderRadius: 8,
              background: "#dc2626",
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: FONT,
            }}
          >
            ✕ Fail
          </button>
        </div>
      </div>

      <div
        style={{
          border: "1px solid var(--ui-line, #e5e7eb)",
          borderRadius: 12,
          overflow: "hidden",
          background: "var(--ui-bg, #fff)",
        }}
      >
        <div
          style={{
            padding: "10px 16px",
            background: "var(--ui-panel, #f9fafb)",
            borderBottom: "1px solid var(--ui-line, #e5e7eb)",
            fontSize: 11,
            fontWeight: 600,
            color: "var(--ui-dim, #6b7280)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          All Steps
        </div>
        {steps.map((step, idx) => {
          const result = stepResults[step.id];
          const isCurrent = idx === currentStepIndex && !failed;
          return (
            <div
              key={step.id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "10px 16px",
                borderBottom: idx < steps.length - 1 ? "1px solid var(--ui-line, #f3f4f6)" : "none",
                background: isCurrent ? "var(--ui-panel, #f0f4ff)" : "transparent",
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  fontWeight: 700,
                  background: result === "pass"
                    ? "#16a34a"
                    : result === "fail"
                    ? "#dc2626"
                    : isCurrent
                    ? "var(--ui-accent, #3b82f6)"
                    : "var(--ui-line, #e5e7eb)",
                  color: result || isCurrent ? "#fff" : "var(--ui-dim, #9ca3af)",
                  marginTop: 1,
                }}
              >
                {result === "pass" ? "✓" : result === "fail" ? "✕" : step.order}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: isCurrent ? 600 : 400,
                    color: result === "pass"
                      ? "var(--ui-dim, #6b7280)"
                      : result === "fail"
                      ? "#dc2626"
                      : "var(--ui-ink, #374151)",
                    textDecoration: result === "pass" ? "line-through" : "none",
                    lineHeight: 1.4,
                  }}
                >
                  {step.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
