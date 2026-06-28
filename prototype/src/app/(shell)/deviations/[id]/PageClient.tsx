"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import deviationsData from "@/fixtures/data/deviations.json";
import assetsData from "@/fixtures/data/assets.json";
import checklistsData from "@/fixtures/data/checklists.json";
import documentsData from "@/fixtures/data/documents.json";
import { ConfidenceChip, CitationChip, AiProposedActionButton, FeedbackThumbs } from "@/ai-surface";
import { AiChatDrawer } from "@/ai-surface";
import { useDemoState } from "@/demo-state/DemoContext";
import type { Citation } from "@/fixtures/schema/checklist";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const assetMap = Object.fromEntries(assetsData.map((a) => [a.id, a]));
const checklistMap = Object.fromEntries(checklistsData.map((c) => [c.id, c]));
const docMap = Object.fromEntries(documentsData.map((d) => [d.id, d.title]));

const DEVIATION_STATUS_CONFIG: Record<string, { bg: string; color: string; label: string }> = {
  proposed:        { bg: "rgba(99,102,241,0.12)", color: "#4338ca", label: "Proposed" },
  confirmed:       { bg: "rgba(234,179,8,0.12)", color: "#a16207", label: "Confirmed" },
  accepted_as_built: { bg: "rgba(34,197,94,0.12)", color: "#15803d", label: "Accepted as Built" },
  rejected:        { bg: "rgba(239,68,68,0.12)", color: "#dc2626", label: "Rejected" },
  open:            { bg: "rgba(245,158,11,0.12)", color: "#d97706", label: "Open" },
};

const SIMILAR_DEVIATIONS = [
  {
    id: "dev-crah01-airflow-002",
    tag: "DEV-002",
    title: "CRAH-01 airflow 12% below minimum specification",
    asset: "CRAH-01",
    status: "accepted_as_built",
    resolution: "Owner accepted revised airflow analysis from MEP engineer",
  },
  {
    id: "hist-dev-ups-bypass-2024",
    tag: "HIST-DEV-014",
    title: "UPS-02 bypass module substitution — similar 9PX-BP-Plus",
    asset: "UPS-02 (prior project)",
    status: "accepted_as_built",
    resolution: "Vendor engineering letter confirmed 9PX-BP-Plus meets critical power spec at 5ms tolerance",
  },
  {
    id: "hist-dev-ups-bypass-2023",
    tag: "HIST-DEV-022",
    title: "UPS bypass transfer exceeded design threshold — module variant",
    asset: "UPS-01 (Tier III colo, 2023)",
    status: "accepted_as_built",
    resolution: "Owner accepted 6ms transfer tolerance per ANSI/IEEE 446 allowance for this module series",
  },
];

