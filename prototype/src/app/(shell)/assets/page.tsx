"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import assetsData from "@/fixtures/data/assets.json";
import spacesData from "@/fixtures/data/spaces.json";
import systemsData from "@/fixtures/data/systems.json";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const spaceMap = Object.fromEntries(spacesData.map((s) => [s.id, s.name]));
const systemMap = Object.fromEntries(systemsData.map((s) => [s.id, s.name]));

const ALL_ASSET_TYPES = Array.from(new Set(assetsData.map((a) => a.asset_type))).sort();
const ALL_SPACE_IDS = Array.from(
  new Set(assetsData.map((a) => a.parent_space_id).filter(Boolean))
) as string[];
const ALL_SYSTEM_IDS = Array.from(
  new Set(assetsData.flatMap((a) => (a.system_ids as string[])))
);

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

export default function AssetsPage() {
  const router = useRouter();

  const [filterSpace, setFilterSpace] = useState<string>("");
  const [filterSystem, setFilterSystem] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("");
  const [hoverRow, setHoverRow] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return assetsData.filter((a) => {
      if (filterSpace && a.parent_space_id !== filterSpace) return false;
      if (filterSystem && !(a.system_ids as string[]).includes(filterSystem)) return false;
      if (filterType && a.asset_type !== filterType) return false;
      return true;
    });
  }, [filterSpace, filterSystem, filterType]);

  return (
    <div style={{ padding: 32, fontFamily: FONT, maxWidth: 1100 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--ui-ink, #111)", marginBottom: 4 }}>
          Asset Registry
        </h1>
        <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)" }}>
          {assetsData.length} assets · Alpha DC — 5MW Colo
        </p>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          marginBottom: 20,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: "var(--ui-dim, #6b7280)" }}>
            Space
          </label>
          <select
            value={filterSpace}
            onChange={(e) => setFilterSpace(e.target.value)}
            style={{
              fontSize: 12,
              padding: "5px 10px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 6,
              background: "var(--ui-bg, #fff)",
              color: "var(--ui-ink, #374151)",
              fontFamily: FONT,
              cursor: "pointer",
            }}
          >
            <option value="">All spaces</option>
            {ALL_SPACE_IDS.map((id) => (
              <option key={id} value={id}>
                {spaceMap[id] ?? id}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: "var(--ui-dim, #6b7280)" }}>
            System
          </label>
          <select
            value={filterSystem}
            onChange={(e) => setFilterSystem(e.target.value)}
            style={{
              fontSize: 12,
              padding: "5px 10px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 6,
              background: "var(--ui-bg, #fff)",
              color: "var(--ui-ink, #374151)",
              fontFamily: FONT,
              cursor: "pointer",
            }}
          >
            <option value="">All systems</option>
            {ALL_SYSTEM_IDS.map((id) => (
              <option key={id} value={id}>
                {systemMap[id] ?? id}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 500, color: "var(--ui-dim, #6b7280)" }}>
            Asset Type
          </label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              fontSize: 12,
              padding: "5px 10px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 6,
              background: "var(--ui-bg, #fff)",
              color: "var(--ui-ink, #374151)",
              fontFamily: FONT,
              cursor: "pointer",
            }}
          >
            <option value="">All types</option>
            {ALL_ASSET_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {(filterSpace || filterSystem || filterType) && (
          <button
            onClick={() => { setFilterSpace(""); setFilterSystem(""); setFilterType(""); }}
            style={{
              fontSize: 12,
              padding: "5px 12px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 6,
              background: "none",
              color: "var(--ui-dim, #6b7280)",
              cursor: "pointer",
              fontFamily: FONT,
            }}
          >
            Clear filters
          </button>
        )}

        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
          {filtered.length} of {assetsData.length} assets
        </span>
      </div>

      <div
        style={{
          border: "1px solid var(--ui-line, #e5e7eb)",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--ui-panel, #f9fafb)" }}>
              {["Tag", "Asset Type", "System(s)", "Space", "State"].map((col) => (
                <th
                  key={col}
                  style={{
                    padding: "10px 16px",
                    textAlign: "left",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "var(--ui-dim, #9ca3af)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    padding: "32px 16px",
                    textAlign: "center",
                    fontSize: 13,
                    color: "var(--ui-dim, #9ca3af)",
                  }}
                >
                  No assets match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((asset, i) => {
                const lifecycleStyle = LIFECYCLE_COLOR[asset.lifecycle_state] ?? LIFECYCLE_COLOR.pre_install;
                const lifecycleLabel = LIFECYCLE_LABEL[asset.lifecycle_state] ?? asset.lifecycle_state;
                const systemNames = (asset.system_ids as string[]).map((sid) => systemMap[sid] ?? sid);
                const spaceName = asset.parent_space_id ? (spaceMap[asset.parent_space_id] ?? asset.parent_space_id) : "—";

                return (
                  <tr
                    key={asset.id}
                    onClick={() => router.push(`/assets/${asset.tag}`)}
                    style={{
                      borderBottom: i < filtered.length - 1 ? "1px solid var(--ui-line, #e5e7eb)" : "none",
                      cursor: "pointer",
                      background: hoverRow === asset.id ? "var(--ui-panel, #f9fafb)" : "transparent",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={() => setHoverRow(asset.id)}
                    onMouseLeave={() => setHoverRow(null)}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--ui-accent, #3b82f6)",
                          fontFamily: "ui-monospace, SFMono-Regular, monospace",
                        }}
                      >
                        {asset.tag}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--ui-ink, #374151)" }}>
                      {asset.asset_type}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {systemNames.length === 0 ? (
                          <span style={{ fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>—</span>
                        ) : (
                          systemNames.map((name, si) => (
                            <span
                              key={si}
                              style={{
                                display: "inline-block",
                                padding: "2px 7px",
                                borderRadius: 4,
                                fontSize: 11,
                                fontWeight: 500,
                                background: "var(--ui-panel, #f3f4f6)",
                                color: "var(--ui-dim, #374151)",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {name}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 12,
                        color: "var(--ui-dim, #6b7280)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {spaceName}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          background: lifecycleStyle.bg,
                          color: lifecycleStyle.color,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {lifecycleLabel}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
