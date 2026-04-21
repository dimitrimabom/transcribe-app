export interface TranscriptionSegment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResponse {
  text: string;
  cleaned_text?: string;
  segments: TranscriptionSegment[];
  language?: string;
  language_probability?: number;
  duration?: number;
  mode: "raw" | "clean";
}

export type TranscriptionMode = "raw" | "clean";
export type InputSource = "upload" | "microphone" | "tab";
export type RecordingState = "idle" | "recording" | "paused" | "processing";

export interface AppState {
  source: InputSource;
  recordingState: RecordingState;
  result: TranscriptionResponse | null;
  error: string | null;
  isLoading: boolean;
  mode: TranscriptionMode;
  viewMode: "text" | "segments";
}
