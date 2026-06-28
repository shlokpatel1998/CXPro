"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useDemoState } from "@/demo-state/DemoContext";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const TODAY = new Date("2026-06-11");

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function fmtMd(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

const GANTT_TASKS = [
  { id: "g1", label: "Critical Power — UPS-04 SAT", start: 0, end: 2, color: "#10b981", discipline: "Power" },
  { id: "g2", label: "Cooling — CT-2 Pump Test", start: 1, end: 4, color: "#3b82f6", discipline: "Cooling" },
  { id: "g3", label: "Fire Suppression — FM200-1 Pressure Test", start: 3, end: 6, color: "#f59e0b", discipline: "Fire" },
  { id: "g4", label: "CRAH-03 / CRAH-04 L2 PFC", start: 5, end: 9, color: "#3b82f6", discipline: "Cooling" },
  { id: "g5", label: "DCIM/BMS — NSW-CORE-1 Integration", start: 7, end: 12, color: "#8b5cf6", discipline: "DCIM" },
  { id: "g6", label: "OAC Witness — Critical Power Chain", start: 10, end: 11, color: "#ef4444", discipline: "Witness" },
  { id: "g7", label: "ATS-1 / ATS-2 Retesting (post DEV-001)", start: 11, end: 14, color: "#ef4444", discipline: "Power" },
  { id: "g8", label: "CHILLER-1 / CHILLER-2 L2 PFC", start: 13, end: 17, color: "#3b82f6", discipline: "Cooling" },
  { id: "g9", label: "Structural / Architectural Sign-off", start: 16, end: 17, color: "#6b7280", discipline: "Structural" },
  { id: "g10", label: "Punch-list Walk", start: 18, end: 20, color: "#f59e0b", discipline: "General" },
];

const CREW_DAYS = 21;
const CREW_MEMBERS = [
  { name: "Rosa N.", role: "Field Tech" },
  { name: "Derek T.", role: "Cx Eng" },
  { name: "James K.", role: "Field Tech" },
  { name: "Maria L.", role: "Field Tech" },
  { name: "Sam P.", role: "Cx Eng" },
];

const CREW_UTILIZATION: Record<string, number[]> = {
  "Rosa N.":  [1,1,1,1,0,1,1,1,0,0,1,1,1,1,0,1,1,1,0,0,1],
  "Derek T.": [1,1,0,1,1,1,1,0,0,1,1,1,0,1,1,1,1,0,1,1,0],
  "James K.": [0,1,1,1,1,0,0,1,1,1,0,0,1,1,1,0,1,1,1,1,0],
  "Maria L.": [1,0,1,1,0,1,1,1,1,0,1,0,1,1,0,1,1,1,1,0,1],
  "Sam P.":   [0,0,1,0,1,1,1,1,0,1,1,1,1,0,1,1,0,1,1,1,1],
};

const CRITICAL_PATH_RISKS = [
  {
    id: "r1",
    task: "ATS Retesting (post DEV-001)",
    risk: "Vendor RFI-001 response delayed → pushes ATS retest by 3 days",
    impact: "high" as const,
    mitigant: "Escalate to Eaton PM today; parallel-path manual witness",
  },
  {
    id: "r2",
    task: "CT-2 Pump Test",
    risk: "Condenser water flow below spec at 82% — may require additional balance",
    impact: "medium" as const,
    mitigant: "Balancing contractor on-site Wed; buffer in schedule",
  },
  {
    id: "r3",
    task: "OAC Witness — Critical Power Chain",
    risk: "Owner rep availability not confirmed for 6/21",
    impact: "medium" as const,
    mitigant: "Send calendar hold today; alternate date 6/23",
  },
  {
    id: "r4",
    task: "FM200-1 Pressure Test",
    risk: "AHJ inspection scheduled but permit not yet confirmed",
    impact: "low" as const,
    mitigant: "Permit application submitted; track daily",
  },
];

const OPEN_RFIS = [
  {
    id: "RFI-001",
    subject: "UPS-01 bypass transfer time exceeds 4ms spec — Eaton clarification",
    status: "pending_vendor" as const,
    age: 4,
    linkedDev: "dev-ups01-bypass-001",
  },
  {
    id: "RFI-002",
    subject: "CT-2 condenser water flow balance tolerance — Trane acceptance criteria",
    status: "pending_vendor" as const,
    age: 2,
    linkedDev: null,
  },
  {
    id: "RFI-003",
    subject: "SWGR-2A BKR-2A-01 trip curve setting confirmation",
    status: "answered" as const,
    age: 7,
    linkedDev: null,
  },
];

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

function GanttChart() {
  const totalDays = CREW_DAYS;
  const colWidth = 28;

  return (
    <Card>
      <SectionTitle>3-Week Look-Ahead</SectionTitle>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: totalDays * colWidth + 160 }}>
          <div style={{ display: "flex", marginBottom: 4, marginLeft: 160 }}>
            {Array.from({ length: totalDays }).map((_, i) => {
              const d = addDays(TODAY, i);
              const isToday = i === 0;
              return (
                <div
                  key={i}
                  style={{
                    width: colWidth,
                    flexShrink: 0,
                    textAlign: "center",
                    fontFamily: FONT,
                    fontSize: 10,
                    color: isToday ? "var(--ui-accent, #3b82f6)" : "var(--ui-dim, #9ca3af)",
                    fontWeight: isToday ? 700 : 400,
                    borderLeft: isToday ? "2px solid var(--ui-accent, #3b82f6)" : undefined,
                  }}
                >
                  {fmtMd(d)}
                </div>
              );
            })}
          </div>

          {GANTT_TASKS.map((task) => (
            <div
              key={task.id}
              style={{ display: "flex", alignItems: "center", marginBottom: 5 }}
            >
              <div
                style={{
                  width: 160,
                  flexShrink: 0,
                  fontFamily: FONT,
                  fontSize: 11,
                  color: "var(--ui-ink, #374151)",
                  paddingRight: 8,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={task.label}
              >
                {task.label}
              </div>
              <div style={{ position: "relative", flex: 1, height: 20 }}>
                <div
                  style={{
                    position: "absolute",
                    left: task.start * colWidth,
                    width: (task.end - task.start) * colWidth,
                    height: 16,
                    top: 2,
                    background: task.color,
                    borderRadius: 4,
                    opacity: 0.85,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function CrewHeatmap() {
  const totalDays = CREW_DAYS;
  const colWidth = 28;

  return (
    <Card>
      <SectionTitle>Crew Utilization Heatmap</SectionTitle>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: totalDays * colWidth + 100 }}>
          <div style={{ display: "flex", marginBottom: 4, marginLeft: 100 }}>
            {Array.from({ length: totalDays }).map((_, i) => {
              const d = addDays(TODAY, i);
              return (
                <div
                  key={i}
                  style={{
                    width: colWidth,
                    flexShrink: 0,
                    textAlign: "center",
                    fontFamily: FONT,
                    fontSize: 10,
                    color: "var(--ui-dim, #9ca3af)",
                  }}
                >
                  {fmtMd(d)}
                </div>
              );
            })}
          </div>

          {CREW_MEMBERS.map((member) => {
            const util = CREW_UTILIZATION[member.name];
            return (
              <div
                key={member.name}
                style={{ display: "flex", alignItems: "center", marginBottom: 4 }}
              >
                <div
                  style={{
                    width: 100,
                    flexShrink: 0,
                    fontFamily: FONT,
                    fontSize: 11,
                    color: "var(--ui-ink, #374151)",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{member.name}</span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--ui-dim, #9ca3af)",
                      marginLeft: 4,
                    }}
                  >
                    {member.role}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 2 }}>
                  {util.map((v, i) => (
                    <div
                      key={i}
                      title={`${fmtMd(addDays(TODAY, i))}: ${v ? "Assigned" : "Free"}`}
                      style={{
                        width: colWidth - 4,
                        height: 20,
                        borderRadius: 3,
                        background: v
                          ? "var(--ui-accent, #3b82f6)"
                          : "var(--ui-panel, #f3f4f6)",
                        opacity: v ? 0.8 : 1,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 10,
              fontFamily: FONT,
              fontSize: 11,
              color: "var(--ui-dim, #6b7280)",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: "var(--ui-accent, #3b82f6)",
                  opacity: 0.8,
                }}
              />
              Assigned
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: "var(--ui-panel, #f3f4f6)",
                }}
              />
              Free
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function CriticalPathRiskPanel() {
  const impactColor = { high: "#ef4444", medium: "#f59e0b", low: "#10b981" };
  const impactBg = {
    high: "rgba(239,68,68,0.08)",
    medium: "rgba(245,158,11,0.08)",
    low: "rgba(16,185,129,0.08)",
  };

  return (
    <Card>
      <SectionTitle>Critical-Path Risk</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {CRITICAL_PATH_RISKS.map((r) => (
          <div
            key={r.id}
            style={{
              borderLeft: `3px solid ${impactColor[r.impact]}`,
              paddingLeft: 12,
              background: impactBg[r.impact],
              borderRadius: "0 6px 6px 0",
              padding: "10px 12px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  fontWeight: 700,
                  color: impactColor[r.impact],
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                {r.impact}
              </span>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--ui-ink, #111)",
                }}
              >
                {r.task}
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 12,
                color: "var(--ui-ink, #374151)",
                marginBottom: 4,
              }}
            >
              {r.risk}
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 11,
                color: "var(--ui-dim, #6b7280)",
              }}
            >
              Mitigant: {r.mitigant}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function OpenRfiPanel() {
  const router = useRouter();
  const openCount = OPEN_RFIS.filter((r) => r.status !== "answered").length;

  const statusColor = { pending_vendor: "#f59e0b", answered: "#10b981" };
  const statusLabel = { pending_vendor: "Pending Vendor", answered: "Answered" };

  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <SectionTitle>Open RFIs</SectionTitle>
        <span
          style={{
            fontFamily: FONT,
            fontSize: 20,
            fontWeight: 700,
            color: openCount > 0 ? "#f59e0b" : "#10b981",
          }}
        >
          {openCount}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {OPEN_RFIS.map((rfi) => (
          <div
            key={rfi.id}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              borderBottom: "1px solid var(--ui-line, #e5e7eb)",
              paddingBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--ui-ink, #111)",
                }}
              >
                {rfi.id}
              </span>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 11,
                  fontWeight: 600,
                  color: statusColor[rfi.status],
                  background:
                    rfi.status === "pending_vendor"
                      ? "rgba(245,158,11,0.08)"
                      : "rgba(16,185,129,0.08)",
                  padding: "1px 8px",
                  borderRadius: 10,
                }}
              >
                {statusLabel[rfi.status]}
              </span>
              <span
                style={{
                  fontFamily: FONT,
                  fontSize: 11,
                  color: "var(--ui-dim, #9ca3af)",
                  marginLeft: "auto",
                }}
              >
                {rfi.age}d ago
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 12,
                color: "var(--ui-ink, #374151)",
                lineHeight: 1.4,
              }}
            >
              {rfi.subject}
            </div>
            {rfi.linkedDev && (
              <button
                onClick={() => router.push(`/deviations/${rfi.linkedDev}`)}
                style={{
                  fontFamily: FONT,
                  fontSize: 11,
                  color: "var(--ui-accent, #3b82f6)",
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                → View linked deviation {rfi.linkedDev}
              </button>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

const CX_KANBAN = {
  in_progress: [
    { id: "cl-ups-01-l2", title: "UPS-01 Pre-Functional Checklist", asset: "UPS-01", discipline: "Power", assignee: "Derek T." },
    { id: "cl-crah-01-l2", title: "CRAH-01 Pre-Functional Checklist", asset: "CRAH-01", discipline: "Cooling", assignee: "Derek T." },
    { id: "cl-chwp-1-l2", title: "CHWP-1 Pre-Functional Checklist", asset: "CHWP-1", discipline: "Cooling", assignee: "Sam P." },
  ],
  awaiting_witness: [
    { id: "cl-ups-02-l2", title: "UPS-02 Pre-Functional Checklist", asset: "UPS-02", discipline: "Power", assignee: "Derek T." },
    { id: "cl-gen-1-l2", title: "GEN-1 Pre-Functional Checklist", asset: "GEN-1", discipline: "Power", assignee: "Sam P." },
  ],
  failed: [
    { id: "cl-ups-01-l2-failed", title: "UPS-01 PFC — Step 4 (bypass transfer)", asset: "UPS-01", discipline: "Power", assignee: "Derek T.", failNote: "7.2ms > 4ms spec" },
  ],
  complete_this_week: [
    { id: "cl-ats-1-l2", title: "ATS-1 Pre-Functional Checklist", asset: "ATS-1", discipline: "Power", assignee: "Derek T." },
    { id: "cl-ats-2-l2", title: "ATS-2 Pre-Functional Checklist", asset: "ATS-2", discipline: "Power", assignee: "Sam P." },
    { id: "cl-crah-02-l2", title: "CRAH-02 Pre-Functional Checklist", asset: "CRAH-02", discipline: "Cooling", assignee: "Rosa N." },
  ],
};

const CX_AGED_DEVIATIONS = [
  {
    id: "dev-ups01-bypass-001",
    tag: "DEV-001",
    title: "UPS-01 bypass transfer time exceeds 4ms specification",
    asset: "UPS-01",
    ageDays: 1,
    status: "proposed",
    discipline: "Power",
  },
  {
    id: "dev-crah01-airflow-002",
    tag: "DEV-002",
    title: "CRAH-01 airflow 12% below minimum specification",
    asset: "CRAH-01",
    ageDays: 20,
    status: "accepted_as_built",
    discipline: "Cooling",
  },
];

const CX_TODAY_ASSIGNMENTS = [
  { id: "a1", checklist: "cl-ups-04-l2", title: "UPS-04 Pre-Functional Checklist", asset: "UPS-04", discipline: "Power", status: "pending" as "pending" | "pass" | "fail" },
  { id: "a2", checklist: "cl-ct-1-l2", title: "CT-1 Pre-Functional Checklist", asset: "CT-1", discipline: "Cooling", status: "pending" as "pending" | "pass" | "fail" },
  { id: "a3", checklist: "cl-fm200-1-l2", title: "FM200-1 Pre-Functional Checklist", asset: "FM200-1", discipline: "Fire", status: "pending" as "pending" | "pass" | "fail" },
];

const DISCIPLINE_COLOR_MAP: Record<string, string> = {
  Power: "#10b981",
  Cooling: "#3b82f6",
  Fire: "#f59e0b",
  DCIM: "#8b5cf6",
  Structural: "#6b7280",
};

function KanbanColumn({
  title,
  cards,
  accentColor,
  failColumn,
}: {
  title: string;
  cards: { id: string; title: string; asset: string; discipline: string; assignee?: string; failNote?: string }[];
  accentColor: string;
  failColumn?: boolean;
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 4,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: accentColor,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: FONT,
            fontSize: 11,
            fontWeight: 700,
            color: "var(--ui-dim, #6b7280)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontFamily: FONT,
            fontSize: 11,
            fontWeight: 600,
            color: accentColor,
            background: `${accentColor}18`,
            borderRadius: 8,
            padding: "1px 6px",
            marginLeft: "auto",
          }}
        >
          {cards.length}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {cards.map((card) => {
          const disciplineColor = DISCIPLINE_COLOR_MAP[card.discipline] ?? "#6b7280";
          return (
            <div
              key={card.id}
              style={{
                background: "var(--ui-bg, #fff)",
                border: failColumn ? "1px solid rgba(239,68,68,0.25)" : "1px solid var(--ui-line, #e5e7eb)",
                borderLeft: `3px solid ${failColumn ? "#ef4444" : disciplineColor}`,
                borderRadius: 7,
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--ui-ink, #111)",
                  marginBottom: 4,
                  lineHeight: 1.35,
                }}
              >
                {card.title}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 10,
                    fontWeight: 600,
                    color: disciplineColor,
                    background: `${disciplineColor}15`,
                    borderRadius: 6,
                    padding: "1px 6px",
                  }}
                >
                  {card.asset}
                </span>
                {card.assignee && (
                  <span
                    style={{
                      fontFamily: FONT,
                      fontSize: 10,
                      color: "var(--ui-dim, #9ca3af)",
                    }}
                  >
                    {card.assignee}
                  </span>
                )}
              </div>
              {card.failNote && (
                <div
                  style={{
                    fontFamily: FONT,
                    fontSize: 11,
                    color: "#ef4444",
                    marginTop: 4,
                  }}
                >
                  ⚠ {card.failNote}
                </div>
              )}
            </div>
          );
        })}
        {cards.length === 0 && (
          <div
            style={{
              fontFamily: FONT,
              fontSize: 12,
              color: "var(--ui-dim, #9ca3af)",
              textAlign: "center",
              padding: "12px 0",
            }}
          >
            None
          </div>
        )}
      </div>
    </div>
  );
}

function CxKanbanPanel() {
  return (
    <Card>
      <SectionTitle>Active Tests — Kanban</SectionTitle>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <KanbanColumn title="In Progress" cards={CX_KANBAN.in_progress} accentColor="#3b82f6" />
        <KanbanColumn title="Awaiting Witness" cards={CX_KANBAN.awaiting_witness} accentColor="#f59e0b" />
        <KanbanColumn title="Failed" cards={CX_KANBAN.failed} accentColor="#ef4444" failColumn />
        <KanbanColumn title="Complete This Week" cards={CX_KANBAN.complete_this_week} accentColor="#10b981" />
      </div>
    </Card>
  );
}

function AgedDeviationsPanel() {
  const router = useRouter();
  const sorted = [...CX_AGED_DEVIATIONS].sort((a, b) => b.ageDays - a.ageDays);
  const statusColor: Record<string, string> = {
    proposed: "#f59e0b",
    accepted_as_built: "#10b981",
    rejected: "#ef4444",
  };
  const statusLabel: Record<string, string> = {
    proposed: "Proposed",
    accepted_as_built: "Accepted As-Built",
    rejected: "Rejected",
  };

  return (
    <Card>
      <SectionTitle>Aged Deviations I Own</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.map((dev) => (
          <div
            key={dev.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderBottom: "1px solid var(--ui-line, #e5e7eb)",
              paddingBottom: 10,
              cursor: "pointer",
            }}
            onClick={() => router.push(`/deviations/${dev.id}`)}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--ui-ink, #111)",
                  marginBottom: 3,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {dev.tag} · {dev.title}
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 10,
                    fontWeight: 600,
                    color: statusColor[dev.status] ?? "#6b7280",
                    background: `${statusColor[dev.status] ?? "#6b7280"}15`,
                    borderRadius: 6,
                    padding: "1px 6px",
                  }}
                >
                  {statusLabel[dev.status] ?? dev.status}
                </span>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 10,
                    color: "var(--ui-dim, #9ca3af)",
                  }}
                >
                  {dev.asset}
                </span>
              </div>
            </div>
            <div
              style={{
                fontFamily: FONT,
                fontSize: 12,
                fontWeight: 700,
                color: dev.ageDays > 7 ? "#ef4444" : dev.ageDays > 3 ? "#f59e0b" : "#10b981",
                flexShrink: 0,
                minWidth: 48,
                textAlign: "right",
              }}
            >
              {dev.ageDays}d
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TodayAssignmentsPanel() {
  const [statuses, setStatuses] = useState<Record<string, "pending" | "pass" | "fail">>(() =>
    Object.fromEntries(CX_TODAY_ASSIGNMENTS.map((a) => [a.id, a.status]))
  );

  return (
    <Card>
      <SectionTitle>Today&apos;s Assignments</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {CX_TODAY_ASSIGNMENTS.map((assignment) => {
          const s = statuses[assignment.id];
          const disciplineColor = DISCIPLINE_COLOR_MAP[assignment.discipline] ?? "#6b7280";
          return (
            <div
              key={assignment.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                paddingBottom: 10,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: FONT,
                    fontSize: 12,
                    fontWeight: 600,
                    color: s === "pass" ? "#10b981" : s === "fail" ? "#ef4444" : "var(--ui-ink, #111)",
                    marginBottom: 3,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    textDecoration: s === "pass" ? "line-through" : "none",
                  }}
                >
                  {assignment.title}
                </div>
                <span
                  style={{
                    fontFamily: FONT,
                    fontSize: 10,
                    fontWeight: 600,
                    color: disciplineColor,
                    background: `${disciplineColor}15`,
                    borderRadius: 6,
                    padding: "1px 6px",
                  }}
                >
                  {assignment.asset}
                </span>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button
                  onClick={() => setStatuses((prev) => ({ ...prev, [assignment.id]: s === "pass" ? "pending" : "pass" }))}
                  style={{
                    fontFamily: FONT,
                    fontSize: 11,
                    fontWeight: 600,
                    color: s === "pass" ? "#fff" : "#10b981",
                    background: s === "pass" ? "#10b981" : "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.3)",
                    borderRadius: 6,
                    padding: "4px 10px",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  ✓ Pass
                </button>
                <button
                  onClick={() => setStatuses((prev) => ({ ...prev, [assignment.id]: s === "fail" ? "pending" : "fail" }))}
                  style={{
                    fontFamily: FONT,
                    fontSize: 11,
                    fontWeight: 600,
                    color: s === "fail" ? "#fff" : "#ef4444",
                    background: s === "fail" ? "#ef4444" : "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.3)",
                    borderRadius: 6,
                    padding: "4px 10px",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  ✗ Fail
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function CxEngineerDashboard() {
  return (
    <div style={{ padding: 28, maxWidth: 1100, display: "flex", flexDirection: "column", gap: 20 }}>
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
          Cx Engineer Dashboard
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

      <CxKanbanPanel />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <AgedDeviationsPanel />
        <TodayAssignmentsPanel />
      </div>
    </div>
  );
}

const FT_ASSIGNMENTS = [
  { id: "ft-a1", checklist: "cl-ups-04-l2", title: "UPS-04 Pre-Functional Checklist", asset: "UPS-04", location: "Row A, Rack 4", discipline: "Power", status: "pending" as "pending" | "pass" | "fail" },
  { id: "ft-a2", checklist: "cl-ct-1-l2", title: "CT-1 Pre-Functional Checklist", asset: "CT-1", location: "Cooling Tower Yard", discipline: "Cooling", status: "pending" as "pending" | "pass" | "fail" },
  { id: "ft-a3", checklist: "cl-fm200-1-l2", title: "FM200-1 Pre-Functional Checklist", asset: "FM200-1", location: "Data Hall, N-Wall", discipline: "Fire", status: "pending" as "pending" | "pass" | "fail" },
];

const FT_WALKING_ORDER = [
  { seq: 1, asset: "UPS-04", location: "Row A, Rack 4", reason: "Power-up sequence must precede cooling walk" },
  { seq: 2, asset: "CT-1", location: "Cooling Tower Yard", reason: "Outdoor access before midday heat" },
  { seq: 3, asset: "FM200-1", location: "Data Hall, N-Wall", reason: "Suppression test requires powered rack row" },
];

const FT_BLOCKERS = [
  {
    id: "blk-1",
    tag: "DEV-001",
    title: "UPS-01 bypass transfer time > 4ms spec",
    asset: "UPS-01",
    flaggedBy: "Rosa N.",
    age: 1,
  },
  {
    id: "blk-2",
    tag: "NOTE-03",
    title: "CT-1 inlet strainer clogged — cleaned, re-check flow balance",
    asset: "CT-1",
    flaggedBy: "Rosa N.",
    age: 0,
  },
];

function FieldTechDashboard() {
  const [safetyAck, setSafetyAck] = useState(false);
  const [ftStatuses, setFtStatuses] = useState<Record<string, "pending" | "pass" | "fail">>(() =>
    Object.fromEntries(FT_ASSIGNMENTS.map((a) => [a.id, a.status]))
  );
  const router = useRouter();

  return (
    <div
      style={{
        padding: "16px 12px",
        maxWidth: 430,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        fontFamily: FONT,
      }}
    >
      <div>
        <h1 style={{ fontFamily: FONT, fontSize: 18, fontWeight: 700, color: "var(--ui-ink, #111)", margin: 0, marginBottom: 2 }}>
          Good morning, Rosa
        </h1>
        <div style={{ fontFamily: FONT, fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>
          Alpha DC — 5MW Colo · Thu Jun 11
        </div>
      </div>

      <div
        style={{
          background: safetyAck ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.07)",
          border: `1.5px solid ${safetyAck ? "rgba(16,185,129,0.35)" : "rgba(245,158,11,0.35)"}`,
          borderRadius: 12,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>{safetyAck ? "✅" : "🔒"}</span>
          <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 700, color: safetyAck ? "#10b981" : "#f59e0b" }}>
            {safetyAck ? "Safety acknowledged — safe to start work" : "Safety check required before starting"}
          </span>
        </div>
        {!safetyAck && (
          <div style={{ fontFamily: FONT, fontSize: 12, color: "var(--ui-dim, #6b7280)", lineHeight: 1.4 }}>
            LOTO confirmed · PPE (arc flash, Class E hard hat, safety glasses) · Emergency exits briefed
          </div>
        )}
        {!safetyAck && (
          <button
            onClick={() => setSafetyAck(true)}
            style={{
              fontFamily: FONT,
              fontSize: 13,
              fontWeight: 700,
              color: "#fff",
              background: "#f59e0b",
              border: "none",
              borderRadius: 8,
              padding: "12px 16px",
              cursor: "pointer",
              width: "100%",
              letterSpacing: "0.01em",
            }}
          >
            I&apos;m safe to start work
          </button>
        )}
      </div>

      <Card style={{ padding: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: "#8b5cf6" }}>⚡</span>
          <SectionTitle>AI-Suggested Walking Order</SectionTitle>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {FT_WALKING_ORDER.map((step) => (
            <div
              key={step.seq}
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "var(--ui-accent, #3b82f6)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT,
                  fontSize: 11,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {step.seq}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 600, color: "var(--ui-ink, #111)", marginBottom: 1 }}>
                  {step.asset}
                </div>
                <div style={{ fontFamily: FONT, fontSize: 11, color: "var(--ui-dim, #6b7280)", marginBottom: 2 }}>
                  📍 {step.location}
                </div>
                <div style={{ fontFamily: FONT, fontSize: 11, color: "#8b5cf6", fontStyle: "italic" }}>
                  {step.reason}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{ padding: 14 }}>
        <SectionTitle>Today&apos;s Assignments</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {FT_ASSIGNMENTS.map((assignment) => {
            const s = ftStatuses[assignment.id];
            const disciplineColor = DISCIPLINE_COLOR_MAP[assignment.discipline] ?? "#6b7280";
            return (
              <div
                key={assignment.id}
                style={{
                  borderRadius: 10,
                  border: `1.5px solid ${s === "pass" ? "rgba(16,185,129,0.3)" : s === "fail" ? "rgba(239,68,68,0.3)" : "var(--ui-line, #e5e7eb)"}`,
                  background: s === "pass" ? "rgba(16,185,129,0.04)" : s === "fail" ? "rgba(239,68,68,0.04)" : "var(--ui-bg, #fff)",
                  padding: "12px 14px",
                }}
              >
                <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 700, color: s === "pass" ? "#10b981" : s === "fail" ? "#ef4444" : "var(--ui-ink, #111)", marginBottom: 3, textDecoration: s === "pass" ? "line-through" : "none" }}>
                  {assignment.title}
                </div>
                <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
                  <span
                    style={{
                      fontFamily: FONT,
                      fontSize: 10,
                      fontWeight: 600,
                      color: disciplineColor,
                      background: `${disciplineColor}15`,
                      borderRadius: 6,
                      padding: "1px 7px",
                    }}
                  >
                    {assignment.asset}
                  </span>
                  <span style={{ fontFamily: FONT, fontSize: 10, color: "var(--ui-dim, #9ca3af)" }}>
                    📍 {assignment.location}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => setFtStatuses((prev) => ({ ...prev, [assignment.id]: s === "pass" ? "pending" : "pass" }))}
                    style={{
                      flex: 1,
                      fontFamily: FONT,
                      fontSize: 14,
                      fontWeight: 700,
                      color: s === "pass" ? "#fff" : "#10b981",
                      background: s === "pass" ? "#10b981" : "rgba(16,185,129,0.1)",
                      border: `1.5px solid ${s === "pass" ? "#10b981" : "rgba(16,185,129,0.3)"}`,
                      borderRadius: 8,
                      padding: "12px 8px",
                      cursor: "pointer",
                    }}
                  >
                    ✓ Pass
                  </button>
                  <button
                    onClick={() => setFtStatuses((prev) => ({ ...prev, [assignment.id]: s === "fail" ? "pending" : "fail" }))}
                    style={{
                      flex: 1,
                      fontFamily: FONT,
                      fontSize: 14,
                      fontWeight: 700,
                      color: s === "fail" ? "#fff" : "#ef4444",
                      background: s === "fail" ? "#ef4444" : "rgba(239,68,68,0.1)",
                      border: `1.5px solid ${s === "fail" ? "#ef4444" : "rgba(239,68,68,0.3)"}`,
                      borderRadius: 8,
                      padding: "12px 8px",
                      cursor: "pointer",
                    }}
                  >
                    ✗ Fail
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card style={{ padding: 14 }}>
        <SectionTitle>Open Blockers I Flagged</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {FT_BLOCKERS.map((blk) => (
            <div
              key={blk.id}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                paddingBottom: 10,
                cursor: "pointer",
              }}
              onClick={() => blk.tag.startsWith("DEV") && router.push(`/deviations/${blk.id === "blk-1" ? "dev-ups01-bypass-001" : ""}`)}
            >
              <span style={{ fontSize: 14, color: "#ef4444", marginTop: 1, flexShrink: 0 }}>⚠</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: FONT, fontSize: 12, fontWeight: 600, color: "var(--ui-ink, #111)", marginBottom: 2, lineHeight: 1.35 }}>
                  {blk.tag} · {blk.title}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontFamily: FONT, fontSize: 10, color: "var(--ui-dim, #9ca3af)" }}>{blk.asset}</span>
                  <span style={{ fontFamily: FONT, fontSize: 10, color: "var(--ui-dim, #9ca3af)" }}>
                    {blk.age === 0 ? "today" : `${blk.age}d ago`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function CmDashboard() {
  return (
    <div style={{ padding: 28, maxWidth: 1100, display: "flex", flexDirection: "column", gap: 20 }}>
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
          CM Dashboard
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

      <GanttChart />
      <CrewHeatmap />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <CriticalPathRiskPanel />
        <OpenRfiPanel />
      </div>
    </div>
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

  if (persona === "cm") {
    return <CmDashboard />;
  }

  if (persona === "cx_engineer") {
    return <CxEngineerDashboard />;
  }

  if (persona === "field_tech") {
    return <FieldTechDashboard />;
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
        Switch to a persona to see the relevant dashboard.
      </p>
    </div>
  );
}
