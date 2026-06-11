"use client";

import React, { useState } from "react";

type DrawerTab = "ai-chat" | "activity" | "comments";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export interface AiChatDrawerProps {
  entityScope?: { kind: "asset" | "checklist" | "deviation" | "document"; id: string; label: string };
  chatHistory?: ChatMessage[];
}

const DEFAULT_CHAT_HISTORY: ChatMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    content: "I can help you with this item. Ask me about specs, test history, or related deviations.",
    timestamp: "Just now",
  },
];

const ACTIVITY_ITEMS = [
  { id: "act-1", text: "Status changed to Active", actor: "Priya Sharma", time: "2h ago" },
  { id: "act-2", text: "Checklist step 3 marked Pass", actor: "Rosa Nguyen", time: "4h ago" },
  { id: "act-3", text: "AI drafted checklist", actor: "CXPro AI", time: "1d ago" },
];

const COMMENT_ITEMS = [
  {
    id: "cmt-1",
    author: "Derek Tran",
    initials: "DT",
    text: "Confirmed bypass transfer timing is within spec on second attempt.",
    time: "3h ago",
  },
  {
    id: "cmt-2",
    author: "Priya Sharma",
    initials: "PS",
    text: "Please re-run step 4 with the updated procedure from the BoD errata.",
    time: "1d ago",
  },
];

export function AiChatDrawer({ entityScope, chatHistory }: AiChatDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>("ai-chat");
  const [messages, setMessages] = useState<ChatMessage[]>(
    chatHistory ?? DEFAULT_CHAT_HISTORY
  );
  const [inputValue, setInputValue] = useState("");

  const scopeLabel = entityScope ? `${entityScope.kind}: ${entityScope.label}` : "Project";

  function handleSend() {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: "Just now",
    };
    const aiMsg: ChatMessage = {
      id: `msg-ai-${Date.now() + 1}`,
      role: "assistant",
      content: `(Demo) I received your question about ${scopeLabel}. In a live session, I'd analyze the relevant documents and test data to answer: "${trimmed}"`,
      timestamp: "Just now",
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputValue("");
  }

  const TAB_STYLE = (active: boolean): React.CSSProperties => ({
    flex: 1,
    padding: "8px 0",
    fontSize: 13,
    fontWeight: active ? 600 : 500,
    color: active ? "var(--ui-accent, #3b82f6)" : "var(--ui-dim, #6b7280)",
    background: "none",
    border: "none",
    borderBottom: active ? "2px solid var(--ui-accent, #3b82f6)" : "2px solid transparent",
    cursor: "pointer",
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
    transition: "color 0.15s, border-color 0.15s",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif",
        background: "var(--ui-surface, #fff)",
        borderLeft: "1px solid var(--ui-border, #e5e7eb)",
      }}
    >
      <div
        style={{
          padding: "12px 16px 0",
          borderBottom: "1px solid var(--ui-border, #e5e7eb)",
        }}
      >
        {entityScope && (
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--ui-dim, #9ca3af)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: 8,
            }}
          >
            {entityScope.kind} · {entityScope.label}
          </div>
        )}
        <div style={{ display: "flex" }}>
          {(["ai-chat", "activity", "comments"] as DrawerTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              style={TAB_STYLE(activeTab === tab)}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "ai-chat" ? "AI Chat" : tab === "activity" ? "Activity" : "Comments"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px" }}>
        {activeTab === "ai-chat" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                  gap: 2,
                }}
              >
                <div
                  style={{
                    maxWidth: "85%",
                    padding: "8px 12px",
                    borderRadius: msg.role === "user" ? "12px 12px 2px 12px" : "2px 12px 12px 12px",
                    background:
                      msg.role === "user"
                        ? "var(--ui-accent, #3b82f6)"
                        : "var(--ui-bg-2, #f3f4f6)",
                    color: msg.role === "user" ? "#fff" : "var(--ui-ink, #111)",
                    fontSize: 13,
                    lineHeight: 1.5,
                  }}
                >
                  {msg.content}
                </div>
                {msg.timestamp && (
                  <span style={{ fontSize: 10, color: "var(--ui-dim, #9ca3af)" }}>
                    {msg.timestamp}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === "activity" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {ACTIVITY_ITEMS.map((item, i) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  gap: 12,
                  padding: "10px 0",
                  borderBottom:
                    i < ACTIVITY_ITEMS.length - 1
                      ? "1px solid var(--ui-border, #e5e7eb)"
                      : "none",
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "var(--ui-accent, #3b82f6)",
                    flexShrink: 0,
                    marginTop: 5,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "var(--ui-ink, #111)" }}>{item.text}</div>
                  <div style={{ fontSize: 11, color: "var(--ui-dim, #6b7280)", marginTop: 2 }}>
                    {item.actor} · {item.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "comments" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {COMMENT_ITEMS.map((item, i) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  gap: 10,
                  padding: "10px 0",
                  borderBottom:
                    i < COMMENT_ITEMS.length - 1
                      ? "1px solid var(--ui-border, #e5e7eb)"
                      : "none",
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "var(--ui-accent, #3b82f6)",
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {item.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 3,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ui-ink, #111)" }}>
                      {item.author}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--ui-dim, #9ca3af)" }}>{item.time}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ui-dim, #374151)", lineHeight: 1.5 }}>
                    {item.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeTab === "ai-chat" && (
        <div
          style={{
            padding: "10px 16px 12px",
            borderTop: "1px solid var(--ui-border, #e5e7eb)",
            display: "flex",
            gap: 8,
          }}
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Ask about ${entityScope?.label ?? "this project"}…`}
            style={{
              flex: 1,
              padding: "7px 10px",
              borderRadius: 8,
              border: "1px solid var(--ui-border, #d1d5db)",
              fontSize: 13,
              fontFamily: "inherit",
              outline: "none",
              background: "var(--ui-bg, #fff)",
              color: "var(--ui-ink, #111)",
            }}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            style={{
              padding: "7px 14px",
              borderRadius: 8,
              background: inputValue.trim()
                ? "var(--ui-accent, #3b82f6)"
                : "var(--ui-border, #e5e7eb)",
              color: inputValue.trim() ? "#fff" : "var(--ui-dim, #9ca3af)",
              fontSize: 13,
              fontWeight: 600,
              border: "none",
              cursor: inputValue.trim() ? "pointer" : "default",
              fontFamily: "inherit",
              transition: "background 0.15s",
            }}
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
}
