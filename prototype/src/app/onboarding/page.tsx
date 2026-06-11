"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useDemoState } from "@/demo-state/DemoContext";

const STEPS = ["Organisation", "Project", "Upload"] as const;

const DEFAULT_ORG = "Apex Hyperscale REIT";
const DEFAULT_PROJECT = "Alpha DC — 5MW Colo";
const DEFAULT_SC_DATE = "2026-12-15";

export default function OnboardingPage() {
  const router = useRouter();
  const { dispatch } = useDemoState();
  const [step, setStep] = useState(0);
  const [orgName, setOrgName] = useState(DEFAULT_ORG);
  const [projectName, setProjectName] = useState(DEFAULT_PROJECT);
  const [scDate, setScDate] = useState(DEFAULT_SC_DATE);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const dropRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleNext() {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
  }

  function handleBack() {
    if (step > 0) setStep((s) => s - 1);
  }

  function startUpload() {
    if (uploading) return;
    setUploading(true);
    setUploadProgress(0);
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / 2000) * 100));
      setUploadProgress(pct);
      if (pct >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          dispatch({ kind: "advance" });
          router.push("/dashboard");
        }, 300);
      }
    }, 40);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    startUpload();
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) startUpload();
  }

  const containerStyle: React.CSSProperties = {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--ui-bg, #f8fafc)",
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
    padding: "24px 16px",
  };

  const cardStyle: React.CSSProperties = {
    background: "#fff",
    border: "1px solid var(--ui-line, #e5e7eb)",
    borderRadius: 12,
    padding: "40px 48px",
    width: "100%",
    maxWidth: 520,
    boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
  };

  const stepBarStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 0,
    marginBottom: 36,
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: "var(--ui-dim, #6b7280)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    marginBottom: 6,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--ui-line, #e5e7eb)",
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "inherit",
    color: "var(--ui-ink, #111)",
    background: "var(--ui-bg, #fff)",
    outline: "none",
    boxSizing: "border-box" as const,
  };

  const primaryBtnStyle: React.CSSProperties = {
    padding: "10px 24px",
    background: "var(--ui-accent, #3b82f6)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  };

  const secondaryBtnStyle: React.CSSProperties = {
    padding: "10px 20px",
    background: "transparent",
    color: "var(--ui-dim, #6b7280)",
    border: "1px solid var(--ui-line, #e5e7eb)",
    borderRadius: 8,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  };

  return (
    <div style={containerStyle}>
      <div style={{ marginBottom: 32, textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "var(--ui-ink, #111)", marginBottom: 4 }}>
          CXPro
        </div>
        <div style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)" }}>
          Set up your project in under 60 seconds
        </div>
      </div>

      <div style={cardStyle}>
        <div style={stepBarStyle}>
          {STEPS.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <React.Fragment key={label}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: done
                        ? "var(--ui-accent, #3b82f6)"
                        : active
                        ? "var(--ui-accent, #3b82f6)"
                        : "var(--ui-panel, #f3f4f6)",
                      border: active || done
                        ? "2px solid var(--ui-accent, #3b82f6)"
                        : "2px solid var(--ui-line, #e5e7eb)",
                      color: active || done ? "#fff" : "var(--ui-dim, #9ca3af)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      transition: "all 0.2s",
                    }}
                  >
                    {done ? "✓" : i + 1}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 11,
                      color: active
                        ? "var(--ui-accent, #3b82f6)"
                        : done
                        ? "var(--ui-ink, #374151)"
                        : "var(--ui-dim, #9ca3af)",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {label}
                  </div>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    style={{
                      height: 2,
                      flex: 1,
                      background: i < step
                        ? "var(--ui-accent, #3b82f6)"
                        : "var(--ui-line, #e5e7eb)",
                      marginBottom: 20,
                      transition: "background 0.3s",
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {step === 0 && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", color: "var(--ui-ink, #111)" }}>
              Your Organisation
            </h2>
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>Organisation name</label>
              <input
                style={inputStyle}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="e.g. Apex Hyperscale REIT"
                autoFocus
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 32 }}>
              <button style={primaryBtnStyle} onClick={handleNext}>
                Next →
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 24px", color: "var(--ui-ink, #111)" }}>
              Project Details
            </h2>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Project name</label>
              <input
                style={inputStyle}
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Alpha DC — 5MW Colo"
                autoFocus
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={labelStyle}>Substantial Completion date</label>
              <input
                style={inputStyle}
                type="date"
                value={scDate}
                onChange={(e) => setScDate(e.target.value)}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 32 }}>
              <button style={secondaryBtnStyle} onClick={handleBack}>
                ← Back
              </button>
              <button style={primaryBtnStyle} onClick={handleNext}>
                Next →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 8px", color: "var(--ui-ink, #111)" }}>
              Upload Submittal Package
            </h2>
            <p style={{ fontSize: 13, color: "var(--ui-dim, #6b7280)", margin: "0 0 24px" }}>
              Drop your submittal PDF, cut-sheets, or BOD documents here. CXPro will parse and index them automatically.
            </p>

            {!uploading ? (
              <div
                ref={dropRef}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${dragging ? "var(--ui-accent, #3b82f6)" : "var(--ui-line, #e5e7eb)"}`,
                  borderRadius: 10,
                  padding: "48px 24px",
                  textAlign: "center",
                  cursor: "pointer",
                  background: dragging ? "rgba(59,130,246,0.04)" : "var(--ui-panel, #f9fafb)",
                  transition: "border-color 0.15s, background 0.15s",
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />
                <div style={{ fontSize: 32, marginBottom: 12 }}>📄</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ui-ink, #374151)", marginBottom: 6 }}>
                  Drag & drop your submittal package
                </div>
                <div style={{ fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
                  or click to browse · PDF, XLSX, DOCX
                </div>
                <div style={{ marginTop: 20 }}>
                  <button
                    style={{
                      ...primaryBtnStyle,
                      fontSize: 13,
                      padding: "8px 20px",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      startUpload();
                    }}
                  >
                    Skip — use demo package
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  border: "2px solid var(--ui-accent, #3b82f6)",
                  borderRadius: 10,
                  padding: "36px 24px",
                  textAlign: "center",
                  background: "rgba(59,130,246,0.03)",
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 12 }}>⚙️</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ui-ink, #374151)", marginBottom: 16 }}>
                  Parsing submittal package…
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
                      height: "100%",
                      width: `${uploadProgress}%`,
                      background: "var(--ui-accent, #3b82f6)",
                      borderRadius: 3,
                      transition: "width 0.04s linear",
                    }}
                  />
                </div>
                <div style={{ marginTop: 10, fontSize: 12, color: "var(--ui-dim, #9ca3af)" }}>
                  {uploadProgress < 100 ? `${uploadProgress}% — indexing documents` : "Done! Redirecting…"}
                </div>
              </div>
            )}

            {!uploading && (
              <div style={{ display: "flex", justifyContent: "flex-start", marginTop: 24 }}>
                <button style={secondaryBtnStyle} onClick={handleBack}>
                  ← Back
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ marginTop: 24, fontSize: 11, color: "var(--ui-dim, #9ca3af)" }}>
        CXPro · Demo prototype · No data is transmitted
      </div>
    </div>
  );
}
