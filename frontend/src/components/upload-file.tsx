import { useRef, useState, type DragEvent } from "react";


type UploadStatus = "idle" | "uploading" | "success" | "error";

interface UploadPanelProps {
  onUpload: (file: File) => Promise<void>;
}

const ACCEPTED = ".txt,.md";
const MAX_MB = 20;

export default function UploadPanel({ onUpload }: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [dragging, setDragging] = useState(false);
  const [lastFile, setLastFile] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrorMsg(`File too large. Max size is ${MAX_MB} MB.`);
      setStatus("error");
      return;
    }

    setErrorMsg(null);
    setLastFile(file.name);
    setStatus("uploading");

    try {
      await onUpload(file);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
      setStatus("error");
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const reset = () => {
    setStatus("idle");
    setLastFile(null);
    setErrorMsg(null);
  };

  return (
    <div className="upload-panel">
      <p className="upload-panel-label">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        Upload a document for RAG
      </p>

      {/* Drop zone */}
      {status === "idle" && (
        <div
          className={`drop-zone ${dragging ? "dragging" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <svg className="drop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 16 12 12 8 16" />
            <line x1="12" y1="12" x2="12" y2="21" />
            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
          </svg>
          <span className="drop-text">
            <strong>Click to browse</strong> or drag & drop
          </span>
          <span className="drop-hint">{ACCEPTED.replaceAll(",", " · ")} · max {MAX_MB} MB</span>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            style={{ display: "none" }}
            onChange={onInputChange}
          />
        </div>
      )}

      {/* Uploading */}
      {status === "uploading" && (
        <div className="upload-status uploading">
          <div className="upload-spinner" />
          <span>Uploading <em>{lastFile}</em>…</span>
        </div>
      )}

      {/* Success */}
      {status === "success" && (
        <div className="upload-status success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span><em>{lastFile}</em> uploaded — ready for queries</span>
          <button className="upload-reset-btn" onClick={reset} aria-label="Upload another file">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div className="upload-status error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{errorMsg ?? "Something went wrong."}</span>
          <button className="upload-reset-btn" onClick={reset} aria-label="Try again">
            Retry
          </button>
        </div>
      )}
    </div>
  );
}