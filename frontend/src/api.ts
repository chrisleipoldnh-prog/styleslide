const API_URL = "http://127.0.0.1:8000";

export interface StyleProfile {
  formality: number;
  verbosity: number;
  technical_depth: number;
}

export interface GenerationResult {
  text: string;
  model: string;
  latency_ms: number;
  output_tokens: number | null;
  controlled: boolean;
  instructions: string;
}

export async function generateResponse(
  prompt: string,
  style: StyleProfile,
  controlled = true
): Promise<GenerationResult> {
  const response = await fetch(`${API_URL}/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, style, controlled }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      typeof error?.detail === "string"
        ? error.detail
        : `Request failed: ${response.status}`
    );
  }

  return response.json();
}