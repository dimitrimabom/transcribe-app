"use client";

import { useEffect, useRef } from "react";
import { Mic, MonitorUp, Pause, Play, Square, AlertCircle } from "lucide-react";
import { InputSource } from "@/types";
import { transcribeFile } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { useRecorder } from "@/hooks/useRecorder";
import { Waveform } from "./Waveform";
import { ModeToggle } from "./ModeToggle";

interface RecorderPanelProps {
  source: "microphone" | "tab";
}

function formatDuration(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function RecorderPanel({ source }: RecorderPanelProps) {
  const { mode, setMode, setLoading, setResult, setError, isLoading } =
    useAppStore();

  const {
    isRecording,
    isPaused,
    duration,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    cancelRecording,
    error: recorderError,
  } = useRecorder();

  const isMic = source === "microphone";
  const Icon = isMic ? Mic : MonitorUp;
  const label = isMic ? "Microphone" : "Tab Audio";

  // Show recorder errors in the global store
  useEffect(() => {
    if (recorderError) setError(recorderError);
  }, [recorderError, setError]);

  const handleStart = async () => {
    setError(null);
    try {
      await startRecording(source);
    } catch {
      // error is set via useEffect above
    }
  };

  const handleStop = async () => {
    const blob = await stopRecording();
    if (!blob) return;

    setLoading(true);
    setError(null);
    try {
      const ext = blob.type.includes("ogg") ? "ogg" : "webm";
      const result = await transcribeFile(blob, mode, undefined, `recording.${ext}`);
      setResult(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Transcription failed");
    }
  };

  const handleCancel = () => {
    cancelRecording();
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Visualizer area */}
      <div className="relative border border-slate-faint rounded-xl bg-ink-soft p-8 flex flex-col items-center justify-center gap-4 min-h-[180px] overflow-hidden">
        {/* Background pulse when recording */}
        {isRecording && !isPaused && (
          <div className="absolute inset-0 rounded-xl animate-pulse-slow"
            style={{ background: "radial-gradient(ellipse at center, rgba(200,255,0,0.04) 0%, transparent 70%)" }}
          />
        )}

        {isRecording ? (
          <>
            <Waveform active={!isPaused} className="h-8" />
            <div className="font-mono text-3xl text-white tracking-widest">
              {formatDuration(duration)}
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isPaused ? "bg-signal-amber" : "bg-signal-red animate-pulse"}`} />
              <span className="text-xs font-mono text-slate-light tracking-widest uppercase">
                {isPaused ? "Paused" : `Recording ${label}`}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl bg-slate-faint flex items-center justify-center">
              <Icon size={24} className="text-slate-light" />
            </div>
            <p className="text-sm text-slate-light text-center max-w-xs">
              {isMic
                ? "Click Record to capture audio from your microphone"
                : "Click Record, then select a browser tab with audio to share"}
            </p>
            {source === "tab" && (
              <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-signal-amber/10 border border-signal-amber/20 text-xs text-signal-amber font-mono max-w-sm">
                <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                <span>Remember to check "Share audio" in the browser dialog</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <ModeToggle mode={mode} onChange={setMode} />

        <div className="flex items-center gap-2">
          {isRecording && (
            <>
              {/* Cancel */}
              <button
                onClick={handleCancel}
                className="px-4 py-2.5 rounded-lg font-mono text-sm tracking-wide text-slate-light hover:text-signal-red hover:bg-signal-red/10 transition-all border border-slate-faint"
              >
                Cancel
              </button>

              {/* Pause / Resume */}
              <button
                onClick={isPaused ? resumeRecording : pauseRecording}
                className="w-10 h-10 rounded-lg bg-slate-faint hover:bg-slate-mid text-white flex items-center justify-center transition-all"
              >
                {isPaused ? <Play size={15} /> : <Pause size={15} />}
              </button>

              {/* Stop & Transcribe */}
              <button
                onClick={handleStop}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-acid text-ink font-mono text-sm tracking-wide font-medium hover:bg-acid-dim shadow-[0_0_16px_rgba(200,255,0,0.25)] transition-all"
              >
                <Square size={13} fill="currentColor" />
                {isLoading ? "Processing…" : "Stop & Transcribe"}
              </button>
            </>
          )}

          {!isRecording && (
            <button
              onClick={handleStart}
              disabled={isLoading}
              className={`
                flex items-center gap-2 px-6 py-2.5 rounded-lg font-mono text-sm tracking-wide font-medium
                transition-all duration-200
                ${!isLoading
                  ? "bg-acid text-ink hover:bg-acid-dim shadow-[0_0_16px_rgba(200,255,0,0.25)] hover:shadow-[0_0_24px_rgba(200,255,0,0.4)]"
                  : "bg-slate-faint text-slate-mid cursor-not-allowed"
                }
              `}
            >
              <span className="w-2 h-2 rounded-full bg-signal-red" />
              Record
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
