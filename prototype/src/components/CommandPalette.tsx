"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import assetsData from "@/fixtures/data/assets.json";
import documentsData from "@/fixtures/data/documents.json";
import checklistsData from "@/fixtures/data/checklists.json";

interface PaletteResult {
  id: string;
  kind: "asset" | "document" | "checklist";
  label: string;
  sublabel: string;
  href: string;
}

function buildIndex(): PaletteResult[] {
  const results: PaletteResult[] = [];

  for (const a of assetsData) {
    results.push({
      id: a.id,
      kind: "asset",
      label: a.tag,
      sublabel: a.asset_type,
      href: `/assets/${a.tag}`,
    });
  }

  for (const d of documentsData) {
    results.push({
      id: d.id,
      kind: "document",
      label: d.title,
      sublabel: d.doc_type.replace(/_/g, " "),
      href: `/documents`,
    });
  }

  for (const c of checklistsData) {
    results.push({
      id: c.id,
      kind: "checklist",
      label: c.title,
      sublabel: `${c.level} · ${c.status}`,
      href: `/checklists`,
    });
  }

  return results;
}

const ALL_RESULTS = buildIndex();

function fuzzyScore(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  if (t.includes(q)) return q.length === t.length ? 2 : 1;
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length ? 0.5 : 0;
}

function search(query: string): PaletteResult[] {
  if (!query.trim()) return ALL_RESULTS.slice(0, 8);
  return ALL_RESULTS.filter((r) => {
    const score =
      fuzzyScore(query, r.label) * 2 + fuzzyScore(query, r.sublabel);
    return score > 0;
  })
    .sort((a, b) => {
      const sa = fuzzyScore(query, a.label) * 2 + fuzzyScore(query, a.sublabel);
      const sb = fuzzyScore(query, b.label) * 2 + fuzzyScore(query, b.sublabel);
      return sb - sa;
    })
    .slice(0, 10);
}

const KIND_ICON: Record<PaletteResult["kind"], string> = {
  asset: "⬡",
  document: "☰",
  checklist: "✓",
};

const KIND_COLOR: Record<PaletteResult["kind"], string> = {
  asset: "#3b82f6",
  document: "#8b5cf6",
  checklist: "#10b981",
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = search(query);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const selectResult = useCallback(
    (result: PaletteResult) => {
      onClose();
      router.push(result.href);
    },
    [onClose, router]
  );

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, results.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (results[activeIndex]) selectResult(results[activeIndex]);
        return;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, results, activeIndex, selectResult, onClose]);

  useEffect(() => {
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: 80,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 560,
          background: "var(--ui-bg, #fff)",
          borderRadius: 12,
          boxShadow: "0 16px 64px rgba(0,0,0,0.22)",
          overflow: "hidden",
          fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            borderBottom: "1px solid var(--ui-line, #e5e7eb)",
          }}
        >
          <span style={{ fontSize: 16, color: "var(--ui-dim, #9ca3af)" }}>⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assets, documents, checklists…"
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              fontSize: 15,
              color: "var(--ui-ink, #111)",
              background: "transparent",
              fontFamily: "inherit",
            }}
          />
          <kbd
            style={{
              fontSize: 10,
              color: "var(--ui-dim, #9ca3af)",
              background: "var(--ui-panel, #f9fafb)",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 4,
              padding: "2px 5px",
              letterSpacing: "0.02em",
            }}
          >
            ESC
          </kbd>
        </div>

        {results.length === 0 ? (
          <div
            style={{
              padding: "24px 16px",
              textAlign: "center",
              fontSize: 13,
              color: "var(--ui-dim, #9ca3af)",
            }}
          >
            No results for &ldquo;{query}&rdquo;
          </div>
        ) : (
          <ul
            ref={listRef}
            role="listbox"
            style={{
              listStyle: "none",
              margin: 0,
              padding: "6px 0",
              maxHeight: 360,
              overflowY: "auto",
            }}
          >
            {results.map((r, i) => {
              const isActive = i === activeIndex;
              return (
                <li
                  key={r.id}
                  role="option"
                  aria-selected={isActive}
                  onClick={() => selectResult(r)}
                  onMouseEnter={() => setActiveIndex(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "9px 16px",
                    cursor: "pointer",
                    background: isActive ? "var(--ui-panel, #f9fafb)" : "transparent",
                    transition: "background 0.08s",
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      background: `${KIND_COLOR[r.kind]}18`,
                      color: KIND_COLOR[r.kind],
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {KIND_ICON[r.kind]}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: "var(--ui-ink, #111)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {r.label}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--ui-dim, #9ca3af)",
                        marginTop: 1,
                        textTransform: "capitalize",
                      }}
                    >
                      {r.sublabel}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--ui-dim, #9ca3af)",
                      background: "var(--ui-panel, #f9fafb)",
                      border: "1px solid var(--ui-line, #e5e7eb)",
                      borderRadius: 4,
                      padding: "1px 5px",
                      flexShrink: 0,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {r.kind}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div
          style={{
            padding: "8px 16px",
            borderTop: "1px solid var(--ui-line, #e5e7eb)",
            display: "flex",
            gap: 16,
            fontSize: 11,
            color: "var(--ui-dim, #9ca3af)",
          }}
        >
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
