const BASE_URL = "http://localhost:8000"; // ← change to your API base URL

// ── /ask ─────────────────────────────────────────────────────────────────────
// Backend schema: schemas.userInput  →  { userInput: string }
// Backend response:                  →  { answer: string, "context chunk": string }
export interface AskResponse {
  answer: string;
  "context chunk": string;
}

export async function askQuestion(text: string): Promise<AskResponse> {
  const response = await fetch(`${BASE_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userInput: text }), // matches schemas.userInput field
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.detail ?? `/ask failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// ── /upload ───────────────────────────────────────────────────────────────────
// Backend accepts:  multipart/form-data  field name "file"
// Backend allows:   .txt and .md only (validated by isValidFile)
// Backend returns:  { status: "success", filename: string }
export interface UploadResponse {
  status: "success";
  filename: string;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file); // field name must be "file" to match UploadFile param

  const response = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.detail ?? `/upload failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}