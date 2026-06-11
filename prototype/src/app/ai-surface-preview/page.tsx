"use client";

import React from "react";
import { ConfidenceChip } from "@/ai-surface/ConfidenceChip";
import { CitationChip } from "@/ai-surface/CitationChip";
import { AiProposedActionButton } from "@/ai-surface/AiProposedActionButton";
import { FeedbackThumbs } from "@/ai-surface/FeedbackThumbs";

const SAMPLE_CITATION = {
  docId: "doc-ups-cutsheet",
  page: 6,
  excerpt: "Pre-energization check: verify UPS bypass transfer completes within 20ms per CBEMA curve requirements.",
};

export default function AiSurfacePreviewPage() {
  return (
    <div
      style={{
        padding: 40,
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        color: "var(--ui-ink, #111)",
        maxWidth: 700,
        margin: "0 auto",
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 32 }}>AI Surface Primitives Preview</h1>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>ConfidenceChip</h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <ConfidenceChip level="high" />
          <ConfidenceChip level="medium" />
          <ConfidenceChip level="low" />
        </div>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>CitationChip</h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <CitationChip
            citation={SAMPLE_CITATION}
            docName="Eaton 9PX UPS Submittal Cut Sheet"
          />
          <CitationChip
            citation={{ docId: "doc-bod-5mw", page: 11 }}
            docName="Basis of Design — 5MW Enterprise Colo"
          />
        </div>
        <p style={{ fontSize: 13, color: "var(--ui-dim, #777)", marginTop: 12 }}>
          Click any CitationChip to open the fake document viewer.
        </p>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>AiProposedActionButton</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <AiProposedActionButton
            label="File deviation + RFI"
            citations={[SAMPLE_CITATION]}
            onConfirm={() => alert("Action confirmed!")}
          />
          <div style={{ fontSize: 12, color: "var(--ui-dim, #777)" }}>
            With empty citations array (renders nothing):
          </div>
          <AiProposedActionButton label="Should not render" citations={[]} />
        </div>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>FeedbackThumbs</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <FeedbackThumbs />
          <p style={{ fontSize: 12, color: "var(--ui-dim, #777)", margin: 0 }}>
            Try thumbs up, thumbs down, or &quot;correct this&quot; to see all states.
          </p>
        </div>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Combined usage (AI card example)</h2>
        <div
          style={{
            border: "1px solid rgba(99,102,241,0.3)",
            borderRadius: 10,
            padding: 16,
            background: "rgba(99,102,241,0.04)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            AI Analysis: UPS-01 bypass transfer time exceeds 20ms spec
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 12, color: "var(--ui-dim, #555)" }}>
            The measured bypass transfer time of 28ms exceeds the 20ms CBEMA limit. This is a Deviation,
            not a retest candidate, based on three similar historical cases.
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <ConfidenceChip level="high" />
            <CitationChip
              citation={SAMPLE_CITATION}
              docName="Eaton 9PX UPS Submittal Cut Sheet"
            />
            <CitationChip
              citation={{ docId: "doc-bod-5mw", page: 11 }}
              docName="Basis of Design"
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <AiProposedActionButton
              label="File deviation + RFI"
              citations={[SAMPLE_CITATION]}
            />
            <FeedbackThumbs />
          </div>
        </div>
      </section>
    </div>
  );
}
