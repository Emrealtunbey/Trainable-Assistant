const BASE_URL = "http://localhost:8000";

export interface AskResponse {
  answer: string;
  "context chunk": string;
}

export async function askQuestion(text: string): Promise<AskResponse> {
  const response = await fetch(`${BASE_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userInput: text }),
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.detail ?? `/ask failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}


export interface UploadResponse {
  status: "success";
  filename: string;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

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