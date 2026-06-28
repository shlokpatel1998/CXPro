"use client";

import React from "react";
import { AiChatDrawer } from "@/ai-surface/AiChatDrawer";

const ASSET_HISTORY = [
  {
    id: "h1",
    role: "assistant" as const,
    content: "UPS-01 was last serviced 14 months ago. Battery health is at 94%. No open deviations.",
    timestamp: "10m ago",
  },
  {
    id: "h2",
    role: "user" as const,
    content: "What's the bypass transfer time spec?",
    timestamp: "9m ago",
  },
  {
    id: "h3",
    role: "assistant" as const,
    content: "Per the Eaton 9PX cut sheet (p.6), bypass transfer must complete within 20ms per the CBEMA curve. The last recorded measurement was 18ms — within spec.",
    timestamp: "9m ago",
  },
];

export default function AiChatDrawerPreviewPage() {
  return (
    <div
      style={{
        padding: 40,
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        color: "var(--ui-ink, #111)",
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>AiChatDrawer Preview</h1>
      <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)", marginBottom: 32 }}>
        Tabbed drawer: AI Chat (default) / Activity / Comments. Entity-scoped context prop.
      </p>

      <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
            Asset-scoped (UPS-01) with chat history
          </h2>
          <div
            style={{
              width: 320,
              height: 480,
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <AiChatDrawer
              entityScope={{ kind: "asset", id: "asset-ups-01", label: "UPS-01" }}
              chatHistory={ASSET_HISTORY}
            />
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
            Checklist-scoped (no prior history)
          </h2>
          <div
            style={{
              width: 320,
              height: 480,
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <AiChatDrawer
              entityScope={{ kind: "checklist", id: "cl-ups-01-l2", label: "UPS-01 L2 PFC" }}
            />
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
            No entity scope (project-level)
          </h2>
          <div
            style={{
              width: 320,
              height: 480,
              border: "1px solid var(--ui-border, #e5e7eb)",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <AiChatDrawer />
          </div>
        </div>
      </div>
    </div>
  );
}
