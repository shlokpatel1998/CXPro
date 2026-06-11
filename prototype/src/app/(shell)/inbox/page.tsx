"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useDemoState } from "@/demo-state/DemoContext";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

type InboxItemKind = "deviation" | "checklist" | "document" | "rfi" | "witness";
type NotificationKind = "info" | "warning" | "success";

interface InboxItem {
  id: string;
  title: string;
  description: string;
  sourceEntityKind: InboxItemKind;
  sourceEntityTag: string;
  sourceEntityHref: string;
  age: string;
  priority: "high" | "medium" | "low";
  persona: string[];
}

interface Notification {
  id: string;
  title: string;
  body: string;
  kind: NotificationKind;
  age: string;
  read: boolean;
  persona: string[];
}

const INBOX_ITEMS: InboxItem[] = [
  {
    id: "item-001",
    title: "AI proposed Deviation on UPS-01 — action required",
    description:
      "Field Tech marked step cl-ups-01-s4 as failed. AI has proposed a Deviation (not a retest). Review AI proposal and confirm or reject.",
    sourceEntityKind: "deviation",
    sourceEntityTag: "DEV-001",
    sourceEntityHref: "/deviations/dev-ups01-bypass-001",
    age: "2h ago",
    priority: "high",
    persona: ["oca", "cm"],
  },
  {
    id: "item-002",
    title: "12 AI-drafted L2 PFCs ready for review",
    description:
      "AI has drafted 12 Level-2 Pre-Functional Checklists across the Critical Power and Cooling systems. Accept all or review individually.",
    sourceEntityKind: "checklist",
    sourceEntityTag: "12 PFCs",
    sourceEntityHref: "/checklists",
    age: "4h ago",
    priority: "high",
    persona: ["oca", "cx_engineer"],
  },
  {
    id: "item-003",
    title: "Witness test for Critical Power Chain — confirm attendance",
    description:
      "OAC witness test for the Critical Power Chain system is scheduled for 6/21. Owner representative attendance not yet confirmed.",
    sourceEntityKind: "witness",
    sourceEntityTag: "Witness-001",
    sourceEntityHref: "/checklists",
    age: "1d ago",
    priority: "medium",
    persona: ["oca", "cm"],
  },
  {
    id: "item-004",
    title: "RFI-001 response outstanding — Eaton bypass module",
    description:
      "RFI-001 for UPS-01 bypass module substitution was submitted 2 days ago. Vendor response required before ATS retesting can proceed.",
    sourceEntityKind: "rfi",
    sourceEntityTag: "RFI-001",
    sourceEntityHref: "/deviations/dev-ups01-bypass-001",
    age: "2d ago",
    priority: "medium",
    persona: ["cm"],
  },
  {
    id: "item-005",
    title: "CRAH-01 L2 PFC — airflow retest required",
    description:
      "DEV-002 (CRAH-01 airflow deficit) was accepted as-built. Confirm that the revised airflow analysis is uploaded to documents before closing.",
    sourceEntityKind: "deviation",
    sourceEntityTag: "DEV-002",
    sourceEntityHref: "/deviations/dev-crah01-airflow-002",
    age: "3d ago",
    priority: "low",
    persona: ["oca", "cx_engineer"],
  },
];

const NOTIFICATIONS: Notification[] = [
  {
    id: "notif-001",
    title: "Submittal package imported successfully",
    body: "3 documents parsed: UPS cut sheet (doc-ups-cutsheet), Basis of Design (doc-bod-5mw), Chilled Water Sequence of Operations (doc-seq-ops-chill). AI indexing complete.",
    kind: "success",
    age: "4h ago",
    read: false,
    persona: ["oca", "cm", "cx_engineer"],
  },
  {
    id: "notif-002",
    title: "CT-2 pump test — condenser water flow at 82%",
    body: "CHWP-2 test measured condenser water flow at 82% of rated capacity. Balancing contractor scheduled on-site Wednesday. No action required until then.",
    kind: "warning",
    age: "6h ago",
    read: false,
    persona: ["cm", "cx_engineer"],
  },
  {
    id: "notif-003",
    title: "AHJ permit application submitted for FM200-1",
    body: "Permit application for FM200-1 pressure test submitted to AHJ. Tracking daily. Expected confirmation within 3–5 business days.",
    kind: "info",
    age: "1d ago",
    read: true,
    persona: ["cm"],
  },
  {
    id: "notif-004",
    title: "UPS-02, UPS-03, UPS-04 L2 PFCs — all steps passed",
    body: "Field Tech Rosa N. completed L2 PFC walk-throughs for UPS-02, UPS-03, and UPS-04 with no failed steps. Checklists marked complete.",
    kind: "success",
    age: "1d ago",
    read: true,
    persona: ["oca", "cx_engineer"],
  },
  {
    id: "notif-005",
    title: "CHILLER-1 / CHILLER-2 L2 PFC scheduled for 6/24",
    body: "Cooling system commissioning team confirmed CHILLER-1 and CHILLER-2 L2 PFCs for 6/24. Ensure chilled water makeup is available by 6/23 EOD.",
    kind: "info",
    age: "2d ago",
    read: true,
    persona: ["cm", "cx_engineer"],
  },
];

