"use client";

import React, { useState } from "react";
import type { Citation } from "@/fixtures/schema/checklist";

export interface AiProposedActionButtonProps {
  label: string;
  citations: Citation[];
  onConfirm?: () => void;
}

export function AiProposedActionButton({ label, citations, onConfirm }: AiProposedActionButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (citations.length === 0) return null;

  if (confirming) {
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 14px",
          borderRadius: 8,
          background: "rgba(99,102,241,0.08)",
          border: "1px solid rgba(99,102,241,0.35)",
          fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <span style={{ fontSize: 13, color: "#4338ca", fontWeight: 500 }}>
          Confirm: {label}?
        </span>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            onConfirm?.();
          }}
          style={{
            padding: "3px 10px",
            borderRadius: 6,
            background: "#4f46e5",
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Yes, proceed
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          style={{
            padding: "3px 10px",
            borderRadius: 6,
            background: "none",
            color: "#6b7280",
            fontSize: 12,
            fontWeight: 500,
            border: "1px solid #d1d5db",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "7px 14px",
        borderRadius: 8,
        background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
        color: "#fff",
        fontSize: 13,
        fontWeight: 600,
        border: "none",
        cursor: "pointer",
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        boxShadow: "0 1px 4px rgba(79,70,229,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: 15 }}>⚡</span>
      <span style={{ fontSize: 10, fontWeight: 500, opacity: 0.85, letterSpacing: "0.05em" }}>AI proposed</span>
      <span>{label}</span>
    </button>
  );
}
