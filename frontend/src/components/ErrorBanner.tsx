"use client";

import { AlertTriangle, X } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-signal-red/10 border border-signal-red/30 animate-[fadeUp_0.3s_ease-out_forwards]">
      <AlertTriangle size={16} className="text-signal-red flex-shrink-0 mt-0.5" />
      <p className="text-sm text-white/90 flex-1 font-mono leading-5">{message}</p>
      <button
        onClick={onDismiss}
        className="text-slate-light hover:text-white transition-colors flex-shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  );
}
