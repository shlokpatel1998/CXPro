"use client";

import React, { useState, useRef } from "react";
import documentsData from "@/fixtures/data/documents.json";

const FONT = "Geist, ui-sans-serif, system-ui, sans-serif";

const DOC_TYPE_LABEL: Record<string, string> = {
  submittal_pdf: "Submittal",
  opr: "OPR",
  bod: "BOD",
  sequence_of_operations: "Seq Ops",
  cut_sheet: "Cut Sheet",
  commissioning_plan: "Cx Plan",
  test_procedure: "Test Proc",
  turnover_package: "Turnover",
  rfi: "RFI",
  deviation: "Deviation",
  inspection_report: "Inspection",
  other: "Other",
};

const DOC_TYPE_COLOR: Record<string, { bg: string; color: string }> = {
  submittal_pdf: { bg: "#dbeafe", color: "#1d4ed8" },
  opr: { bg: "#f3e8ff", color: "#7c3aed" },
  bod: { bg: "#fce7f3", color: "#be185d" },
  sequence_of_operations: { bg: "#d1fae5", color: "#065f46" },
  cut_sheet: { bg: "#fff7ed", color: "#c2410c" },
  commissioning_plan: { bg: "#ecfdf5", color: "#047857" },
  test_procedure: { bg: "#fef3c7", color: "#92400e" },
  turnover_package: { bg: "#e0e7ff", color: "#3730a3" },
  rfi: { bg: "#fef2f2", color: "#b91c1c" },
  deviation: { bg: "#fffbeb", color: "#b45309" },
  inspection_report: { bg: "#f0fdf4", color: "#166534" },
  other: { bg: "#f3f4f6", color: "#374151" },
};

interface PageViewerModalProps {
  doc: (typeof documentsData)[0];
  onClose: () => void;
}

