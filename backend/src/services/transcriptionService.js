/**
 * Transcription service — Whisper via @xenova/transformers (ONNX runtime).
 * No Python required. Runs entirely in Node.js.
 */

import { pipeline, env } from "@xenova/transformers";
import path from "path";
import { fileURLToPath } from "url";

// Cache models next to the backend source so they survive npm ci
const __dirname = path.dirname(fileURLToPath(import.meta.url));
env.cacheDir = path.resolve(__dirname, "../../.model-cache");

const MODEL_ID = process.env.WHISPER_MODEL || "Xenova/whisper-base";
// Available models (all run on CPU via ONNX):
//   Xenova/whisper-tiny      ~39 MB
//   Xenova/whisper-base      ~74 MB  ← default
//   Xenova/whisper-small     ~244 MB
//   Xenova/whisper-medium    ~769 MB

/** @type {import("@xenova/transformers").AutomaticSpeechRecognitionPipeline | null} */
let transcriber = null;
let modelReady = false;

// ── Filler / hesitation patterns removed in CLEAN mode ───────────────────────
const FILLER_RE = /\b(uh+|um+|hmm+|hm+|er+|eh+|ah+|oh+|you know|i mean|basically|literally|actually|honestly)\b\s*/gi;

// ── Public API ────────────────────────────────────────────────────────────────

export async function initModel() {
  transcriber = await pipeline("automatic-speech-recognition", MODEL_ID, {
    chunk_length_s: 30,
    stride_length_s: 5,
    language: null,          // auto-detect
    task: "transcribe",
    return_timestamps: true,
  });
  modelReady = true;
}

export function getModelStatus() {
  return {
    status: modelReady ? "ok" : "loading",
    model_loaded: modelReady,
    model_id: MODEL_ID,
  };
}

/**
 * Transcribe an audio file.
 *
 * @param {string} audioPath   Absolute path to a WAV/MP3/… file
 * @param {object} opts
 * @param {string} [opts.language]  ISO-639-1 code or undefined for auto-detect
 * @param {"raw"|"clean"} [opts.mode]
 * @returns {Promise<TranscriptionResult>}
 */
export async function transcribe(audioPath, { language, mode = "raw" } = {}) {
  if (!transcriber) throw new Error("Model not loaded. Call initModel() first.");

  const output = await transcriber(audioPath, {
    language: language || null,
    return_timestamps: true,
    // Preserve fillers — do not strip them at inference time
    // (we handle cleaning in post-processing)
    no_repeat_ngram_size: 3,
  });

  // output.text  → full transcription string
  // output.chunks → [{ text, timestamp: [start, end] }]
  const rawText = output.text?.trim() ?? "";

  const segments = (output.chunks ?? []).map((c) => ({
    start: round(c.timestamp?.[0] ?? 0),
    end:   round(c.timestamp?.[1] ?? 0),
    text:  c.text?.trim() ?? "",
  }));

  const cleanedText = cleanText(rawText);
  const cleanedSegments = segments.map((s) => ({
    ...s,
    text: cleanText(s.text),
  }));

  // Detect language from model output (Xenova attaches it when available)
  const detectedLanguage = output.language ?? language ?? null;

  return {
    text:        mode === "clean" ? cleanedText : rawText,
    cleaned_text: mode === "raw"  ? cleanedText : null,
    segments:    mode === "clean" ? cleanedSegments : segments,
    language:    detectedLanguage,
    language_probability: null,   // not exposed by Xenova pipeline
    mode,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function cleanText(text) {
  return text
    .replace(FILLER_RE, "")          // remove fillers
    .replace(/\s+([,.!?])/g, "$1")   // fix space before punctuation
    .replace(/\s{2,}/g, " ")         // collapse multiple spaces
    .trim()
    .replace(/^./, (c) => c.toUpperCase()); // capitalise first char
}

function round(n) {
  return Math.round(n * 100) / 100;
}

/** @typedef {{ text: string, cleaned_text: string|null, segments: Segment[], language: string|null, language_probability: null, mode: string }} TranscriptionResult */
/** @typedef {{ start: number, end: number, text: string }} Segment */
