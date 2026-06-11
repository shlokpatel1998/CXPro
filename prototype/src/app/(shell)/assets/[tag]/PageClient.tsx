"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import assetsData from "@/fixtures/data/assets.json";
import spacesData from "@/fixtures/data/spaces.json";
import systemsData from "@/fixtures/data/systems.json";
import checklistsData from "@/fixtures/data/checklists.json";
import deviationsData from "@/fixtures/data/deviations.json";
import { AiChatDrawer } from "@/ai-surface";
import { useDemoState } from "@/demo-state/DemoContext";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const spaceMap = Object.fromEntries(spacesData.map((s) => [s.id, s.name]));
const systemMap = Object.fromEntries(systemsData.map((s) => [s.id, s.name]));

const LIFECYCLE_COLOR: Record<string, { bg: string; color: string }> = {
  pre_install:    { bg: "#f3f4f6", color: "#6b7280" },
  installed:      { bg: "#dbeafe", color: "#1d4ed8" },
  energized:      { bg: "#fef3c7", color: "#92400e" },
  commissioned:   { bg: "#d1fae5", color: "#065f46" },
  beneficial_use: { bg: "#e0e7ff", color: "#3730a3" },
  spare:          { bg: "#fce7f3", color: "#be185d" },
  retired:        { bg: "#f3f4f6", color: "#374151" },
};

const LIFECYCLE_LABEL: Record<string, string> = {
  pre_install:    "Pre-Install",
  installed:      "Installed",
  energized:      "Energized",
  commissioned:   "Commissioned",
  beneficial_use: "Beneficial Use",
  spare:          "Spare",
  retired:        "Retired",
};

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pre_install:    ["Install"],
  installed:      ["Energize", "Return to Pre-Install"],
  energized:      ["Commission", "De-Energize"],
  commissioned:   ["Put in Beneficial Use", "Return to Energized"],
  beneficial_use: ["Retire", "Return to Commissioned"],
  spare:          ["Energize", "Retire"],
  retired:        [],
};

const ROLE_ALLOWED_TRANSITIONS: Record<string, string[]> = {
  cm:           ["Install", "Return to Pre-Install"],
  oca:          ["Commission", "Put in Beneficial Use", "Retire", "Return to Commissioned"],
  cx_engineer:  ["Energize", "De-Energize", "Commission", "Return to Energized"],
  field_tech:   ["Energize", "De-Energize"],
};

const CHECKLIST_STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  draft:             { bg: "#f3f4f6", color: "#6b7280" },
  active:            { bg: "#dbeafe", color: "#1d4ed8" },
  in_progress:       { bg: "#fef3c7", color: "#92400e" },
  awaiting_witness:  { bg: "#e0e7ff", color: "#3730a3" },
  failed:            { bg: "#fee2e2", color: "#b91c1c" },
  complete:          { bg: "#d1fae5", color: "#065f46" },
};

const DEVIATION_STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  proposed:          { bg: "#fef3c7", color: "#92400e" },
  confirmed:         { bg: "#fee2e2", color: "#b91c1c" },
  under_review:      { bg: "#dbeafe", color: "#1d4ed8" },
  accepted_as_built: { bg: "#d1fae5", color: "#065f46" },
  rejected:          { bg: "#f3f4f6", color: "#374151" },
  voided:            { bg: "#f3f4f6", color: "#9ca3af" },
};

