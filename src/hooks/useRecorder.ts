"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Stop automatically so a forgotten microphone never records for long. */
const MAX_RECORDING_MS = 8000;

/**
 * Records a short clip from the microphone.
 * `start(onClip)` begins recording; the clip is handed to `onClip` when recording ends.
 */
export function useRecorder() {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  /** `onClip` is called once, when recording ends (by `stop()` or the time limit). */
  const start = useCallback(
    async (onClip: (clip: Blob | null) => void) => {
      setError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];

        recorder.ondataavailable = (event) => chunks.push(event.data);
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          recorderRef.current = null;
          setRecording(false);
          const clip = new Blob(chunks, { type: recorder.mimeType });
          onClip(clip.size > 0 ? clip : null);
        };

        recorderRef.current = recorder;
        recorder.start();
        setRecording(true);
        timerRef.current = setTimeout(stop, MAX_RECORDING_MS);
      } catch {
        setError("I can't hear you. Please allow the microphone and try again.");
        onClip(null);
      }
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { start, stop, recording, error };
}
