"use client";

import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import templatesData from "@/fixtures/data/templates.json";
import assetsData from "@/fixtures/data/assets.json";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const LEVEL_COLOR: Record<string, { bg: string; color: string }> = {
  L1: { bg: "#f3f4f6", color: "#374151" },
  L2: { bg: "#dbeafe", color: "#1d4ed8" },
  L3: { bg: "#d1fae5", color: "#065f46" },
  L4: { bg: "#fef3c7", color: "#92400e" },
  L5: { bg: "#e0e7ff", color: "#3730a3" },
};

const LEVEL_LABEL: Record<string, string> = {
  L1: "Pre-Installation",
  L2: "Pre-Functional",
  L3: "Functional Performance",
  L4: "Integrated Acceptance",
  L5: "Owner Acceptance",
};

export default function TemplateDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const template = templatesData.find((t) => t.id === id);
  const [applied, setApplied] = useState(false);

  if (!template) {
    return (
      <div style={{ padding: 32, fontFamily: FONT }}>
        <p style={{ color: "var(--ui-dim, #6b7280)" }}>Template not found.</p>
        <button
          onClick={() => router.push("/templates")}
          style={{ marginTop: 12, fontSize: 13, color: "var(--ui-accent, #3b82f6)", background: "none", border: "none", cursor: "pointer" }}
        >
          ← Back to Templates
        </button>
      </div>
    );
  }

  const matchingAssets = assetsData.filter(
    (a) => a.asset_type === template.asset_type
  );

  const lc = LEVEL_COLOR[template.level] ?? { bg: "#f3f4f6", color: "#374151" };

  const chipStyle = (bg: string, color: string) => ({
    display: "inline-block" as const,
    padding: "2px 8px",
    borderRadius: 4,
    fontSize: 11,
    fontWeight: 700 as const,
    background: bg,
    color,
    marginRight: 6,
  });

  return (
    <div style={{ padding: 32, fontFamily: FONT, maxWidth: 900 }}>
      <button
        onClick={() => router.push("/templates")}
        style={{
          fontSize: 13,
          color: "var(--ui-accent, #3b82f6)",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        ← Template Library
      </button>

      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 28,
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
            <span style={chipStyle(lc.bg, lc.color)}>{template.level}</span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--ui-dim, #6b7280)",
                textTransform: "uppercase" as const,
                letterSpacing: "0.05em",
              }}
            >
              {LEVEL_LABEL[template.level]}
            </span>
            <span
              style={{
                display: "inline-block",
                padding: "2px 8px",
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 500,
                background: "var(--ui-surface, #f3f4f6)",
                color: "var(--ui-ink, #374151)",
              }}
            >
              {template.asset_type}
            </span>
            <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)", fontFamily: "monospace" }}>
              v{template.version}
            </span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--ui-ink, #111)", marginBottom: 8, lineHeight: 1.3 }}>
            {template.title}
          </h1>
          <p style={{ fontSize: 14, color: "var(--ui-dim, #6b7280)", lineHeight: 1.6, maxWidth: 600 }}>
            {template.description}
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>
        <div>
          <div
            style={{
              background: "var(--ui-bg, #fff)",
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              overflow: "hidden",
              marginBottom: 20,
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                borderBottom: "1px solid var(--ui-border, #e5e7eb)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #111)" }}>
                Steps
              </span>
              <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>
                {template.steps.length} steps
              </span>
            </div>
            <div>
              {template.steps.map((step, idx) => (
                <div
                  key={step.id}
                  style={{
                    display: "flex",
                    gap: 14,
                    padding: "14px 18px",
                    borderBottom: idx < template.steps.length - 1 ? "1px solid var(--ui-border, #e5e7eb)" : "none",
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      background: lc.bg,
                      color: lc.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 700,
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  >
                    {step.order}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, color: "var(--ui-ink, #111)", marginBottom: 4 }}>
                      {step.description}
                    </div>
                    {step.expected_result && (
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--ui-dim, #6b7280)",
                          padding: "4px 8px",
                          background: "var(--ui-surface, #f9fafb)",
                          borderRadius: 4,
                          borderLeft: "3px solid var(--ui-border, #e5e7eb)",
                        }}
                      >
                        ✓ {step.expected_result}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              background: "var(--ui-bg, #fff)",
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--ui-border, #e5e7eb)" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #111)" }}>Parameters</span>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--ui-surface, #f9fafb)", borderBottom: "1px solid var(--ui-border, #e5e7eb)" }}>
                  <th style={{ padding: "8px 18px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Parameter</th>
                  <th style={{ padding: "8px 18px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Unit</th>
                  <th style={{ padding: "8px 18px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Required</th>
                </tr>
              </thead>
              <tbody>
                {template.parameters.map((param, idx) => (
                  <tr
                    key={param.id}
                    style={{
                      borderBottom: idx < template.parameters.length - 1 ? "1px solid var(--ui-border, #e5e7eb)" : "none",
                    }}
                  >
                    <td style={{ padding: "10px 18px", fontSize: 13, color: "var(--ui-ink, #111)" }}>{param.name}</td>
                    <td style={{ padding: "10px 18px", fontSize: 13, color: "var(--ui-dim, #6b7280)", fontFamily: "monospace" }}>
                      {param.unit || "—"}
                    </td>
                    <td style={{ padding: "10px 18px" }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "2px 6px",
                          borderRadius: 4,
                          background: param.required ? "#d1fae5" : "#f3f4f6",
                          color: param.required ? "#065f46" : "#6b7280",
                        }}
                      >
                        {param.required ? "Required" : "Optional"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              background: "var(--ui-bg, #fff)",
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--ui-border, #e5e7eb)" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #111)" }}>Apply to Assets</span>
            </div>
            <div style={{ padding: 18 }}>
              <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)", marginBottom: 14, lineHeight: 1.5 }}>
                {matchingAssets.length > 0
                  ? `${matchingAssets.length} ${template.asset_type} asset${matchingAssets.length !== 1 ? "s" : ""} in this project are eligible.`
                  : `No ${template.asset_type} assets found in this project.`}
              </p>
              {matchingAssets.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  {matchingAssets.slice(0, 5).map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 0",
                        borderBottom: "1px solid var(--ui-border, #f3f4f6)",
                      }}
                    >
                      <input type="checkbox" defaultChecked style={{ cursor: "pointer" }} />
                      <span style={{ fontSize: 13, fontFamily: "monospace", color: "var(--ui-accent, #3b82f6)", fontWeight: 600 }}>
                        {a.tag}
                      </span>
                      <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>{a.asset_type}</span>
                    </div>
                  ))}
                  {matchingAssets.length > 5 && (
                    <div style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)", marginTop: 6 }}>
                      + {matchingAssets.length - 5} more
                    </div>
                  )}
                </div>
              )}
              <button
                onClick={() => {
                  if (matchingAssets.length > 0) setApplied(true);
                }}
                disabled={matchingAssets.length === 0 || applied}
                style={{
                  width: "100%",
                  padding: "10px 0",
                  borderRadius: 8,
                  border: "none",
                  background: applied
                    ? "#d1fae5"
                    : matchingAssets.length === 0
                    ? "var(--ui-border, #e5e7eb)"
                    : "var(--ui-accent, #3b82f6)",
                  color: applied
                    ? "#065f46"
                    : matchingAssets.length === 0
                    ? "var(--ui-dim, #9ca3af)"
                    : "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: matchingAssets.length === 0 || applied ? "default" : "pointer",
                  transition: "background 0.15s",
                }}
              >
                {applied
                  ? "✓ Applied to selected assets"
                  : matchingAssets.length === 0
                  ? "No eligible assets"
                  : `Apply to ${Math.min(matchingAssets.length, 5)} asset${Math.min(matchingAssets.length, 5) !== 1 ? "s" : ""}`}
              </button>
              {applied && (
                <p style={{ fontSize: 11, color: "var(--ui-dim, #6b7280)", marginTop: 8, textAlign: "center" }}>
                  Checklists will appear in the Checklists screen.
                </p>
              )}
            </div>
          </div>

          <div
            style={{
              background: "var(--ui-bg, #fff)",
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              padding: 18,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #111)", marginBottom: 12 }}>Metadata</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Template ID", value: template.id, mono: true },
                { label: "Level", value: `${template.level} — ${LEVEL_LABEL[template.level]}` },
                { label: "Asset Type", value: template.asset_type },
                { label: "Version", value: `v${template.version}`, mono: true },
                {
                  label: "Created",
                  value: new Date(template.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  }),
                },
                { label: "Steps", value: `${template.steps.length}` },
                { label: "Parameters", value: `${template.parameters.length} (${template.parameters.filter((p) => p.required).length} required)` },
              ].map((row) => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>{row.label}</span>
                  <span
                    style={{
                      fontSize: 12,
                      color: "var(--ui-ink, #111)",
                      fontFamily: row.mono ? "monospace" : "inherit",
                      textAlign: "right",
                      wordBreak: "break-all" as const,
                      maxWidth: 180,
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
