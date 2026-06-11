"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useDemoState } from "@/demo-state/DemoContext";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const DISCIPLINE_HEALTH = [
  { discipline: "Critical Power", complete: 92, total: 100, color: "#10b981" },
  { discipline: "Cooling", complete: 78, total: 100, color: "#3b82f6" },
  { discipline: "Fire Suppression", complete: 65, total: 100, color: "#f59e0b" },
  { discipline: "DCIM / BMS", complete: 55, total: 100, color: "#8b5cf6" },
  { discipline: "Structural / Architectural", complete: 100, total: 100, color: "#10b981" },
];

const COMPLIANCE_ITEMS = [
  { label: "L2 PFCs Accepted", value: "12 / 12", status: "ok" },
  { label: "Open Deviations", value: "1", status: "warn" },
  { label: "Unresolved RFIs", value: "1", status: "warn" },
  { label: "Overdue Witness Tests", value: "0", status: "ok" },
];

const AI_BRIEF = `**Daily AI Program Brief — Alpha DC 5MW Colo**

All 12 L2 Pre-Functional Checklists are now active. Critical Power discipline is 92% complete — UPS-01 through UPS-04 and ATS units are commissioned and witnessed. One open deviation (DEV-001) on UPS-01 bypass module is awaiting vendor engineering response via RFI-001.

Cooling is 78% complete; CRAH units commissioned, chillers in progress. Field Tech Rosa Nguyen is on site today for CT-1 and CT-2 walk-down.

**Recommended action:** Review DEV-001 blocker and confirm RFI-001 has been sent to Eaton before today's OAC meeting.`;

function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: "var(--ui-bg, #fff)",
        border: "1px solid var(--ui-line, #e5e7eb)",
        borderRadius: 10,
        padding: 20,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: "var(--ui-dim, #6b7280)",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 14,
        fontFamily: FONT,
      }}
    >
      {children}
    </div>
  );
}

