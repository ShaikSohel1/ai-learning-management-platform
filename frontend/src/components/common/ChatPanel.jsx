import React, { useState } from "react";
import { ArrowUp, ChevronRight, CheckCircle2, MessageSquare } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";

export function ChatPanel({
  title = "AI Tutor",
  subtitle,
  messages = [],
  inputValue = "",
  onInputChange,
  onSend,
  loading = false,
  suggestions = [],
  contextChips = [],
  placeholder = "Ask about courses, skills, or policies...",
  bubbleColor = "#2563eb",
  className = "",
}) {
  const [expandedTrace, setExpandedTrace] = useState({});

  const bubbleClass =
    bubbleColor === "#7c3aed" ? "bg-chat-violet" : "bg-chat-blue";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;
    onSend?.(inputValue.trim());
  };

  const toggleTrace = (idx) => {
    setExpandedTrace((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      className={`flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-hairline bg-surface ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-hairline bg-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare size={15} className="text-ink-secondary" />
          <span className="text-sm font-semibold text-ink">{title}</span>
        </div>
        {subtitle && (
          <span className="font-mono text-xs text-ink-muted">{subtitle}</span>
        )}
      </div>

      {/* Messages Stream */}
      <div className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4">
        {messages.map((msg, idx) => {
          const isUser = msg.sender === "user";
          const isTraceOpen = !!expandedTrace[idx];

          if (isUser) {
            return (
              <div key={idx} className="flex justify-end">
                <div
                  className={`max-w-[86%] rounded-xl rounded-br-sm px-3.5 py-2.5 text-[0.86rem] leading-relaxed font-normal text-white ${bubbleClass}`}
                >
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div key={idx} className="flex flex-col gap-2">
              {msg.thoughtLabel && (
                <button
                  type="button"
                  onClick={() => toggleTrace(idx)}
                  className="inline-flex cursor-pointer items-center gap-1 self-start bg-transparent p-0 text-xs font-medium text-ink-muted transition-colors hover:text-ink-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
                >
                  <span>{msg.thoughtLabel}</span>
                  <ChevronRight
                    size={13}
                    className={`transition-transform duration-150 ${
                      isTraceOpen ? "rotate-90" : ""
                    }`}
                  />
                </button>
              )}

              {isTraceOpen && msg.traceDetails && (
                <div className="whitespace-pre-wrap rounded-lg border border-hairline bg-elevated px-2.5 py-2 font-mono text-xs text-ink-secondary">
                  {msg.traceDetails}
                </div>
              )}

              <div className="text-[0.88rem] leading-relaxed text-ink">
                <MarkdownRenderer content={msg.text} />
              </div>

              {msg.chips && msg.chips.length > 0 && (
                <div className="mt-0.5 flex flex-col gap-1.5">
                  {msg.chips.map((chip, cIdx) => (
                    <div
                      key={cIdx}
                      className="inline-flex items-center gap-1.5 self-start rounded-full border border-hairline bg-elevated px-2.5 py-1 text-xs text-ink-secondary"
                    >
                      <CheckCircle2 size={12} className="shrink-0 text-emerald" />
                      <span>{chip}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            <span>Synthesizing learning response...</span>
          </div>
        )}
      </div>

      {/* Bottom Context Chips / Suggestions + Composer */}
      <div className="flex flex-col gap-2.5 border-t border-hairline bg-surface px-3.5 py-3">
        {contextChips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {contextChips.map((chip, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-elevated px-2.5 py-1 text-xs text-ink-secondary"
              >
                <CheckCircle2 size={11} className="shrink-0 text-emerald" />
                {chip}
              </span>
            ))}
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSend?.(s)}
                disabled={loading}
                className="cursor-pointer rounded-full border border-hairline bg-elevated px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-hairline-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-lg border border-hairline bg-elevated py-1.5 pr-2 pl-3 focus-within:border-hairline-hover"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange?.(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="min-w-0 flex-1 bg-transparent font-sans text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !inputValue.trim()}
            aria-label="Send prompt"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
              inputValue.trim() && !loading
                ? "cursor-pointer bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                : "cursor-not-allowed bg-hairline text-ink-muted"
            }`}
          >
            <ArrowUp size={14} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatPanel;
