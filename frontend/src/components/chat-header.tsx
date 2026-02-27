interface ChatHeaderProps {
  onUploadToggle: () => void;
  uploadPanelOpen: boolean;
}

export default function ChatHeader({ onUploadToggle, uploadPanelOpen }: ChatHeaderProps) {
  return (
    <header className="chat-header">
      <div className="header-icon">🤖</div>
      <div className="header-text">
        <h1>AI Assistant</h1>
        <p>Always here to help</p>
      </div>
      <button
        className={`header-upload-btn ${uploadPanelOpen ? "active" : ""}`}
        onClick={onUploadToggle}
        aria-label="Toggle document upload panel"
        title="Upload document"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      </button>
      <div className="status-dot" title="Online" />
    </header>
  );
}