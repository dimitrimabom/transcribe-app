import { useCallback, useRef, useState } from "react";

export type RecorderSource = "microphone" | "tab";

interface UseRecorderReturn {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  startRecording: (source: RecorderSource) => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  cancelRecording: () => void;
  error: string | null;
}

export function useRecorder(): UseRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resolveRef = useRef<((blob: Blob | null) => void) | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    setDuration(0);
    timerRef.current = setInterval(() => {
      setDuration((d) => d + 1);
    }, 1000);
  };

  const startRecording = useCallback(async (source: RecorderSource) => {
    setError(null);
    chunksRef.current = [];

    try {
      let stream: MediaStream;

      if (source === "microphone") {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 16000,
          },
        });
      } else {
        // Tab / system audio via getDisplayMedia
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          audio: true,
          video: true, // required by some browsers even if we don't need it
        });

        // Extract only audio tracks
        const audioTracks = displayStream.getAudioTracks();
        if (audioTracks.length === 0) {
          // Stop any video tracks we got
          displayStream.getTracks().forEach((t) => t.stop());
          throw new Error(
            "No audio track found. Make sure to check 'Share audio' when selecting the tab."
          );
        }

        // Stop video tracks — we only want audio
        displayStream.getVideoTracks().forEach((t) => t.stop());
        stream = new MediaStream(audioTracks);
      }

      streamRef.current = stream;

      // Pick a supported MIME type
      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mimeType || "audio/webm",
        });
        if (resolveRef.current) {
          resolveRef.current(blob);
          resolveRef.current = null;
        }
        // Clean up stream
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000); // collect chunks every 1s
      setIsRecording(true);
      setIsPaused(false);
      startTimer();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to access audio";
      setError(message);
      throw err;
    }
  }, []);

  const stopRecording = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === "inactive") {
        resolve(null);
        return;
      }
      resolveRef.current = resolve;
      recorder.stop();
      clearTimer();
      setIsRecording(false);
      setIsPaused(false);
    });
  }, []);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      clearTimer();
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    }
  }, []);

  const cancelRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      resolveRef.current = null;
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    chunksRef.current = [];
    clearTimer();
    setIsRecording(false);
    setIsPaused(false);
    setDuration(0);
  }, []);

  return {
    isRecording,
    isPaused,
    duration,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    cancelRecording,
    error,
  };
}

function getSupportedMimeType(): string | null {
  const types = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return null;
}
