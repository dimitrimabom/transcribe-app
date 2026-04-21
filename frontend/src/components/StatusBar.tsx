"use client";

import { useEffect, useState } from "react";
import { checkHealth } from "@/lib/api";
import { Cpu } from "lucide-react";

export function StatusBar() {
  const [status, setStatus] = useState<{
    ok: boolean;
    modelSize?: string;
  } | null>(null);

  useEffect(() => {
    const check = async () => {
      try {
        const h = await checkHealth();
        setStatus({ ok: h.status === "ok" && h.model_loaded, modelSize: h.model_size });
      } catch {
        setStatus({ ok: false });
      }
    };
    check();
    const interval = setInterval(check, 15000);
    return () => clearInterval(interval);
  }, []);

  if (!status) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink-muted border border-slate-faint text-xs font-mono">
      <span className={`w-1.5 h-1.5 rounded-full ${status.ok ? "bg-signal-green animate-pulse" : "bg-signal-red"}`} />
      <span className="text-slate-light">
        {status.ok ? (
          <span className="flex items-center gap-1.5">
            <Cpu size={10} />
            whisper-{status.modelSize} · ready
          </span>
        ) : (
          <span className="text-signal-red">backend offline</span>
        )}
      </span>
    </div>
  );
}