function PageViewerModal({ doc, onClose }: PageViewerModalProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageData = doc.pages.find((p) => p.page === currentPage) ?? doc.pages[0];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "var(--ui-bg, #fff)",
          borderRadius: 12,
          width: 600,
          maxWidth: "90vw",
          maxHeight: "80vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--ui-line, #e5e7eb)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ui-ink, #111)", marginBottom: 4 }}>
              {doc.title}
            </div>
            <div style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>
              {doc.version} · {doc.pages.length} pages
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--ui-dim, #9ca3af)",
              fontSize: 18,
              lineHeight: 1,
              flexShrink: 0,
              padding: 2,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          <div
            style={{
              width: 140,
              borderRight: "1px solid var(--ui-line, #e5e7eb)",
              overflowY: "auto",
              padding: "8px 0",
              flexShrink: 0,
            }}
          >
            {doc.pages.map((p) => (
              <button
                key={p.page}
                onClick={() => setCurrentPage(p.page)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "8px 12px",
                  border: "none",
                  background: currentPage === p.page ? "var(--ui-accent-bg, rgba(59,130,246,0.08))" : "transparent",
                  color: currentPage === p.page ? "var(--ui-accent, #3b82f6)" : "var(--ui-ink, #374151)",
                  fontSize: 12,
                  fontWeight: currentPage === p.page ? 600 : 400,
                  cursor: "pointer",
                  fontFamily: FONT,
                }}
              >
                p.{p.page}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--ui-dim, #9ca3af)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 12,
              }}
            >
              Page {currentPage}
            </div>
            <div
              style={{
                background: "var(--ui-panel, #f9fafb)",
                border: "1px solid var(--ui-line, #e5e7eb)",
                borderRadius: 8,
                padding: 16,
                minHeight: 200,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 48, opacity: 0.2 }}>☰</span>
            </div>
            <div style={{ fontSize: 13, color: "var(--ui-ink, #374151)", lineHeight: 1.6 }}>
              {pageData?.summary ?? ""}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid var(--ui-line, #e5e7eb)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={{
              padding: "6px 14px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 6,
              background: "none",
              cursor: currentPage === 1 ? "default" : "pointer",
              opacity: currentPage === 1 ? 0.4 : 1,
              fontSize: 13,
              fontFamily: FONT,
              color: "var(--ui-ink, #374151)",
            }}
          >
            ← Prev
          </button>
          <span style={{ fontSize: 12, color: "var(--ui-dim, #6b7280)" }}>
            {currentPage} / {doc.pages.length}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(doc.pages.length, p + 1))}
            disabled={currentPage === doc.pages.length}
            style={{
              padding: "6px 14px",
              border: "1px solid var(--ui-line, #e5e7eb)",
              borderRadius: 6,
              background: "none",
              cursor: currentPage === doc.pages.length ? "default" : "pointer",
              opacity: currentPage === doc.pages.length ? 0.4 : 1,
              fontSize: 13,
              fontFamily: FONT,
              color: "var(--ui-ink, #374151)",
            }}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  const [viewerDoc, setViewerDoc] = useState<(typeof documentsData)[0] | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startFakeUpload() {
    if (uploadProgress !== null) return;
    setUploadProgress(0);
    const start = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / 2000) * 100));
      setUploadProgress(pct);
      if (pct >= 100) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setTimeout(() => setUploadProgress(null), 800);
      }
    }, 40);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    startFakeUpload();
  }

  return (
    <>
      {viewerDoc && (
        <PageViewerModal doc={viewerDoc} onClose={() => setViewerDoc(null)} />
      )}

      <div style={{ padding: 32, fontFamily: FONT, maxWidth: 960 }}>
        <div style={{ marginBottom: 24 }}>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--ui-ink, #111)",
              marginBottom: 4,
            }}
          >
            Documents
          </h1>
          <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)" }}>
            {documentsData.length} documents · Alpha DC — 5MW Colo
          </p>
        </div>

        <div
          ref={dropRef}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${isDragging ? "var(--ui-accent, #3b82f6)" : "var(--ui-line, #d1d5db)"}`,
            borderRadius: 10,
            padding: "24px 20px",
            marginBottom: 24,
            background: isDragging
              ? "var(--ui-accent-bg, rgba(59,130,246,0.05))"
              : "var(--ui-panel, #f9fafb)",
            transition: "border-color 0.15s, background 0.15s",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            cursor: "default",
          }}
        >
          {uploadProgress !== null ? (
            <div style={{ width: "100%", maxWidth: 320, textAlign: "center" }}>
              <div style={{ fontSize: 13, color: "var(--ui-ink, #374151)", marginBottom: 10 }}>
                Uploading document…
              </div>
              <div
                style={{
                  height: 6,
                  background: "var(--ui-line, #e5e7eb)",
                  borderRadius: 3,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${uploadProgress}%`,
                    background: "var(--ui-accent, #3b82f6)",
                    borderRadius: 3,
                    transition: "width 0.04s linear",
                  }}
                />
              </div>
              <div style={{ fontSize: 12, color: "var(--ui-dim, #9ca3af)", marginTop: 6 }}>
                {uploadProgress}%
              </div>
            </div>
          ) : (
            <>
              <span style={{ fontSize: 28, opacity: 0.4 }}>⬆</span>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "var(--ui-ink, #374151)" }}>
                  Drag & drop documents here
                </div>
                <div style={{ fontSize: 12, color: "var(--ui-dim, #9ca3af)", marginTop: 2 }}>
                  PDF, DOCX, XLSX accepted
                </div>
              </div>
              <button
                onClick={startFakeUpload}
                style={{
                  marginTop: 4,
                  padding: "6px 16px",
                  border: "1px solid var(--ui-line, #e5e7eb)",
                  borderRadius: 6,
                  background: "var(--ui-bg, #fff)",
                  fontSize: 12,
                  cursor: "pointer",
                  color: "var(--ui-ink, #374151)",
                  fontFamily: FONT,
                }}
              >
                Browse files
              </button>
            </>
          )}
        </div>

        <div
          style={{
            border: "1px solid var(--ui-line, #e5e7eb)",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--ui-panel, #f9fafb)" }}>
                {["Type", "Title", "Version", "Last Updated", "Pages"].map((col) => (
                  <th
                    key={col}
                    style={{
                      padding: "10px 16px",
                      textAlign: "left",
                      fontSize: 11,
                      fontWeight: 600,
                      color: "var(--ui-dim, #9ca3af)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      borderBottom: "1px solid var(--ui-line, #e5e7eb)",
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {documentsData.map((doc, i) => {
                const typeStyle = DOC_TYPE_COLOR[doc.doc_type] ?? DOC_TYPE_COLOR.other;
                const typeLabel = DOC_TYPE_LABEL[doc.doc_type] ?? doc.doc_type;
                return (
                  <tr
                    key={doc.id}
                    onClick={() => setViewerDoc(doc)}
                    style={{
                      borderBottom:
                        i < documentsData.length - 1
                          ? "1px solid var(--ui-line, #e5e7eb)"
                          : "none",
                      cursor: "pointer",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLElement).style.background =
                        "var(--ui-panel, #f9fafb)")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLElement).style.background = "transparent")
                    }
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          background: typeStyle.bg,
                          color: typeStyle.color,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {typeLabel}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: "var(--ui-ink, #111)",
                          marginBottom: 2,
                        }}
                      >
                        {doc.title}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
                        {doc.description.slice(0, 80)}
                        {doc.description.length > 80 ? "…" : ""}
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--ui-dim, #6b7280)", whiteSpace: "nowrap" }}>
                      {doc.version}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--ui-dim, #6b7280)", whiteSpace: "nowrap" }}>
                      {doc.last_updated}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--ui-dim, #6b7280)", whiteSpace: "nowrap" }}>
                      {doc.pages.length} pp.
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
