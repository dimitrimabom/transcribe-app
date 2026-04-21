"use client";

import { useAppStore } from "@/lib/store";
import { SourceTabs } from "@/components/SourceTabs";
import { UploadPanel } from "@/components/UploadPanel";
import { RecorderPanel } from "@/components/RecorderPanel";
import { TranscriptionViewer } from "@/components/TranscriptionViewer";
import { LoadingState } from "@/components/LoadingState";
import { ErrorBanner } from "@/components/ErrorBanner";
import { StatusBar } from "@/components/StatusBar";
import { RotateCcw } from "lucide-react";

export default function Home() {
  const { source, setSource, result, error, isLoading, setError, reset } =
    useAppStore();

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-faint/50 bg-ink/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="w-7 h-7 rounded-lg bg-acid flex items-center justify-center">
              <span className="font-display text-ink text-sm leading-none">T</span>
            </div>
            <span className="font-display text-xl tracking-widest text-white">
              TRANSCRIBE
            </span>
          </div>
          <StatusBar />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10 space-y-8">
        {/* Hero line */}
        <div className="space-y-1">
          <h1 className="font-display text-5xl tracking-widest text-white leading-none">
            AUDIO TO TEXT
          </h1>
          <p className="text-slate-light text-sm font-mono">
            Powered by faster-whisper · Upload, record, or capture tab audio
          </p>
        </div>

        {/* Input card */}
        <div className="rounded-2xl bg-ink-soft border border-slate-faint p-6 space-y-6">
          {/* Source selector */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <SourceTabs active={source} onChange={setSource} />
            {result && (
              <button
                onClick={reset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-light hover:text-white hover:bg-slate-faint text-xs font-mono tracking-wide transition-all border border-slate-faint"
              >
                <RotateCcw size={11} />
                Reset
              </button>
            )}
          </div>

          {/* Panel */}
          {source === "upload" && <UploadPanel />}
          {source === "microphone" && <RecorderPanel source="microphone" />}
          {source === "tab" && <RecorderPanel source="tab" />}
        </div>

        {/* Error */}
        {error && (
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        )}

        {/* Loading */}
        {isLoading && (
          <div className="rounded-2xl bg-ink-soft border border-slate-faint p-6">
            <LoadingState />
          </div>
        )}

        {/* Result */}
        {result && !isLoading && (
          <div className="rounded-2xl bg-ink-soft border border-slate-faint p-6">
            <TranscriptionViewer result={result} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-faint/30 py-6">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-between text-xs font-mono text-slate-mid">
          <span>TRANSCRIBE · faster-whisper</span>
          <span>mp3 · wav · m4a · ogg · webm · flac</span>
        </div>
      </footer>
    </div>
  );
}
