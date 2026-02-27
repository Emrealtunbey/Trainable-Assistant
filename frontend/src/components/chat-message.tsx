import { useState } from "react";
import { formatTime } from "../../utils/helpers";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  contextChunk?: string;
  attachment?: {
    name: string;
    size: number;
    status: "uploading" | "success" | "error";
  };
}

interface ChatMessageProps {
  message: Message;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const att = message.attachment;
  const [contextOpen, setContextOpen] = useState(false);

  return (
    <div className={`message-row ${isUser ? "user" : "assistant"}`}>
      {!isUser && (
        <div className="avatar bot-avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            <rect x="9" y="1" width="6" height="3" rx="1" />
            <line x1="12" y1="1" x2="12" y2="4" />
          </svg>
        </div>
      )}

      <div className="bubble-wrapper">
        {/* File attachment badge */}
        {att && (
          <div className={`attachment-badge attachment-${att.status}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <div className="attachment-info">
              <span className="attachment-name">{att.name}</span>
              <span className="attachment-meta">
                {formatBytes(att.size)} ·{" "}
                {att.status === "uploading" && "Uploading…"}
                {att.status === "success" && "Indexed ✓"}
                {att.status === "error" && "Upload failed"}
              </span>
            </div>
            {att.status === "uploading" && <div className="attachment-spinner" />}
          </div>
        )}

        <div className={`bubble ${isUser ? "bubble-user" : "bubble-bot"}`}>
          {message.content}
        </div>

        {/* Collapsible RAG context chunk */}
        {message.contextChunk && (
          <div className="context-chunk-wrapper">
            <button
              className="context-toggle"
              onClick={() => setContextOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Retrieved context
              <svg
                className={`chevron ${contextOpen ? "open" : ""}`}
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {contextOpen && (
              <pre className="context-chunk-body">{message.contextChunk}</pre>
            )}
          </div>
        )}

        <span className="timestamp">{formatTime(message.timestamp)}</span>
      </div>

      {isUser && (
        <div className="avatar user-avatar">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </div>
      )}
    </div>
  );
}