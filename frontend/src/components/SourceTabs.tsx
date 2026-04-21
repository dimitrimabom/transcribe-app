"use client";

import { Mic, MonitorUp, Upload } from "lucide-react";
import { InputSource } from "@/types";

interface SourceTabsProps {
  active: InputSource;
  onChange: (s: InputSource) => void;
}

const TABS: { id: InputSource; label: string; Icon: React.ElementType }[] = [
  { id: "upload", label: "Upload", Icon: Upload },
  { id: "microphone", label: "Microphone", Icon: Mic },
  { id: "tab", label: "Tab Audio", Icon: MonitorUp },
];

export function SourceTabs({ active, onChange }: SourceTabsProps) {
  return (
    <div className="flex gap-1 p-1 rounded-lg bg-ink-muted border border-slate-faint">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium
              transition-all duration-200 font-mono tracking-wide
              ${
                isActive
                  ? "bg-acid text-ink shadow-[0_0_12px_rgba(200,255,0,0.3)]"
                  : "text-slate-light hover:text-white hover:bg-slate-faint"
              }
            `}
          >
            <Icon size={14} strokeWidth={isActive ? 2.5 : 2} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
