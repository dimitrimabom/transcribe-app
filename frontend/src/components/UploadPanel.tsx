"use client";

import { useCallback, useRef, useState } from "react";
import { CloudUpload, FileAudio, X } from "lucide-react";
import { TranscriptionMode } from "@/types";
import { transcribeFile } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { ModeToggle } from "./ModeToggle";

export function UploadPanel() {
  const { mode, setMode, setLoading, setResult, setError, isLoading } =
    useAppStore();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const ACCEPTED = ".mp3,.wav,.m4a,.ogg,.webm,.flac";

  const handleFile = (f: File) => {
    setFile(f);
    setError(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const result = await transcribeFile(file, mode);
      setResult(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Transcription failed");
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !file && inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-xl p-10 text-center
          transition-all duration-200 cursor-pointer
          ${isDragging
            ? "border-acid bg-acid/5"
            : file
            ? "border-slate-faint bg-ink-soft cursor-default"
            : "border-slate-faint hover:border-slate-mid hover:bg-ink-soft"
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        {file ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-lg bg-acid/10 border border-acid/20 flex items-center justify-center flex-shrink-0">
                <FileAudio size={18} className="text-acid" />
              </div>
              <div>
                <p className="text-sm font-medium text-white truncate max-w-[260px]">
                  {file.name}
                </p>
                <p className="text-xs text-slate-light font-mono mt-0.5">
                  {formatSize(file.size)}
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
              className="w-8 h-8 rounded-lg bg-slate-faint hover:bg-signal-red/20 hover:text-signal-red text-slate-light flex items-center justify-center transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-faint flex items-center justify-center">
              <CloudUpload size={22} className="text-slate-light" />
            </div>
            <div>
              <p className="text-sm text-white font-medium">
                Drop audio file here
              </p>
              <p className="text-xs text-slate-light mt-1 font-mono">
                MP3 · WAV · M4A · OGG · WebM · FLAC
              </p>
            </div>
            <p className="text-xs text-slate-mid">or click to browse</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <ModeToggle mode={mode} onChange={setMode} />
        <button
          onClick={handleSubmit}
          disabled={!file || isLoading}
          className={`
            px-6 py-2.5 rounded-lg font-mono text-sm tracking-wide font-medium
            transition-all duration-200
            ${file && !isLoading
              ? "bg-acid text-ink hover:bg-acid-dim shadow-[0_0_16px_rgba(200,255,0,0.25)] hover:shadow-[0_0_24px_rgba(200,255,0,0.4)]"
              : "bg-slate-faint text-slate-mid cursor-not-allowed"
            }
          `}
        >
          {isLoading ? "Transcribing…" : "Transcribe →"}
        </button>
      </div>
    </div>
  );
}