function DisciplineHealthPanel() {
  return (
    <Card>
      <SectionTitle>Project Health — % Complete by Discipline</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {DISCIPLINE_HEALTH.map((d) => {
          const pct = Math.round((d.complete / d.total) * 100);
          return (
            <div key={d.discipline}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 4,
                  fontFamily: FONT,
                  fontSize: 13,
                  color: "var(--ui-ink, #111)",
                }}
              >
                <span>{d.discipline}</span>
                <span style={{ fontWeight: 600, color: d.color }}>{pct}%</span>
              </div>
              <div
                style={{
                  height: 6,
                  background: "var(--ui-panel, #f3f4f6)",
                  borderRadius: 3,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: d.color,
                    borderRadius: 3,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function CompliancePanel() {
  return (
    <Card>
      <SectionTitle>Compliance Posture</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {COMPLIANCE_ITEMS.map((item) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: FONT,
              fontSize: 13,
            }}
          >
            <span style={{ color: "var(--ui-dim, #6b7280)" }}>{item.label}</span>
            <span
              style={{
                fontWeight: 600,
                color:
                  item.status === "ok"
                    ? "#10b981"
                    : item.status === "warn"
                    ? "#f59e0b"
                    : "#ef4444",
                background:
                  item.status === "ok"
                    ? "rgba(16,185,129,0.08)"
                    : item.status === "warn"
                    ? "rgba(245,158,11,0.08)"
                    : "rgba(239,68,68,0.08)",
                padding: "2px 10px",
                borderRadius: 12,
                fontSize: 13,
              }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function HandoverPreviewWidget() {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);

  return (
    <Card
      style={{
        borderLeft: "3px solid var(--ui-accent, #3b82f6)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <SectionTitle>Handover Preview — System 1: Critical Power Chain</SectionTitle>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div style={{ position: "relative", width: 72, height: 72, flexShrink: 0 }}>
          <svg width="72" height="72" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="30" fill="none" stroke="var(--ui-panel, #f3f4f6)" strokeWidth="8" />
            <circle
              cx="36"
              cy="36"
              r="30"
              fill="none"
              stroke="var(--ui-accent, #3b82f6)"
              strokeWidth="8"
              strokeDasharray={`${2 * Math.PI * 30 * 0.87} ${2 * Math.PI * 30 * 0.13}`}
              strokeDashoffset={2 * Math.PI * 30 * 0.25}
              strokeLinecap="round"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT,
              fontSize: 15,
              fontWeight: 700,
              color: "var(--ui-accent, #3b82f6)",
            }}
          >
            87%
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 20,
              fontWeight: 700,
              color: "var(--ui-ink, #111)",
              lineHeight: 1.2,
            }}
          >
            87% ready for handover
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 13,
              color: "var(--ui-dim, #6b7280)",
              marginTop: 4,
            }}
          >
            1 blocker preventing Substantial Completion sign-off
          </div>
        </div>
      </div>

      <div
        style={{
          background: hovered ? "rgba(239,68,68,0.10)" : "rgba(239,68,68,0.06)",
          border: "1px solid rgba(239,68,68,0.2)",
          borderRadius: 8,
          padding: "12px 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          cursor: "pointer",
          transition: "background 0.15s",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => router.push("/deviations/dev-ups01-bypass-001")}
        title="Navigate to DEV-001 deviation detail"
      >
        <span style={{ fontSize: 16, color: "#ef4444" }}>⚠</span>
        <div style={{ flex: 1, fontFamily: FONT }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#ef4444" }}>
            DEV-001 · UPS-01 bypass transfer time exceeds 4ms specification
          </div>
          <div style={{ fontSize: 11, color: "var(--ui-dim, #6b7280)", marginTop: 2 }}>
            Proposed deviation — awaiting RFI-001 engineering response · Click to review
          </div>
        </div>
        <span style={{ fontSize: 14, color: "var(--ui-dim, #9ca3af)" }}>→</span>
      </div>
    </Card>
  );
}

function AiProgramBriefWidget() {
  const lines = AI_BRIEF.split("\n\n");

  return (
    <Card style={{ borderLeft: "3px solid #8b5cf6" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 14,
        }}
      >
        <span style={{ fontSize: 14, color: "#8b5cf6" }}>⚡</span>
        <SectionTitle>AI Program Brief</SectionTitle>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {lines.map((line, i) => {
          const isHeading = line.startsWith("**") && line.endsWith("**");
          if (isHeading) {
            const text = line.replace(/\*\*/g, "");
            return (
              <div
                key={i}
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#8b5cf6",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                {text}
              </div>
            );
          }
          const parts = line.split(/\*\*(.*?)\*\*/g);
          return (
            <p
              key={i}
              style={{
                fontFamily: FONT,
                fontSize: 13,
                color: "var(--ui-ink, #374151)",
                lineHeight: 1.55,
                margin: 0,
              }}
            >
              {parts.map((part, j) =>
                j % 2 === 1 ? (
                  <strong key={j} style={{ fontWeight: 600, color: "var(--ui-ink, #111)" }}>
                    {part}
                  </strong>
                ) : (
                  part
                )
              )}
            </p>
          );
        })}
      </div>
    </Card>
  );
}

function OcaDashboard() {
  return (
    <div style={{ padding: 28, maxWidth: 900, display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1
          style={{
            fontFamily: FONT,
            fontSize: 22,
            fontWeight: 700,
            color: "var(--ui-ink, #111)",
            margin: 0,
            marginBottom: 4,
          }}
        >
          OCA Dashboard
        </h1>
        <div
          style={{
            fontFamily: FONT,
            fontSize: 13,
            color: "var(--ui-dim, #6b7280)",
          }}
        >
          Alpha DC — 5MW Colo · Substantial Completion: 2026-09-30
        </div>
      </div>

      <HandoverPreviewWidget />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <DisciplineHealthPanel />
        <CompliancePanel />
      </div>

      <AiProgramBriefWidget />
    </div>
  );
}

export default function DashboardPage() {
  const { state } = useDemoState();
  const persona = state.persona;

  if (persona === "oca") {
    return <OcaDashboard />;
  }

  return (
    <div style={{ padding: 32 }}>
      <h1
        style={{
          fontFamily: FONT,
          fontSize: 24,
          fontWeight: 700,
          color: "var(--ui-ink, #111)",
          marginBottom: 8,
        }}
      >
        Dashboard
      </h1>
      <p style={{ fontFamily: FONT, fontSize: 14, color: "var(--ui-dim, #6b7280)" }}>
        Switch to OCA persona to see the OCA dashboard. CM, Cx Engineer, and Field Tech variants
        are coming in US-019, US-020, and US-021.
      </p>
    </div>
  );
}