export default function DeviationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { state, dispatch } = useDemoState();
  const [confirmed, setConfirmed] = useState(false);

  const id = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";
  const deviation = deviationsData.find((d) => d.id === id);

  if (!deviation) {
    return (
      <div style={{ padding: 32, fontFamily: FONT, color: "var(--ui-ink, #111)" }}>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Deviation not found</div>
        <div style={{ fontSize: 14, color: "var(--ui-dim, #777)", marginBottom: 20 }}>
          No deviation found with ID: {id}
        </div>
        <button
          type="button"
          onClick={() => router.back()}
          style={{
            padding: "6px 14px",
            borderRadius: 6,
            background: "var(--ui-accent, #2563eb)",
            color: "#fff",
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            fontFamily: FONT,
          }}
        >
          ← Back
        </button>
      </div>
    );
  }

  const asset = assetMap[deviation.asset_id];
  const checklist = checklistMap[deviation.checklist_instance_id];
  const citations = (deviation.citations ?? []) as Citation[];

  const isDeviationProposedStep = state.currentStep === "deviation-proposed" || state.currentStep === "step-failed";
  const deviationState = state.overlay.deviationState;
  const isConfirmed = confirmed || deviationState === "confirmed";

  const currentStatus = isConfirmed ? "confirmed" : deviation.status;
  const statusConfig = DEVIATION_STATUS_CONFIG[currentStatus] ?? DEVIATION_STATUS_CONFIG.proposed;

  function handleConfirmDeviation() {
    dispatch({ kind: "confirm-deviation" });
    setConfirmed(true);
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        overflow: "hidden",
        fontFamily: FONT,
        background: "var(--ui-bg, #f9fafb)",
      }}
    >
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px 28px",
          minWidth: 0,
        }}
      >
        <button
          type="button"
          onClick={() => router.back()}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            color: "var(--ui-dim, #777)",
            fontFamily: FONT,
            padding: "0 0 16px 0",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          ← Back
        </button>

        {/* Header */}
        <div
          style={{
            background: "var(--ui-panel, #fff)",
            border: "1px solid var(--ui-border, #e5e7eb)",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                <span
                  style={{
                    fontFamily: "Geist Mono, ui-monospace, monospace",
                    fontSize: 13,
                    fontWeight: 700,
                    color: "var(--ui-accent, #2563eb)",
                    background: "rgba(37,99,235,0.08)",
                    padding: "2px 8px",
                    borderRadius: 6,
                  }}
                >
                  {deviation.tag}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: statusConfig.bg,
                    color: statusConfig.color,
                  }}
                >
                  {statusConfig.label}
                </span>
                {deviation.ai_proposed && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: "rgba(99,102,241,0.08)",
                      color: "#4f46e5",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <span>⚡</span> AI-identified
                  </span>
                )}
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "var(--ui-ink, #111)",
                  marginBottom: 12,
                  lineHeight: 1.3,
                }}
              >
                {deviation.title}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {asset && (
                  <button
                    type="button"
                    onClick={() => router.push(`/assets/${asset.tag}`)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "3px 10px",
                      borderRadius: 6,
                      background: "rgba(37,99,235,0.07)",
                      color: "#1d4ed8",
                      fontSize: 12,
                      fontWeight: 600,
                      border: "1px solid rgba(37,99,235,0.2)",
                      cursor: "pointer",
                      fontFamily: FONT,
                    }}
                  >
                    Asset: {asset.tag}
                  </button>
                )}
                {checklist && (
                  <button
                    type="button"
                    onClick={() => router.push("/checklists")}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "3px 10px",
                      borderRadius: 6,
                      background: "rgba(16,185,129,0.07)",
                      color: "#047857",
                      fontSize: 12,
                      fontWeight: 600,
                      border: "1px solid rgba(16,185,129,0.2)",
                      cursor: "pointer",
                      fontFamily: FONT,
                    }}
                  >
                    Checklist: {checklist.id}
                  </button>
                )}
                {deviation.step_id && (
                  <span
                    style={{
                      padding: "3px 10px",
                      borderRadius: 6,
                      background: "var(--ui-bg, #f3f4f6)",
                      color: "var(--ui-dim, #6b7280)",
                      fontSize: 12,
                      fontFamily: "Geist Mono, ui-monospace, monospace",
                    }}
                  >
                    Step: {deviation.step_id}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* AI Proposal Card — shown at deviation-proposed step or when still in proposed state */}
        {(isDeviationProposedStep || deviation.status === "proposed") && !isConfirmed && (
          <div
            style={{
              background: "var(--ui-panel, #fff)",
              border: "2px solid rgba(99,102,241,0.3)",
              borderRadius: 12,
              padding: "20px 24px",
              marginBottom: 16,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: "linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)",
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 16 }}>⚡</span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#4338ca",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                AI Proposal
              </span>
              {deviation.confidence && (
                <ConfidenceChip level={deviation.confidence as "high" | "medium" | "low"} />
              )}
            </div>

            <div
              style={{
                fontSize: 14,
                color: "var(--ui-ink, #111)",
                lineHeight: 1.65,
                marginBottom: 16,
              }}
            >
              {deviation.ai_reasoning}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
              {citations.map((cit, i) => (
                <CitationChip
                  key={i}
                  citation={cit}
                  docName={docMap[cit.docId] ?? cit.docId}
                />
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <AiProposedActionButton
                label="File deviation + RFI"
                citations={citations}
                onConfirm={handleConfirmDeviation}
              />
              <FeedbackThumbs />
            </div>
          </div>
        )}

        {/* Confirmed state banner */}
        {isConfirmed && (
          <div
            style={{
              background: "rgba(34,197,94,0.08)",
              border: "1px solid rgba(34,197,94,0.3)",
              borderRadius: 10,
              padding: "14px 20px",
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 18 }}>✓</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#15803d" }}>
                Deviation confirmed — RFI filed
              </div>
              <div style={{ fontSize: 12, color: "#16a34a", marginTop: 2 }}>
                RFI-001 has been drafted and filed. Deviation status changed to Confirmed.
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        <div
          style={{
            background: "var(--ui-panel, #fff)",
            border: "1px solid var(--ui-border, #e5e7eb)",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
            Description
          </div>
          <div style={{ fontSize: 14, color: "var(--ui-ink, #111)", lineHeight: 1.65 }}>
            {deviation.description}
          </div>
          <div style={{ marginTop: 12 }}>
            <FeedbackThumbs />
          </div>
        </div>

        {/* Similar Past Deviations */}
        <div
          style={{
            background: "var(--ui-panel, #fff)",
            border: "1px solid var(--ui-border, #e5e7eb)",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 15 }}>⚡</span>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Similar Past Deviations
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: "1px 6px",
                borderRadius: 999,
                background: "rgba(99,102,241,0.10)",
                color: "#4f46e5",
              }}
            >
              AI-matched
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {SIMILAR_DEVIATIONS.map((sim) => {
              const simStatusConfig = DEVIATION_STATUS_CONFIG[sim.status] ?? DEVIATION_STATUS_CONFIG.proposed;
              const isNavigable = sim.id.startsWith("dev-");
              return (
                <div
                  key={sim.id}
                  onClick={() => isNavigable && router.push(`/deviations/${sim.id}`)}
                  style={{
                    padding: "12px 16px",
                    borderRadius: 8,
                    border: "1px solid var(--ui-border, #e5e7eb)",
                    background: "var(--ui-bg, #f9fafb)",
                    cursor: isNavigable ? "pointer" : "default",
                    transition: "border-color 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    if (isNavigable) (e.currentTarget as HTMLDivElement).style.borderColor = "#a5b4fc";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "var(--ui-border, #e5e7eb)";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontFamily: "Geist Mono, ui-monospace, monospace",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#6b7280",
                      }}
                    >
                      {sim.tag}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "1px 7px",
                        borderRadius: 999,
                        background: simStatusConfig.bg,
                        color: simStatusConfig.color,
                      }}
                    >
                      {simStatusConfig.label}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--ui-dim, #9ca3af)" }}>{sim.asset}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #111)", marginBottom: 4 }}>
                    {sim.title}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>
                    Resolution: {sim.resolution}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 14 }}>
            <FeedbackThumbs />
          </div>
        </div>

        {/* Draft RFI Card */}
        {deviation.draft_rfi_title && (
          <div
            style={{
              background: "var(--ui-panel, #fff)",
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 12,
              padding: "20px 24px",
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 15 }}>📋</span>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Draft RFI
              </div>
              {isConfirmed ? (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "1px 7px",
                    borderRadius: 999,
                    background: "rgba(34,197,94,0.12)",
                    color: "#15803d",
                  }}
                >
                  Filed
                </span>
              ) : (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "1px 7px",
                    borderRadius: 999,
                    background: "rgba(99,102,241,0.10)",
                    color: "#4f46e5",
                  }}
                >
                  AI-drafted
                </span>
              )}
            </div>

            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "var(--ui-ink, #111)",
                marginBottom: 10,
              }}
            >
              {deviation.draft_rfi_title}
            </div>

            <div
              style={{
                fontSize: 13,
                color: "var(--ui-dim, #555)",
                lineHeight: 1.7,
                background: "var(--ui-bg, #f8f8f8)",
                borderRadius: 8,
                padding: "12px 14px",
                marginBottom: 14,
                borderLeft: "3px solid rgba(99,102,241,0.4)",
              }}
            >
              {deviation.draft_rfi_body}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {!isConfirmed && (
                <AiProposedActionButton
                  label="File deviation + RFI"
                  citations={citations}
                  onConfirm={handleConfirmDeviation}
                />
              )}
              <FeedbackThumbs />
            </div>
          </div>
        )}
      </div>

      {/* Right drawer — entity-scoped AI chat */}
      <div
        style={{
          width: 320,
          flexShrink: 0,
          borderLeft: "1px solid var(--ui-border, #e5e7eb)",
          background: "var(--ui-panel, #fff)",
          overflow: "hidden",
        }}
      >
        <AiChatDrawer
          entityScope={{
            kind: "deviation",
            id: deviation.id,
            label: deviation.tag,
          }}
        />
      </div>
    </div>
  );
}