const PRIORITY_COLOR: Record<string, string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#6b7280",
};

const ENTITY_KIND_LABEL: Record<InboxItemKind, string> = {
  deviation: "Deviation",
  checklist: "Checklist",
  document: "Document",
  rfi: "RFI",
  witness: "Witness",
};

const ENTITY_KIND_COLOR: Record<InboxItemKind, string> = {
  deviation: "#ef4444",
  checklist: "#3b82f6",
  document: "#6b7280",
  rfi: "#f59e0b",
  witness: "#8b5cf6",
};

const NOTIF_KIND_ICON: Record<NotificationKind, string> = {
  info: "ℹ",
  warning: "⚠",
  success: "✓",
};

const NOTIF_KIND_COLOR: Record<NotificationKind, string> = {
  info: "#3b82f6",
  warning: "#f59e0b",
  success: "#10b981",
};

export default function InboxPage() {
  const router = useRouter();
  const { state } = useDemoState();
  const persona = state.persona;

  const [readItems, setReadItems] = useState<Set<string>>(new Set());
  const [readNotifs, setReadNotifs] = useState<Set<string>>(new Set());

  const filteredItems = INBOX_ITEMS.filter((item) => item.persona.includes(persona));
  const filteredNotifs = NOTIFICATIONS.filter((n) => n.persona.includes(persona));

  const unreadItemCount = filteredItems.filter((item) => !readItems.has(item.id)).length;
  const unreadNotifCount = filteredNotifs.filter(
    (n) => !n.read && !readNotifs.has(n.id)
  ).length;

  function handleItemClick(item: InboxItem) {
    setReadItems((prev) => new Set([...prev, item.id]));
    router.push(item.sourceEntityHref);
  }

  function markAllRead() {
    setReadItems(new Set(filteredItems.map((i) => i.id)));
    setReadNotifs(new Set(filteredNotifs.map((n) => n.id)));
  }

  if (persona === "field_tech") {
    return (
      <div
        style={{
          padding: 32,
          fontFamily: FONT,
          maxWidth: 500,
          margin: "0 auto",
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--ui-ink, #111)", marginBottom: 8 }}>
          Inbox
        </h1>
        <p style={{ fontSize: 14, color: "var(--ui-dim, #6b7280)" }}>
          Field Techs use the{" "}
          <button
            onClick={() => router.push("/field-companion")}
            style={{
              background: "none",
              border: "none",
              color: "var(--ui-accent, #3b82f6)",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 14,
              padding: 0,
              textDecoration: "underline",
            }}
          >
            Field Companion
          </button>{" "}
          screen for daily assignments and walk-throughs.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "24px 28px",
        fontFamily: FONT,
        maxWidth: 1100,
        margin: "0 auto",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--ui-ink, #111)",
              marginBottom: 2,
            }}
          >
            Inbox
          </h1>
          <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)" }}>
            {unreadItemCount + unreadNotifCount > 0
              ? `${unreadItemCount + unreadNotifCount} unread items`
              : "All caught up"}
          </p>
        </div>
        {(unreadItemCount > 0 || unreadNotifCount > 0) && (
          <button
            onClick={markAllRead}
            style={{
              fontSize: 12,
              color: "var(--ui-accent, #3b82f6)",
              background: "none",
              border: "1px solid var(--ui-accent, #3b82f6)",
              borderRadius: 6,
              padding: "5px 12px",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Mark all read
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
        <div style={{ flex: "0 0 55%", minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ui-ink, #111)",
              }}
            >
              Action Required
            </span>
            {unreadItemCount > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#fff",
                  background: "#ef4444",
                  borderRadius: 10,
                  padding: "1px 7px",
                  lineHeight: "18px",
                }}
              >
                {unreadItemCount}
              </span>
            )}
          </div>

          {filteredItems.length === 0 ? (
            <div
              style={{
                padding: "32px 20px",
                textAlign: "center",
                color: "var(--ui-dim, #6b7280)",
                fontSize: 13,
                border: "1px dashed var(--ui-line, #e5e7eb)",
                borderRadius: 8,
              }}
            >
              No action items
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredItems.map((item) => {
                const isRead = readItems.has(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    style={{
                      padding: "14px 16px",
                      border: `1px solid ${isRead ? "var(--ui-line, #e5e7eb)" : "var(--ui-line, #e5e7eb)"}`,
                      borderLeft: `3px solid ${isRead ? "var(--ui-line, #e5e7eb)" : PRIORITY_COLOR[item.priority]}`,
                      borderRadius: 8,
                      background: isRead
                        ? "var(--ui-bg, #fff)"
                        : "var(--ui-panel, #f9fafb)",
                      cursor: "pointer",
                      transition: "box-shadow 0.12s",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.boxShadow =
                        "0 2px 8px rgba(0,0,0,0.07)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.boxShadow = "none";
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        marginBottom: 6,
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          fontSize: 11,
                          fontWeight: 600,
                          color: ENTITY_KIND_COLOR[item.sourceEntityKind],
                          background: `${ENTITY_KIND_COLOR[item.sourceEntityKind]}18`,
                          borderRadius: 4,
                          padding: "2px 7px",
                          flexShrink: 0,
                        }}
                      >
                        {ENTITY_KIND_LABEL[item.sourceEntityKind]}
                        {" · "}
                        {item.sourceEntityTag}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          color: "var(--ui-dim, #9ca3af)",
                          marginLeft: "auto",
                          flexShrink: 0,
                        }}
                      >
                        {item.age}
                      </span>
                      {!isRead && (
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: PRIORITY_COLOR[item.priority],
                            flexShrink: 0,
                            marginTop: 3,
                          }}
                        />
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: isRead ? 400 : 600,
                        color: "var(--ui-ink, #111)",
                        marginBottom: 4,
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--ui-dim, #6b7280)",
                        lineHeight: 1.5,
                      }}
                    >
                      {item.description}
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          color: "var(--ui-accent, #3b82f6)",
                          fontWeight: 500,
                        }}
                      >
                        View →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ui-ink, #111)",
              }}
            >
              Notifications
            </span>
            {unreadNotifCount > 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#fff",
                  background: "#3b82f6",
                  borderRadius: 10,
                  padding: "1px 7px",
                  lineHeight: "18px",
                }}
              >
                {unreadNotifCount}
              </span>
            )}
          </div>

          {filteredNotifs.length === 0 ? (
            <div
              style={{
                padding: "32px 20px",
                textAlign: "center",
                color: "var(--ui-dim, #6b7280)",
                fontSize: 13,
                border: "1px dashed var(--ui-line, #e5e7eb)",
                borderRadius: 8,
              }}
            >
              No notifications
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredNotifs.map((notif) => {
                const isRead = notif.read || readNotifs.has(notif.id);
                return (
                  <div
                    key={notif.id}
                    onClick={() => setReadNotifs((prev) => new Set([...prev, notif.id]))}
                    style={{
                      padding: "12px 14px",
                      border: "1px solid var(--ui-line, #e5e7eb)",
                      borderRadius: 8,
                      background: isRead ? "var(--ui-bg, #fff)" : "var(--ui-panel, #f9fafb)",
                      cursor: "default",
                      opacity: isRead ? 0.75 : 1,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 5,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          color: NOTIF_KIND_COLOR[notif.kind],
                          lineHeight: 1,
                          flexShrink: 0,
                        }}
                      >
                        {NOTIF_KIND_ICON[notif.kind]}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: isRead ? 400 : 600,
                          color: "var(--ui-ink, #111)",
                          flex: 1,
                        }}
                      >
                        {notif.title}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          color: "var(--ui-dim, #9ca3af)",
                          flexShrink: 0,
                        }}
                      >
                        {notif.age}
                      </span>
                      {!isRead && (
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: NOTIF_KIND_COLOR[notif.kind],
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--ui-dim, #6b7280)",
                        lineHeight: 1.5,
                        paddingLeft: 21,
                      }}
                    >
                      {notif.body}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
