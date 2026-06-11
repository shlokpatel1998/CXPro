"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDemoState } from "@/demo-state/DemoContext";
import { AiChatDrawer } from "@/ai-surface";
import { CommandPalette } from "@/components/CommandPalette";
import usersData from "@/fixtures/data/users.json";

function useIsMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);
  return isMobile;
}

const PROJECT_NAME = "Alpha DC — 5MW Colo";

type PersonaKey = "cm" | "oca" | "cx_engineer" | "field_tech";

interface PersonaOption {
  key: PersonaKey;
  label: string;
  initials: string;
  color: string;
  title: string;
}

const PERSONA_LABEL: Record<PersonaKey, string> = {
  cm: "CM",
  oca: "OCA",
  cx_engineer: "Cx Engineer",
  field_tech: "Field Tech",
};

const PERSONAS: PersonaOption[] = usersData.map((u) => ({
  key: u.persona as PersonaKey,
  label: PERSONA_LABEL[u.persona as PersonaKey] ?? u.persona,
  initials: u.avatar_initials,
  color: u.avatar_color,
  title: u.title,
}));

function ShellHeader({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { state, dispatch } = useDemoState();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const currentPersona = PERSONAS.find((p) => p.key === state.persona) ?? PERSONAS[0];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function selectPersona(key: PersonaKey) {
    dispatch({ kind: "switch-persona", persona: key });
    setOpen(false);
  }

  return (
    <header
      style={{
        height: 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 16px",
        borderBottom: "1px solid var(--ui-line, #e5e7eb)",
        background: "var(--ui-bg, #fff)",
        flexShrink: 0,
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "var(--ui-ink, #111)",
        }}
      >
        {PROJECT_NAME}
      </span>

      <button
        onClick={onOpenPalette}
        title="Search (⌘K)"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 12px",
          border: "1px solid var(--ui-line, #e5e7eb)",
          borderRadius: 8,
          background: "var(--ui-panel, #f9fafb)",
          cursor: "pointer",
          fontFamily: "inherit",
          color: "var(--ui-dim, #9ca3af)",
          fontSize: 13,
          flex: 1,
          maxWidth: 240,
          marginLeft: 16,
        }}
      >
        <span style={{ fontSize: 14 }}>⌕</span>
        <span style={{ flex: 1, textAlign: "left" }}>Search…</span>
        <kbd
          style={{
            fontSize: 10,
            background: "var(--ui-bg, #fff)",
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 4,
            padding: "1px 5px",
            letterSpacing: "0.02em",
            color: "var(--ui-dim, #9ca3af)",
          }}
        >
          ⌘K
        </kbd>
      </button>

      <div ref={ref} style={{ position: "relative" }}>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "4px 10px 4px 6px",
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 20,
            background: open ? "var(--ui-panel, #f9fafb)" : "var(--ui-bg, #fff)",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "background 0.12s",
          }}
        >
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: currentPersona.color,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.04em",
              flexShrink: 0,
            }}
          >
            {currentPersona.initials}
          </span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "var(--ui-ink, #374151)",
            }}
          >
            {currentPersona.label}
          </span>
          <span style={{ fontSize: 10, color: "var(--ui-dim, #9ca3af)", lineHeight: 1 }}>
            ▾
          </span>
        </button>

        {open && (
          <ul
            role="listbox"
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              right: 0,
              minWidth: 200,
              background: "var(--ui-bg, #fff)",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 8,
              boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
              padding: "4px 0",
              listStyle: "none",
              margin: 0,
              zIndex: 100,
            }}
          >
            {PERSONAS.map((p) => {
              const isSelected = p.key === state.persona;
              return (
                <li
                  key={p.key}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectPersona(p.key)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 14px",
                    cursor: "pointer",
                    background: isSelected ? "var(--ui-panel, #f9fafb)" : "transparent",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLElement).style.background =
                      "var(--ui-panel, #f9fafb)")
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLElement).style.background = isSelected
                      ? "var(--ui-panel, #f9fafb)"
                      : "transparent")
                  }
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: p.color,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                      flexShrink: 0,
                    }}
                  >
                    {p.initials}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: isSelected ? 600 : 400,
                        color: isSelected
                          ? "var(--ui-accent, #3b82f6)"
                          : "var(--ui-ink, #374151)",
                      }}
                    >
                      {p.label}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--ui-dim, #9ca3af)",
                        marginTop: 1,
                      }}
                    >
                      {p.title}
                    </div>
                  </div>
                  {isSelected && (
                    <span
                      style={{
                        fontSize: 12,
                        color: "var(--ui-accent, #3b82f6)",
                        fontWeight: 700,
                      }}
                    >
                      ✓
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </header>
  );
}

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

interface AiBottomSheetProps {
  open: boolean;
  onClose: () => void;
}

function AiBottomSheet({ open, onClose }: AiBottomSheetProps) {
  const entityScope = ShellEntityContext();
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
  const dragCurrentY = useRef<number>(0);
  const [translateY, setTranslateY] = useState(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    dragStartY.current = e.touches[0].clientY;
    dragCurrentY.current = 0;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (dragStartY.current === null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    if (delta > 0) {
      dragCurrentY.current = delta;
      setTranslateY(delta);
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (dragCurrentY.current > 80) {
      onClose();
    }
    setTranslateY(0);
    dragStartY.current = null;
    dragCurrentY.current = 0;
  }, [onClose]);

  useEffect(() => {
    if (!open) setTranslateY(0);
  }, [open]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.40)",
        }}
      />
      <div
        ref={sheetRef}
        style={{
          position: "relative",
          zIndex: 1,
          background: "var(--ui-bg, #fff)",
          borderRadius: "16px 16px 0 0",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.15)",
          height: "70vh",
          display: "flex",
          flexDirection: "column",
          transform: `translateY(${translateY}px)`,
          transition: translateY === 0 ? "transform 0.25s ease" : "none",
          overflow: "hidden",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "10px 0 6px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              background: "var(--ui-line, #d1d5db)",
            }}
          />
        </div>
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
          <AiChatDrawer entityScope={entityScope} />
        </div>
      </div>
    </div>
  );
}

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      {isMobile && <AiBottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />}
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
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            height: "100%",
            overflow: "hidden",
          }}
        >
          <ShellHeader onOpenPalette={() => setPaletteOpen(true)} />
          <div
            style={{
              flex: 1,
              display: "flex",
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            <main
              style={{
                flex: 1,
                overflowY: "auto",
                minWidth: 0,
              }}
            >
              {children}
            </main>
            {!isMobile && <RightDrawer />}
          </div>
        </div>
      </div>
      {isMobile && (
        <button
          onClick={() => setSheetOpen(true)}
          aria-label="Open AI Chat"
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            zIndex: 150,
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: "var(--ui-accent, #3b82f6)",
            color: "#fff",
            border: "none",
            boxShadow: "0 4px 16px rgba(59,130,246,0.45)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            fontFamily: "inherit",
            transition: "transform 0.15s, box-shadow 0.15s",
          }}
        >
          ⚡
        </button>
      )}
    </>
  );
}