export default function AssetDetailPage() {
  const { tag } = useParams<{ tag: string }>();
  const router = useRouter();
  const { state } = useDemoState();
  const { persona } = state;

  const [activePanel, setActivePanel] = useState<"a" | "b">("a");

  const asset = assetsData.find(
    (a) => a.tag.toLowerCase() === (tag ?? "").toLowerCase()
  );

  if (!asset) {
    return (
      <div style={{ padding: 48, fontFamily: FONT, textAlign: "center" }}>
        <p style={{ fontSize: 15, color: "var(--ui-dim, #6b7280)" }}>
          Asset &ldquo;{tag}&rdquo; not found.
        </p>
        <button
          onClick={() => router.push("/assets")}
          style={{
            marginTop: 16,
            padding: "8px 16px",
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 6,
            background: "none",
            cursor: "pointer",
            fontFamily: FONT,
            fontSize: 13,
            color: "var(--ui-ink, #374151)",
          }}
        >
          ← Back to Assets
        </button>
      </div>
    );
  }

  const systemNames = (asset.system_ids as string[]).map((sid) => systemMap[sid] ?? sid);
  const spaceName = asset.parent_space_id ? (spaceMap[asset.parent_space_id] ?? asset.parent_space_id) : null;
  const parentAsset = asset.parent_asset_id
    ? assetsData.find((a) => a.id === asset.parent_asset_id)
    : null;

  const lifecycleStyle = LIFECYCLE_COLOR[asset.lifecycle_state] ?? LIFECYCLE_COLOR.pre_install;
  const lifecycleLabel = LIFECYCLE_LABEL[asset.lifecycle_state] ?? asset.lifecycle_state;

  const allowedTransitions = ALLOWED_TRANSITIONS[asset.lifecycle_state] ?? [];
  const roleTransitions = ROLE_ALLOWED_TRANSITIONS[persona] ?? [];
  const filteredTransitions = allowedTransitions.filter((t) => roleTransitions.includes(t));

  const assetChecklists = checklistsData.filter((cl) => cl.asset_id === asset.id);
  const assetDeviations = deviationsData.filter((d) => d.asset_id === asset.id);

  const nameplateEntries = asset.nameplate
    ? Object.entries(asset.nameplate as Record<string, unknown>)
    : [];

  return (
    <div style={{ display: "flex", height: "100%", fontFamily: FONT, minHeight: 0 }}>
      <div style={{ flex: 1, overflowY: "auto", padding: 32, minWidth: 0 }}>
        <button
          onClick={() => router.push("/assets")}
          style={{
            marginBottom: 20,
            padding: "6px 12px",
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 6,
            background: "none",
            cursor: "pointer",
            fontFamily: FONT,
            fontSize: 12,
            color: "var(--ui-dim, #6b7280)",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          ← Back to Assets
        </button>

        <div
          style={{
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 10,
            padding: "20px 24px",
            marginBottom: 20,
            background: "var(--ui-bg, #fff)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: "var(--ui-accent, #3b82f6)",
                    fontFamily: "ui-monospace, SFMono-Regular, monospace",
                  }}
                >
                  {asset.tag}
                </span>
                <span
                  style={{
                    padding: "3px 9px",
                    borderRadius: 5,
                    fontSize: 12,
                    fontWeight: 600,
                    background: lifecycleStyle.bg,
                    color: lifecycleStyle.color,
                  }}
                >
                  {lifecycleLabel}
                </span>
              </div>
              <div style={{ fontSize: 14, color: "var(--ui-dim, #6b7280)", marginBottom: 10 }}>
                {asset.asset_type}
                {asset.manufacturer && ` · ${asset.manufacturer}`}
                {asset.model && ` ${asset.model}`}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                {systemNames.map((name, i) => (
                  <span
                    key={i}
                    style={{
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 500,
                      background: "var(--ui-panel, #f0f4ff)",
                      color: "var(--ui-accent, #3b82f6)",
                      border: "1px solid var(--ui-line, #dbeafe)",
                    }}
                  >
                    {name}
                  </span>
                ))}
                {spaceName && (
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 500,
                      background: "var(--ui-panel, #f9fafb)",
                      color: "var(--ui-dim, #6b7280)",
                      border: "1px solid var(--ui-line, #e5e7eb)",
                    }}
                  >
                    📍 {spaceName}
                  </span>
                )}
                {parentAsset && (
                  <button
                    onClick={() => router.push(`/assets/${parentAsset.tag}`)}
                    style={{
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 500,
                      background: "none",
                      color: "var(--ui-dim, #6b7280)",
                      border: "1px solid var(--ui-line, #e5e7eb)",
                      cursor: "pointer",
                      fontFamily: FONT,
                    }}
                  >
                    ↑ {parentAsset.tag}
                  </button>
                )}
              </div>
            </div>

            {filteredTransitions.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
                {filteredTransitions.map((t) => (
                  <button
                    key={t}
                    style={{
                      padding: "7px 16px",
                      border: "none",
                      borderRadius: 6,
                      background: "var(--ui-accent, #3b82f6)",
                      color: "#fff",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: FONT,
                    }}
                    onClick={() => {}}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 0, marginBottom: 20, borderBottom: "1px solid var(--ui-line, #e5e7eb)" }}>
          {(["a", "b"] as const).map((panel) => (
            <button
              key={panel}
              onClick={() => setActivePanel(panel)}
              style={{
                padding: "8px 20px",
                border: "none",
                borderBottom: activePanel === panel ? "2px solid var(--ui-accent, #3b82f6)" : "2px solid transparent",
                background: "none",
                fontSize: 13,
                fontWeight: 600,
                color: activePanel === panel ? "var(--ui-accent, #3b82f6)" : "var(--ui-dim, #6b7280)",
                cursor: "pointer",
                fontFamily: FONT,
                marginBottom: -1,
              }}
            >
              {panel === "a" ? "Nameplate & Points" : "Tests & Deviations"}
            </button>
          ))}
        </div>

        {activePanel === "a" && (
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {nameplateEntries.length > 0 && (
              <div
                style={{
                  flex: "1 1 300px",
                  border: "1px solid var(--ui-line, #e5e7eb)",
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "var(--ui-bg, #fff)",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                    background: "var(--ui-panel, #f9fafb)",
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--ui-dim, #6b7280)",
                  }}
                >
                  Nameplate Data
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <tbody>
                    {nameplateEntries.map(([key, val], i) => (
                      <tr
                        key={key}
                        style={{
                          borderBottom: i < nameplateEntries.length - 1 ? "1px solid var(--ui-line, #f3f4f6)" : "none",
                        }}
                      >
                        <td
                          style={{
                            padding: "8px 16px",
                            fontSize: 12,
                            fontWeight: 500,
                            color: "var(--ui-dim, #6b7280)",
                            whiteSpace: "nowrap",
                            width: "40%",
                          }}
                        >
                          {key.replace(/_/g, " ")}
                        </td>
                        <td
                          style={{
                            padding: "8px 16px",
                            fontSize: 12,
                            color: "var(--ui-ink, #374151)",
                          }}
                        >
                          {String(val)}
                        </td>
                      </tr>
                    ))}
                    {asset.serial && (
                      <tr>
                        <td style={{ padding: "8px 16px", fontSize: 12, fontWeight: 500, color: "var(--ui-dim, #6b7280)", whiteSpace: "nowrap" }}>
                          serial
                        </td>
                        <td style={{ padding: "8px 16px", fontSize: 12, color: "var(--ui-ink, #374151)", fontFamily: "ui-monospace, SFMono-Regular, monospace" }}>
                          {asset.serial}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div
              style={{
                flex: "1 1 300px",
                border: "1px solid var(--ui-line, #e5e7eb)",
                borderRadius: 10,
                overflow: "hidden",
                background: "var(--ui-bg, #fff)",
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                  background: "var(--ui-panel, #f9fafb)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--ui-dim, #6b7280)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>Control Points</span>
                <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>
                  {asset.points.length} points
                </span>
              </div>
              {asset.points.length === 0 ? (
                <div style={{ padding: "24px 16px", textAlign: "center", fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
                  No points defined
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--ui-panel, #f9fafb)" }}>
                      {["ISA Tag", "Label", "Type", "Range", "Units"].map((h) => (
                        <th
                          key={h}
                          style={{
                            padding: "7px 12px",
                            textAlign: "left",
                            fontSize: 10,
                            fontWeight: 600,
                            color: "var(--ui-dim, #9ca3af)",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(asset.points as Array<{ id: string; label: string; isa_tag?: string; signal_type?: string; range?: string; units?: string }>).map((pt, i) => (
                      <tr
                        key={pt.id}
                        style={{
                          borderBottom: i < asset.points.length - 1 ? "1px solid var(--ui-line, #f3f4f6)" : "none",
                        }}
                      >
                        <td style={{ padding: "7px 12px", fontSize: 11, fontFamily: "ui-monospace, SFMono-Regular, monospace", color: "var(--ui-accent, #3b82f6)", whiteSpace: "nowrap" }}>
                          {pt.isa_tag ?? "—"}
                        </td>
                        <td style={{ padding: "7px 12px", fontSize: 12, color: "var(--ui-ink, #374151)" }}>
                          {pt.label}
                        </td>
                        <td style={{ padding: "7px 12px", fontSize: 11, color: "var(--ui-dim, #6b7280)" }}>
                          {pt.signal_type ?? "—"}
                        </td>
                        <td style={{ padding: "7px 12px", fontSize: 11, color: "var(--ui-dim, #6b7280)" }}>
                          {pt.range ?? "—"}
                        </td>
                        <td style={{ padding: "7px 12px", fontSize: 11, color: "var(--ui-dim, #6b7280)" }}>
                          {pt.units ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activePanel === "b" && (
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <div
              style={{
                flex: "1 1 300px",
                border: "1px solid var(--ui-line, #e5e7eb)",
                borderRadius: 10,
                overflow: "hidden",
                background: "var(--ui-bg, #fff)",
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                  background: "var(--ui-panel, #f9fafb)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--ui-dim, #6b7280)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>Checklists / Tests</span>
                <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>
                  {assetChecklists.length}
                </span>
              </div>
              {assetChecklists.length === 0 ? (
                <div style={{ padding: "24px 16px", textAlign: "center", fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
                  No checklists assigned
                </div>
              ) : (
                <div>
                  {assetChecklists.map((cl, i) => {
                    const statusStyle = CHECKLIST_STATUS_COLOR[cl.status] ?? CHECKLIST_STATUS_COLOR.draft;
                    return (
                      <div
                        key={cl.id}
                        style={{
                          padding: "12px 16px",
                          borderBottom: i < assetChecklists.length - 1 ? "1px solid var(--ui-line, #f3f4f6)" : "none",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          cursor: "pointer",
                        }}
                        onClick={() => router.push("/checklists")}
                      >
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #374151)", marginBottom: 2 }}>
                            {cl.title}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--ui-dim, #9ca3af)" }}>
                            {cl.level} · {cl.steps.length} steps
                          </div>
                        </div>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: 4,
                            fontSize: 11,
                            fontWeight: 600,
                            background: statusStyle.bg,
                            color: statusStyle.color,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {cl.status.replace(/_/g, " ")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              style={{
                flex: "1 1 300px",
                border: "1px solid var(--ui-line, #e5e7eb)",
                borderRadius: 10,
                overflow: "hidden",
                background: "var(--ui-bg, #fff)",
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                  background: "var(--ui-panel, #f9fafb)",
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--ui-dim, #6b7280)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>Deviations</span>
                <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>
                  {assetDeviations.length}
                </span>
              </div>
              {assetDeviations.length === 0 ? (
                <div style={{ padding: "24px 16px", textAlign: "center", fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
                  No deviations on record
                </div>
              ) : (
                <div>
                  {assetDeviations.map((dev, i) => {
                    const statusStyle = DEVIATION_STATUS_COLOR[dev.status] ?? DEVIATION_STATUS_COLOR.proposed;
                    return (
                      <div
                        key={dev.id}
                        style={{
                          padding: "12px 16px",
                          borderBottom: i < assetDeviations.length - 1 ? "1px solid var(--ui-line, #f3f4f6)" : "none",
                          cursor: "pointer",
                        }}
                        onClick={() => router.push(`/deviations/${dev.id}`)}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 4 }}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              color: "var(--ui-accent, #3b82f6)",
                              fontFamily: "ui-monospace, SFMono-Regular, monospace",
                            }}
                          >
                            {dev.tag}
                          </span>
                          <span
                            style={{
                              padding: "2px 8px",
                              borderRadius: 4,
                              fontSize: 11,
                              fontWeight: 600,
                              background: statusStyle.bg,
                              color: statusStyle.color,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {dev.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--ui-ink, #374151)", marginBottom: 2 }}>
                          {dev.title}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--ui-dim, #9ca3af)" }}>
                          {new Date(dev.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          width: 320,
          borderLeft: "1px solid var(--ui-line, #e5e7eb)",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          height: "100%",
        }}
      >
        <AiChatDrawer
          entityScope={{ kind: "asset", id: asset.id, label: asset.tag }}
        />
      </div>
    </div>
  );
}
