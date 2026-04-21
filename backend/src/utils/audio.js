import ffmpeg from "fluent-ffmpeg";
import path from "path";
import os from "os";
import fs from "fs";
import crypto from "crypto";

const TEMP_DIR = path.join(os.tmpdir(), "whisper_uploads");
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

const MAX_MB = parseInt(process.env.MAX_FILE_SIZE_MB ?? "200", 10);
const ALLOWED_EXTS = new Set([".mp3", ".wav", ".m4a", ".ogg", ".webm", ".flac", ".mp4"]);

// ── Validation ────────────────────────────────────────────────────────────────

export function validateAudioFile(originalName, sizeBytes) {
  const ext = path.extname(originalName).toLowerCase();
  if (!ALLOWED_EXTS.has(ext)) {
    throw Object.assign(new Error(`Unsupported file type: ${ext}. Allowed: ${[...ALLOWED_EXTS].join(", ")}`), { status: 400 });
  }
  if (sizeBytes > MAX_MB * 1024 * 1024) {
    throw Object.assign(new Error(`File too large (${(sizeBytes / 1e6).toFixed(1)} MB). Max: ${MAX_MB} MB`), { status: 400 });
  }
}

// ── Temp file helpers ─────────────────────────────────────────────────────────

export function tempPath(ext = ".wav") {
  return path.join(TEMP_DIR, `${crypto.randomBytes(16).toString("hex")}${ext}`);
}

export function cleanupFiles(...files) {
  for (const f of files) {
    if (f && fs.existsSync(f)) {
      try { fs.unlinkSync(f); } catch { /* best-effort */ }
    }
  }
}

// ── FFmpeg conversion ─────────────────────────────────────────────────────────

/**
 * Convert any audio file to 16 kHz mono PCM WAV.
 * Returns the output path (may equal inputPath if already .wav).
 * @param {string} inputPath
 * @returns {Promise<string>}
 */
export function convertToWav(inputPath) {
  const ext = path.extname(inputPath).toLowerCase();
  if (ext === ".wav") return Promise.resolve(inputPath);

  const outputPath = tempPath(".wav");

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .audioFrequency(16000)
      .audioChannels(1)
      .audioCodec("pcm_s16le")
      .format("wav")
      .on("end", () => resolve(outputPath))
      .on("error", (err) => {
        cleanupFiles(outputPath);
        // If ffmpeg fails, return original — Whisper can handle many formats
        console.warn("ffmpeg conversion failed, using original:", err.message);
        resolve(inputPath);
      })
      .save(outputPath);
  });
}

/**
 * Get audio duration in seconds via ffprobe.
 * @param {string} filePath
 * @returns {Promise<number>}
 */
export function getAudioDuration(filePath) {
  return new Promise((resolve) => {
    ffmpeg.ffprobe(filePath, (err, meta) => {
      if (err) return resolve(0);
      resolve(Math.round((meta?.format?.duration ?? 0) * 100) / 100);
    });
  });
}
