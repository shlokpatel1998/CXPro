"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import checklistsData from "@/fixtures/data/checklists.json";
import assetsData from "@/fixtures/data/assets.json";
import documentsData from "@/fixtures/data/documents.json";
import { useDemoState } from "@/demo-state/DemoContext";
import { ConfidenceChip, CitationChip } from "@/ai-surface";
import type { Citation } from "@/fixtures/schema/checklist";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const assetMap = Object.fromEntries(assetsData.map((a) => [a.id, a]));
const docMap = Object.fromEntries(documentsData.map((d) => [d.id, d.title]));

const STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  draft:            { bg: "#f3f4f6", color: "#6b7280" },
  active:           { bg: "#dbeafe", color: "#1d4ed8" },
  in_progress:      { bg: "#fef3c7", color: "#92400e" },
  awaiting_witness: { bg: "#e0e7ff", color: "#3730a3" },
  failed:           { bg: "#fee2e2", color: "#991b1b" },
  complete:         { bg: "#d1fae5", color: "#065f46" },
};

const STATUS_LABEL: Record<string, string> = {
  draft:            "Draft",
  active:           "Active",
  in_progress:      "In Progress",
  awaiting_witness: "Awaiting Witness",
  failed:           "Failed",
  complete:         "Complete",
};

function StatusChip({ status }: { status: string }) {
  const c = STATUS_COLOR[status] ?? { bg: "#f3f4f6", color: "#374151" };
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 10px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 600,
      background: c.bg,
      color: c.color,
    }}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

type ChecklistEntry = typeof checklistsData[number];

function resolveStatus(
  cl: ChecklistEntry,
  checklistStatuses?: Record<string, string>
): string {
  return checklistStatuses?.[cl.id] ?? cl.status;
}

interface ChecklistCardProps {
  cl: ChecklistEntry;
  status: string;
  isDraft: boolean;
  onAccept: () => void;
  onReject: () => void;
}

