"use client";

import { Sparkles, FileText } from "lucide-react";
import { TranscriptionMode } from "@/types";

interface ModeToggleProps {
  mode: TranscriptionMode;
  onChange: (m: TranscriptionMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-light font-mono uppercase tracking-widest">
        Mode
      </span>
      <div className="flex gap-1 p-1 rounded-lg bg-ink-muted border border-slate-faint">
        <button
          onClick={() => onChange("raw")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wide transition-all duration-200
            ${mode === "raw"
              ? "bg-slate-faint text-white"
              : "text-slate-light hover:text-white"
            }`}
        >
          <FileText size={12} />
          RAW
        </button>
        <button
          onClick={() => onChange("clean")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono tracking-wide transition-all duration-200
            ${mode === "clean"
              ? "bg-acid text-ink shadow-[0_0_8px_rgba(200,255,0,0.25)]"
              : "text-slate-light hover:text-white"
            }`}
        >
          <Sparkles size={12} />
          CLEAN
        </button>
      </div>
    </div>
  );
}
