"use client";

import { Waveform } from "./Waveform";

export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <Waveform active={true} className="scale-150" />
      <div className="space-y-1 text-center">
        <p className="text-sm font-mono text-white/80 tracking-widest uppercase">
          Transcribing
        </p>
        <p className="text-xs text-slate-light font-mono">
          This may take a moment for longer recordings…
        </p>
      </div>
    </div>
  );
}
