"use client";

import React, { useState } from "react";

type FeedbackState = "idle" | "up" | "down" | "correcting";

export interface FeedbackThumbsProps {
  onFeedback?: (kind: "up" | "down" | "correct", correction?: string) => void;
}

export function FeedbackThumbs({ onFeedback }: FeedbackThumbsProps) {
  const [state, setState] = useState<FeedbackState>("idle");
  const [correction, setCorrection] = useState("");

  if (state === "correcting") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: "10px 12px",
          borderRadius: 8,
          background: "rgba(245,158,11,0.08)",
          border: "1px solid rgba(245,158,11,0.25)",
          fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <label style={{ fontSize: 12, fontWeight: 600, color: "#b45309" }}>
          What should the AI have said?
        </label>
        <textarea
          value={correction}
          onChange={(e) => setCorrection(e.target.value)}
          rows={3}
          placeholder="Describe the correct answer..."
          style={{
            fontSize: 13,
            padding: "6px 8px",
            borderRadius: 6,
            border: "1px solid #d1d5db",
            fontFamily: "inherit",
            resize: "vertical",
            outline: "none",
          }}
        />
        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            onClick={() => {
              onFeedback?.("correct", correction);
              setState("down");
            }}
            style={{
              padding: "4px 12px",
              borderRadius: 6,
              background: "#f59e0b",
              color: "#fff",
              fontSize: 12,
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Submit
          </button>
          <button
            type="button"
            onClick={() => setState("idle")}
            style={{
              padding: "4px 12px",
              borderRadius: 6,
              background: "none",
              color: "#6b7280",
              fontSize: 12,
              fontWeight: 500,
              border: "1px solid #d1d5db",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <span style={{ fontSize: 11, color: "#9ca3af", marginRight: 4 }}>Was this helpful?</span>
      <button
        type="button"
        onClick={() => {
          setState("up");
          onFeedback?.("up");
        }}
        title="Thumbs up"
        style={{
          background: state === "up" ? "rgba(34,197,94,0.15)" : "none",
          border: state === "up" ? "1px solid rgba(34,197,94,0.4)" : "1px solid transparent",
          borderRadius: 6,
          padding: "3px 7px",
          fontSize: 15,
          cursor: state === "up" ? "default" : "pointer",
          transition: "background 0.15s",
        }}
        disabled={state !== "idle"}
      >
        👍
      </button>
      <button
        type="button"
        onClick={() => {
          setState("down");
          onFeedback?.("down");
        }}
        title="Thumbs down"
        style={{
          background: state === "down" ? "rgba(239,68,68,0.12)" : "none",
          border: state === "down" ? "1px solid rgba(239,68,68,0.35)" : "1px solid transparent",
          borderRadius: 6,
          padding: "3px 7px",
          fontSize: 15,
          cursor: state === "down" ? "default" : "pointer",
          transition: "background 0.15s",
        }}
        disabled={state === "up"}
      >
        👎
      </button>
      {state === "idle" && (
        <button
          type="button"
          onClick={() => setState("correcting")}
          style={{
            background: "none",
            border: "1px solid transparent",
            borderRadius: 6,
            padding: "3px 8px",
            fontSize: 11,
            fontWeight: 500,
            color: "#6b7280",
            cursor: "pointer",
            textDecoration: "underline",
            textUnderlineOffset: 2,
            fontFamily: "inherit",
          }}
        >
          correct this
        </button>
      )}
    </div>
  );
}
