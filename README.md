# 🎙 Transcribe — Audio Transcription App

A production-ready audio transcription web app.  
**No Python required.** Everything runs in JavaScript / Node.js.

| Layer    | Stack |
|----------|-------|
| Backend  | Node.js · Express · `@xenova/transformers` (Whisper ONNX) |
| Frontend | Next.js · Tailwind CSS · Zustand |
| Audio    | MediaRecorder API · getDisplayMedia API |

---

## ✨ Features

- **Upload audio** — MP3, WAV, M4A, OGG, WebM, FLAC
- **Microphone recording** — capture and transcribe live
- **Tab / system audio** — capture browser tab audio via `getDisplayMedia`
- **RAW mode** — verbatim output, hesitations and fillers preserved
- **CLEAN mode** — removes filler words, fixes punctuation
- **Timestamped segments** — see when each phrase was spoken
- **Language auto-detection** — 90+ languages
- **Export to .txt**

---

## 🗂 Project Structure

```
transcribe-app/
├── backend/
│   ├── src/
│   │   ├── server.js                      # Express app entry point
│   │   ├── routes/
│   │   │   └── transcription.js           # POST /api/transcribe
│   │   ├── services/
│   │   │   └── transcriptionService.js    # Whisper via @xenova/transformers
│   │   └── utils/
│   │       └── audio.js                   # ffmpeg conversion, validation
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   └── globals.css
    │   ├── components/         # SourceTabs, UploadPanel, RecorderPanel, …
    │   ├── hooks/
    │   │   └── useRecorder.ts  # MediaRecorder + getDisplayMedia
    │   ├── lib/
    │   │   ├── api.ts          # fetch wrappers
    │   │   └── store.ts        # Zustand state
    │   └── types/index.ts
    └── package.json
```

---

## 🚀 Setup & Running

### Prerequisites

- **Node.js 18+** — https://nodejs.org
- **ffmpeg** installed on your system:
  - macOS:  `brew install ffmpeg`
  - Ubuntu: `sudo apt install ffmpeg`
  - Windows: https://ffmpeg.org/download.html → add to PATH

---

### Backend

```bash
cd transcribe-app/backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# (optional) edit WHISPER_MODEL in .env to change model size

# Start the server
npm start
# or for auto-reload during development:
npm run dev
```

The API will be available at **http://localhost:8000**

> **First run:** `@xenova/transformers` will download the Whisper ONNX weights
> (~74 MB for `whisper-base`) into `.model-cache/`. This only happens once.

#### Model size options (`WHISPER_MODEL` in `.env`):

| Model                    | Size    | Speed   | Accuracy |
|--------------------------|---------|---------|----------|
| `Xenova/whisper-tiny`    | ~39 MB  | Fastest | Lower    |
| `Xenova/whisper-base`    | ~74 MB  | Fast    | Good ✅  |
| `Xenova/whisper-small`   | ~244 MB | Medium  | Better   |
| `Xenova/whisper-medium`  | ~769 MB | Slow    | High     |

---

### Frontend

```bash
cd transcribe-app/frontend

npm install
cp .env.local.example .env.local
npm run dev
```

App available at **http://localhost:3000**

---

## 🔌 API Reference

### `POST /api/transcribe`

| Field      | Type   | Required | Description                        |
|------------|--------|----------|------------------------------------|
| `file`     | file   | ✅       | Audio file (multipart/form-data)   |
| `mode`     | string |          | `raw` (default) or `clean`         |
| `language` | string |          | ISO code (`en`, `fr`, …) or omit   |

**Response:**
```json
{
  "text": "Uh yeah so basically what I wanted to say is...",
  "cleaned_text": "What I wanted to say is...",
  "segments": [
    { "start": 0.0, "end": 2.5, "text": "Uh yeah so basically" },
    { "start": 2.5, "end": 5.1, "text": "what I wanted to say is..." }
  ],
  "language": "en",
  "language_probability": null,
  "duration": 5.1,
  "mode": "raw"
}
```

### `GET /health`
```json
{ "status": "ok", "model_loaded": true, "model_id": "Xenova/whisper-base" }
```

---

## 🔧 Example Requests

```bash
# Upload a file
curl -X POST http://localhost:8000/api/transcribe \
  -F "file=@audio.mp3" \
  -F "mode=raw"

# Clean mode with explicit language
curl -X POST http://localhost:8000/api/transcribe \
  -F "file=@audio.wav" \
  -F "mode=clean" \
  -F "language=en"
```

```js
const form = new FormData();
form.append("file", audioFile);
form.append("mode", "clean");

const res  = await fetch("http://localhost:8000/api/transcribe", { method: "POST", body: form });
const data = await res.json();
console.log(data.text);
```
