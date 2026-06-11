"use client";

import React, { useState } from "react";
import type { Citation } from "@/fixtures/schema/checklist";

export interface CitationChipProps {
  citation: Citation;
  docName: string;
}

export function CitationChip({ citation, docName }: CitationChipProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          padding: "2px 8px",
          borderRadius: 999,
          background: "rgba(99,102,241,0.10)",
          color: "#4f46e5",
          fontSize: 12,
          fontWeight: 500,
          fontFamily: "Geist Mono, ui-monospace, monospace",
          border: "1px solid rgba(99,102,241,0.25)",
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
        type="button"
      >
        <span style={{ opacity: 0.7, fontSize: 10 }}>↗</span>
        {`p.${citation.page} · ${docName}`}
      </button>

      {open && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
          onClick={() => setOpen(false)}
        >
          <div
            style={{
              background: "var(--ui-panel, #fff)",
              borderRadius: 12,
              padding: 24,
              width: 480,
              maxWidth: "90vw",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 16,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--ui-ink, #111)",
                    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
                  }}
                >
                  {docName}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--ui-dim, #777)",
                    fontFamily: "Geist Mono, ui-monospace, monospace",
                    marginTop: 2,
                  }}
                >
                  Page {citation.page}
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 18,
                  color: "var(--ui-dim, #777)",
                  padding: "0 4px",
                }}
                type="button"
              >
                ×
              </button>
            </div>

            <div
              style={{
                background: "var(--ui-bg, #f8f8f8)",
                borderRadius: 8,
                padding: 16,
                fontSize: 13,
                color: "var(--ui-ink, #111)",
                fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
                lineHeight: 1.6,
                minHeight: 80,
              }}
            >
              {citation.excerpt ? (
                <blockquote style={{ margin: 0, borderLeft: "3px solid #4f46e5", paddingLeft: 12 }}>
                  &ldquo;{citation.excerpt}&rdquo;
                </blockquote>
              ) : (
                <span style={{ color: "var(--ui-dim, #777)", fontStyle: "italic" }}>
                  Document viewer — page {citation.page} of {docName}
                </span>
              )}
            </div>

            <div
              style={{
                marginTop: 12,
                fontSize: 11,
                color: "var(--ui-dim, #777)",
                fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
              }}
            >
              Fake document viewer · click outside to close
            </div>
          </div>
        </div>
      )}
    </>
  );
}
