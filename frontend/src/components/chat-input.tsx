import { useRef, useEffect } from "react";

interface ChatInputProps {
  input: string;
  isTyping: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
  onFileSelect: (file: File) => void;
}

const ACCEPTED = ".txt,.md";

export default function ChatInput({
  input,
  isTyping,
  onChange,
  onSend,
  onFileSelect,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
    e.target.value = "";
  };

  return (
    <div className="input-area">
      <div className="input-row">
        {/* Attach button */}
        <button
          className="attach-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={isTyping}
          aria-label="Attach file for RAG"
          title="Upload a document"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED}
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        <textarea
          ref={textareaRef}
          rows={1}
          placeholder="Type a message… (Shift+Enter for new line)"
          value={input}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        {/* Send button */}
        <button
          className="send-btn"
          onClick={onSend}
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      <p className="hint">Enter to send · Shift+Enter for new line · 📎 attach a doc</p>
    </div>
  );
}