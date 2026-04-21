"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  Download,
  Globe,
  Clock,
  AlignLeft,
  List,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { TranscriptionResponse } from "@/types";
import { formatTime } from "@/lib/api";

interface TranscriptionViewerProps {
  result: TranscriptionResponse;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English", fr: "French", de: "German", es: "Spanish",
  it: "Italian", pt: "Portuguese", nl: "Dutch", pl: "Polish",
  ru: "Russian", zh: "Chinese", ja: "Japanese", ko: "Korean",
  ar: "Arabic", hi: "Hindi", tr: "Turkish",
};

function getLanguageName(code: string) {
  return LANGUAGE_NAMES[code] ?? code.toUpperCase();
}

export function TranscriptionViewer({ result }: TranscriptionViewerProps) {
  const [view, setView] = useState<"text" | "segments">("text");
  const [copied, setCopied] = useState(false);
  const [expandedSegments, setExpandedSegments] = useState(true);

  const displayText = result.text;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([displayText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transcription-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 animate-[fadeUp_0.4s_ease-out_forwards]">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl tracking-wide text-acid">
            TRANSCRIPTION
          </h2>
          <span className={`
            px-2 py-0.5 rounded font-mono text-[10px] tracking-widest uppercase
            ${result.mode === "clean"
              ? "bg-acid/20 text-acid border border-acid/30"
              : "bg-slate-faint text-slate-light border border-slate-faint"
            }
          `}>
            {result.mode}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-faint hover:bg-slate-mid text-slate-light hover:text-white text-xs font-mono tracking-wide transition-all"
          >
            {copied ? <Check size={12} className="text-signal-green" /> : <Copy size={12} />}
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-faint hover:bg-slate-mid text-slate-light hover:text-white text-xs font-mono tracking-wide transition-all"
          >
            <Download size={12} />
            Export
          </button>
        </div>
      </div>

      {/* Meta chips */}
      <div className="flex flex-wrap items-center gap-2">
        {result.language && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ink-muted border border-slate-faint text-xs font-mono text-slate-light">
            <Globe size={11} />
            {getLanguageName(result.language)}
            {result.language_probability !== undefined && (
              <span className="text-acid opacity-80">
                {(result.language_probability * 100).toFixed(0)}%
              </span>
            )}
          </div>
        )}
        {result.duration !== undefined && result.duration > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ink-muted border border-slate-faint text-xs font-mono text-slate-light">
            <Clock size={11} />
            {formatTime(result.duration)}
          </div>
        )}
        {result.segments.length > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ink-muted border border-slate-faint text-xs font-mono text-slate-light">
            <List size={11} />
            {result.segments.length} segments
          </div>
        )}
      </div>

      {/* View toggle */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-ink-muted border border-slate-faint w-fit">
        {(["text", "segments"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wide transition-all
              ${view === v ? "bg-slate-faint text-white" : "text-slate-mid hover:text-slate-light"}`}
          >
            {v === "text" ? <AlignLeft size={11} /> : <List size={11} />}
            {v === "text" ? "Full Text" : "Segments"}
          </button>
        ))}
      </div>

      {/* Full text view */}
      {view === "text" && (
        <div className="relative rounded-xl bg-ink-soft border border-slate-faint p-5">
          <p className="text-[15px] leading-7 text-white/90 whitespace-pre-wrap font-sans">
            {displayText || (
              <span className="text-slate-mid italic">[No speech detected]</span>
            )}
          </p>
        </div>
      )}

      {/* Segments view */}
      {view === "segments" && (
        <div className="rounded-xl bg-ink-soft border border-slate-faint overflow-hidden">
          <div
            className="flex items-center justify-between px-4 py-3 border-b border-slate-faint cursor-pointer hover:bg-slate-faint/30 transition-colors"
            onClick={() => setExpandedSegments(!expandedSegments)}
          >
            <span className="text-xs font-mono text-slate-light tracking-widest uppercase">
              {result.segments.length} Segments
            </span>
            {expandedSegments ? (
              <ChevronUp size={14} className="text-slate-mid" />
            ) : (
              <ChevronDown size={14} className="text-slate-mid" />
            )}
          </div>

          {expandedSegments && (
            <div className="divide-y divide-slate-faint/50 max-h-[480px] overflow-y-auto">
              {result.segments.map((seg, i) => (
                <div
                  key={i}
                  className="segment-item flex gap-4 px-4 py-3 hover:bg-slate-faint/20 transition-colors"
                  style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                >
                  {/* Timestamps */}
                  <div className="flex-shrink-0 text-right pt-0.5">
                    <span className="text-[10px] font-mono text-acid/70 block">
                      {formatTime(seg.start)}
                    </span>
                    <span className="text-[10px] font-mono text-slate-mid block">
                      {formatTime(seg.end)}
                    </span>
                  </div>
                  {/* Divider */}
                  <div className="w-px bg-slate-faint flex-shrink-0" />
                  {/* Text */}
                  <p className="text-sm text-white/85 leading-6">{seg.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
