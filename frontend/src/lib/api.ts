import { TranscriptionMode, TranscriptionResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function transcribeFile(
  file: File | Blob,
  mode: TranscriptionMode,
  language?: string,
  filename?: string
): Promise<TranscriptionResponse> {
  const form = new FormData();

  if (file instanceof File) {
    form.append("file", file);
  } else {
    // Blob from recording — give it a proper filename
    form.append("file", file, filename || "recording.wav");
  }

  form.append("mode", mode);
  if (language) form.append("language", language);

  const res = await fetch(`${API_URL}/api/transcribe`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function checkHealth(): Promise<{
  status: string;
  model_loaded: boolean;
  model_size: string;
}> {
  const res = await fetch(`${API_URL}/health`);
  if (!res.ok) throw new Error("Backend unreachable");
  return res.json();
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${m}:${String(s).padStart(2, "0")}.${ms}`;
}
