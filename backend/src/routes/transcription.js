import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import { transcribe } from "../services/transcriptionService.js";
import {
  validateAudioFile,
  convertToWav,
  getAudioDuration,
  cleanupFiles,
  tempPath,
} from "../utils/audio.js";

export const transcriptionRouter = express.Router();

// Store uploads in OS temp dir with original extension preserved
const storage = multer.diskStorage({
  destination: path.join(os.tmpdir(), "whisper_uploads"),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".bin";
    cb(null, `upload_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE_MB ?? "200", 10) * 1024 * 1024 },
});

// ── POST /api/transcribe ──────────────────────────────────────────────────────

transcriptionRouter.post("/transcribe", upload.single("file"), async (req, res) => {
  const uploadedPath = req.file?.path ?? null;
  let wavPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ detail: "No audio file provided." });
    }

    // Validate
    validateAudioFile(req.file.originalname, req.file.size);

    const mode     = req.body.mode     === "clean" ? "clean" : "raw";
    const language = req.body.language || undefined;

    // Convert to WAV if needed
    wavPath = await convertToWav(uploadedPath);
    const duration = await getAudioDuration(wavPath);

    // Transcribe
    const result = await transcribe(wavPath, { language, mode });

    return res.json({ ...result, duration });

  } catch (err) {
    const status = err.status ?? 500;
    const detail = err.message ?? "Internal transcription error";
    console.error(`[transcribe] ${status} —`, detail);
    return res.status(status).json({ detail });

  } finally {
    // Always clean up temp files
    cleanupFiles(uploadedPath, wavPath !== uploadedPath ? wavPath : null);
  }
});

// ── GET /api/models ───────────────────────────────────────────────────────────

transcriptionRouter.get("/models", (_req, res) => {
  res.json({
    models: [
      { id: "Xenova/whisper-tiny",   description: "Fastest, ~39 MB"  },
      { id: "Xenova/whisper-base",   description: "Balanced, ~74 MB — default" },
      { id: "Xenova/whisper-small",  description: "Better accuracy, ~244 MB" },
      { id: "Xenova/whisper-medium", description: "High accuracy, ~769 MB" },
    ],
  });
});
