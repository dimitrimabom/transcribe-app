import { create } from "zustand";
import { AppState, InputSource, TranscriptionMode, TranscriptionResponse } from "@/types";

interface AppStore extends AppState {
  setSource: (source: InputSource) => void;
  setMode: (mode: TranscriptionMode) => void;
  setViewMode: (viewMode: "text" | "segments") => void;
  setLoading: (loading: boolean) => void;
  setResult: (result: TranscriptionResponse | null) => void;
  setError: (error: string | null) => void;
  setRecordingState: (state: AppState["recordingState"]) => void;
  reset: () => void;
}

const initialState: AppState = {
  source: "upload",
  recordingState: "idle",
  result: null,
  error: null,
  isLoading: false,
  mode: "raw",
  viewMode: "text",
};

export const useAppStore = create<AppStore>((set) => ({
  ...initialState,
  setSource: (source) => set({ source, result: null, error: null }),
  setMode: (mode) => set({ mode }),
  setViewMode: (viewMode) => set({ viewMode }),
  setLoading: (isLoading) => set({ isLoading }),
  setResult: (result) => set({ result, isLoading: false, error: null }),
  setError: (error) => set({ error, isLoading: false }),
  setRecordingState: (recordingState) => set({ recordingState }),
  reset: () => set(initialState),
}));