function ChecklistCard({ cl, status, isDraft, onAccept, onReject }: ChecklistCardProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const asset = assetMap[cl.asset_id];
  const citations = (cl.citations ?? []) as Citation[];

  const cardBorder = isDraft ? "2px solid #a78bfa" : "1px solid #e5e7eb";
  const cardBg = isDraft ? "#faf5ff" : "#ffffff";

  return (
    <div
      style={{
        border: cardBorder,
        borderRadius: 10,
        background: cardBg,
        padding: "16px 20px",
        marginBottom: 12,
        fontFamily: FONT,
        cursor: "pointer",
        transition: "box-shadow 0.15s",
      }}
      onClick={() => !editing && router.push(`/assets/${asset?.tag ?? cl.asset_id}`)}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
            {isDraft && (
              <span style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                background: "#ede9fe",
                color: "#7c3aed",
                borderRadius: 999,
                padding: "2px 10px",
                fontSize: 12,
                fontWeight: 700,
              }}>
                ⚡ AI drafted
              </span>
            )}
            <span style={{
              background: "#dbeafe",
              color: "#1d4ed8",
              borderRadius: 4,
              padding: "2px 8px",
              fontSize: 11,
              fontWeight: 600,
            }}>
              {cl.level}
            </span>
            <StatusChip status={status} />
          </div>
          <div style={{ fontWeight: 600, fontSize: 15, color: "#111827", marginBottom: 4 }}>
            {cl.title}
          </div>
          {asset && (
            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>
              Asset: <span style={{ fontFamily: "monospace", color: "#7c3aed" }}>{asset.tag}</span>
              {" · "}{asset.asset_type}
            </div>
          )}
          {isDraft && cl.confidence && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
              <ConfidenceChip level={cl.confidence as "high" | "medium" | "low"} />
              {citations.map((cit, i) => (
                <CitationChip
                  key={i}
                  citation={cit}
                  docName={docMap[cit.docId] ?? cit.docId}
                />
              ))}
            </div>
          )}
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
            {cl.steps.length} step{cl.steps.length !== 1 ? "s" : ""}
          </div>
        </div>
        {isDraft && (
          <div
            style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onAccept}
              style={{
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              ✓ Accept
            </button>
            <button
              onClick={onReject}
              style={{
                background: "#f3f4f6",
                color: "#374151",
                border: "none",
                borderRadius: 6,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ✕ Reject
            </button>
            <button
              onClick={() => setEditing((v) => !v)}
              style={{
                background: "#f3f4f6",
                color: "#374151",
                border: "none",
                borderRadius: 6,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ✏ Edit
            </button>
          </div>
        )}
      </div>
      {editing && (
        <div
          style={{ marginTop: 12, padding: 12, background: "#f9fafb", borderRadius: 6 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>Edit draft (visual only):</div>
          <textarea
            defaultValue={cl.title}
            rows={2}
            style={{ width: "100%", fontSize: 13, borderRadius: 4, border: "1px solid #d1d5db", padding: 8, boxSizing: "border-box" }}
          />
          <button
            onClick={() => setEditing(false)}
            style={{ marginTop: 8, background: "#7c3aed", color: "#fff", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChecklistsPage() {
  const { state, dispatch } = useDemoState();
  const { overlay, currentStep } = state;
  const [rejectedIds, setRejectedIds] = useState<Set<string>>(new Set());

  const isDraftsReady = currentStep === "ai-drafts-ready";
  const checklistStatuses = overlay.checklistStatuses ?? {};

  const visibleChecklists = useMemo(() => {
    return checklistsData.filter((cl) => !rejectedIds.has(cl.id));
  }, [rejectedIds]);

  const draftChecklists = useMemo(() => {
    return visibleChecklists.filter((cl) => {
      const status = resolveStatus(cl, checklistStatuses);
      return status === "draft" && cl.ai_drafted;
    });
  }, [visibleChecklists, checklistStatuses]);

  const activeChecklists = useMemo(() => {
    return visibleChecklists.filter((cl) => {
      const status = resolveStatus(cl, checklistStatuses);
      return status !== "draft" || !cl.ai_drafted;
    });
  }, [visibleChecklists, checklistStatuses]);

  function handleAcceptAll() {
    dispatch({ kind: "accept-all-drafts" });
  }

  function handleAcceptOne(_id: string) {
    dispatch({ kind: "accept-all-drafts" });
  }

  function handleReject(id: string) {
    setRejectedIds((prev) => new Set([...prev, id]));
  }

  return (
    <div style={{ padding: 32, fontFamily: FONT, maxWidth: 960 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", margin: 0, marginBottom: 4 }}>
          Checklists
        </h1>
        <p style={{ fontSize: 14, color: "#6b7280", margin: 0 }}>
          L2 Pre-Functional Checklists — Alpha DC 5MW Colo
        </p>
      </div>

      {isDraftsReady && draftChecklists.length > 0 && (
        <div style={{
          background: "linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%)",
          border: "1.5px solid #a78bfa",
          borderRadius: 12,
          padding: "20px 24px",
          marginBottom: 28,
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 20 }}>⚡</span>
                <span style={{ fontSize: 17, fontWeight: 700, color: "#7c3aed" }}>
                  {draftChecklists.length} AI-drafted checklists ready for review
                </span>
              </div>
              <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>
                Claude reviewed your submittals and sequence documents to generate these L2 PFCs. Review individually or accept all at once.
              </p>
            </div>
            <button
              onClick={handleAcceptAll}
              style={{
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "10px 22px",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              ✓ Accept all {draftChecklists.length} drafts
            </button>
          </div>
        </div>
      )}

      {isDraftsReady && draftChecklists.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#7c3aed", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
            <span>⚡</span> AI-Drafted Checklists
          </h2>
          {draftChecklists.map((cl) => (
            <ChecklistCard
              key={cl.id}
              cl={cl}
              status={resolveStatus(cl, checklistStatuses)}
              isDraft={true}
              onAccept={() => handleAcceptOne(cl.id)}
              onReject={() => handleReject(cl.id)}
            />
          ))}
        </div>
      )}

      {activeChecklists.length > 0 && (
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#374151", marginBottom: 12 }}>
            {isDraftsReady && draftChecklists.length > 0 ? "Other Checklists" : "All Checklists"}
          </h2>
          {activeChecklists.map((cl) => (
            <ChecklistCard
              key={cl.id}
              cl={cl}
              status={resolveStatus(cl, checklistStatuses)}
              isDraft={false}
              onAccept={() => {}}
              onReject={() => {}}
            />
          ))}
        </div>
      )}

      {visibleChecklists.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 0", color: "#9ca3af" }}>
          No checklists found.
        </div>
      )}
    </div>
  );
}
