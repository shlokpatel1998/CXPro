"use client";

import React from "react";

export type ConfidenceLevel = "high" | "medium" | "low";

export interface ConfidenceChipProps {
  level: ConfidenceLevel;
}

const CONFIG: Record<ConfidenceLevel, { label: string; bg: string; color: string; dot: string }> = {
  high: {
    label: "High confidence",
    bg: "rgba(34,197,94,0.12)",
    color: "#16a34a",
    dot: "#16a34a",
  },
  medium: {
    label: "Medium confidence",
    bg: "rgba(234,179,8,0.12)",
    color: "#a16207",
    dot: "#ca8a04",
  },
  low: {
    label: "Low confidence",
    bg: "rgba(239,68,68,0.12)",
    color: "#dc2626",
    dot: "#dc2626",
  },
};

export function ConfidenceChip({ level }: ConfidenceChipProps) {
  const cfg = CONFIG[level];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "2px 8px",
        borderRadius: 999,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 12,
        fontWeight: 600,
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: cfg.dot,
          flexShrink: 0,
        }}
      />
      {cfg.label}
    </span>
  );
}
