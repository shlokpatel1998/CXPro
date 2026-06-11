"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DemoProvider } from "@/demo-state/DemoContext";
import { AiChatDrawer } from "@/ai-surface";

const PROJECT_NAME = "Alpha DC — 5MW Colo";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Inbox", href: "/inbox", icon: "✉" },
  { label: "Dashboard", href: "/dashboard", icon: "⊞" },
  { label: "Assets", href: "/assets", icon: "⬡" },
  { label: "Checklists", href: "/checklists", icon: "✓" },
  { label: "Deviations", href: "/deviations", icon: "⚠" },
  { label: "Documents", href: "/documents", icon: "☰" },
  { label: "Templates", href: "/templates", icon: "◈" },
  { label: "Field Companion", href: "/field-companion", icon: "⚙" },
];

function LeftRail() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        width: 220,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        background: "var(--ui-panel, #f9fafb)",
        borderRight: "1px solid var(--ui-line, #e5e7eb)",
        height: "100%",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          padding: "16px 16px 12px",
          borderBottom: "1px solid var(--ui-line, #e5e7eb)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--ui-dim, #9ca3af)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 4,
          }}
        >
          Project
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--ui-ink, #111)",
            fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
          }}
        >
          {PROJECT_NAME}
        </div>
      </div>

      <div style={{ padding: "8px 8px", flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "7px 10px",
                borderRadius: 6,
                textDecoration: "none",
                marginBottom: 2,
                background: isActive
                  ? "var(--ui-accent-bg, rgba(59,130,246,0.08))"
                  : "transparent",
                color: isActive
                  ? "var(--ui-accent, #3b82f6)"
                  : "var(--ui-ink, #374151)",
                fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                transition: "background 0.12s, color 0.12s",
              }}
            >
              <span style={{ fontSize: 14, lineHeight: 1, width: 16, textAlign: "center" }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>

      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--ui-line, #e5e7eb)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "var(--ui-dim, #9ca3af)",
            fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
          }}
        >
          CXPro · Demo
        </div>
      </div>
    </nav>
  );
}

function ShellEntityContext(): {
  kind: "asset" | "checklist" | "deviation" | "document";
  id: string;
  label: string;
} | undefined {
  return undefined;
}

function RightDrawer() {
  const entityScope = ShellEntityContext();
  return (
    <aside
      style={{
        width: 320,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <AiChatDrawer entityScope={entityScope} />
    </aside>
  );
}

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DemoProvider>
      <div
        style={{
          display: "flex",
          height: "100vh",
          overflow: "hidden",
          fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
          background: "var(--ui-bg, #fff)",
        }}
      >
        <LeftRail />
        <main
          style={{
            flex: 1,
            overflowY: "auto",
            minWidth: 0,
          }}
        >
          {children}
        </main>
        <RightDrawer />
      </div>
    </DemoProvider>
  );
}
