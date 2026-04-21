"use client";

interface WaveformProps {
  active?: boolean;
  className?: string;
}

export function Waveform({ active = true, className = "" }: WaveformProps) {
  if (!active) return null;
  return (
    <div className={`flex items-end gap-[3px] ${className}`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <span key={i} className="waveform-bar" />
      ))}
    </div>
  );
}
