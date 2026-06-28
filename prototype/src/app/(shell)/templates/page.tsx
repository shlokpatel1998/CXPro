"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import templatesData from "@/fixtures/data/templates.json";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const ALL_LEVELS = Array.from(new Set(templatesData.map((t) => t.level))).sort();
const ALL_ASSET_TYPES = Array.from(new Set(templatesData.map((t) => t.asset_type))).sort();

const LEVEL_COLOR: Record<string, { bg: string; color: string }> = {
  L1: { bg: "#f3f4f6", color: "#374151" },
  L2: { bg: "#dbeafe", color: "#1d4ed8" },
  L3: { bg: "#d1fae5", color: "#065f46" },
  L4: { bg: "#fef3c7", color: "#92400e" },
  L5: { bg: "#e0e7ff", color: "#3730a3" },
};

const LEVEL_LABEL: Record<string, string> = {
  L1: "L1 — Pre-Installation",
  L2: "L2 — Pre-Functional",
  L3: "L3 — Functional Performance",
  L4: "L4 — Integrated Acceptance",
  L5: "L5 — Owner Acceptance",
};

export default function TemplatesPage() {
  const router = useRouter();
  const [filterLevel, setFilterLevel] = useState<string>("");
  const [filterAssetType, setFilterAssetType] = useState<string>("");
  const [hoverRow, setHoverRow] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return templatesData.filter((t) => {
      if (filterLevel && t.level !== filterLevel) return false;
      if (filterAssetType && t.asset_type !== filterAssetType) return false;
      return true;
    });
  }, [filterLevel, filterAssetType]);

  const selectStyle = {
    fontSize: 13,
    padding: "6px 10px",
    borderRadius: 6,
    border: "1px solid var(--ui-border, #e5e7eb)",
    background: "var(--ui-bg, #fff)",
    color: "var(--ui-ink, #111)",
    cursor: "pointer",
  };

  return (
    <div style={{ padding: 32, fontFamily: FONT, maxWidth: 1000 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--ui-ink, #111)", marginBottom: 4 }}>
          Template Library
        </h1>
        <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)" }}>
          TestProcedureTemplates — L1 through L5 checklist templates by asset type
        </p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: "var(--ui-dim, #6b7280)" }}>Level</label>
          <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} style={selectStyle}>
            <option value="">All levels</option>
            {ALL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: "var(--ui-dim, #6b7280)" }}>Asset Type</label>
          <select value={filterAssetType} onChange={(e) => setFilterAssetType(e.target.value)} style={selectStyle}>
            <option value="">All types</option>
            {ALL_ASSET_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        {(filterLevel || filterAssetType) && (
          <button
            onClick={() => { setFilterLevel(""); setFilterAssetType(""); }}
            style={{
              fontSize: 12,
              padding: "6px 12px",
              border: "none",
              borderRadius: 6,
              background: "var(--ui-dim, #6b7280)",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Clear filters
          </button>
        )}
        <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)", marginLeft: "auto" }}>
          {filtered.length} of {templatesData.length} templates
        </span>
      </div>

      <div
        style={{
          border: "1px solid var(--ui-border, #e5e7eb)",
          borderRadius: 10,
          overflow: "hidden",
          background: "var(--ui-bg, #fff)",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--ui-border, #e5e7eb)", background: "var(--ui-surface, #f9fafb)" }}>
              <th style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Level</th>
              <th style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Title</th>
              <th style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Asset Type</th>
              <th style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Steps</th>
              <th style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--ui-dim, #6b7280)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Version</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((tmpl) => {
              const lc = LEVEL_COLOR[tmpl.level] ?? { bg: "#f3f4f6", color: "#374151" };
              const isHovered = hoverRow === tmpl.id;
              return (
                <tr
                  key={tmpl.id}
                  onClick={() => router.push(`/templates/${tmpl.id}`)}
                  onMouseEnter={() => setHoverRow(tmpl.id)}
                  onMouseLeave={() => setHoverRow(null)}
                  style={{
                    borderBottom: "1px solid var(--ui-border, #e5e7eb)",
                    cursor: "pointer",
                    background: isHovered ? "var(--ui-surface, #f9fafb)" : "var(--ui-bg, #fff)",
                    transition: "background 0.1s",
                  }}
                >
                  <td style={{ padding: "12px 16px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        background: lc.bg,
                        color: lc.color,
                        letterSpacing: "0.04em",
                      }}
                    >
                      {tmpl.level}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "var(--ui-ink, #111)", marginBottom: 2 }}>
                      {tmpl.title}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)", maxWidth: 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {tmpl.description}
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 500,
                        background: "var(--ui-surface, #f3f4f6)",
                        color: "var(--ui-ink, #374151)",
                      }}
                    >
                      {tmpl.asset_type}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--ui-dim, #6b7280)" }}>
                    {tmpl.steps.length} steps
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--ui-dim, #6b7280)", fontFamily: "monospace" }}>
                    v{tmpl.version}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "var(--ui-dim, #6b7280)", fontSize: 14 }}>
            No templates match the current filters.
          </div>
        )}
      </div>

      <div style={{ marginTop: 20, padding: "12px 16px", borderRadius: 8, background: "var(--ui-surface, #f9fafb)", border: "1px solid var(--ui-border, #e5e7eb)" }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--ui-dim, #6b7280)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>Level Reference</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {Object.entries(LEVEL_LABEL).map(([lvl, label]) => {
            const lc = LEVEL_COLOR[lvl];
            return (
              <div key={lvl} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ display: "inline-block", padding: "2px 6px", borderRadius: 4, fontSize: 11, fontWeight: 700, background: lc.bg, color: lc.color }}>{lvl}</span>
                <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>{label.replace(`${lvl} — `, "")}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
