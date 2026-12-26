"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Stop automatically so a forgotten microphone never records for long. */
const MAX_RECORDING_MS = 8000;

/**
 * Records a short clip from the microphone.
 * `start(onClip)` begins recording; the clip is handed to `onClip` when recording ends, unless
 * the child has left the screen by then.
 * `stream` is the live microphone while recording, so a screen can draw the child's voice.
 */
export function useRecorder() {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Goes up on every start and when the screen closes, so a late permission is thrown away. */
  const requestRef = useRef(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  /** `onClip` is called once, when recording ends (by `stop()` or the time limit). */
  const start = useCallback(
    async (onClip: (clip: Blob | null) => void) => {
      const request = ++requestRef.current;
      setError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // The child left, or tapped again, while the browser was asking about the microphone.
        if (request !== requestRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const recorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];

        recorder.ondataavailable = (event) => chunks.push(event.data);
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          recorderRef.current = null;
          setStream(null);
          // Nobody is waiting for the answer once the child has left the screen.
          if (request !== requestRef.current) return;
          const clip = new Blob(chunks, { type: recorder.mimeType });
          onClip(clip.size > 0 ? clip : null);
        };

        recorderRef.current = recorder;
        recorder.start();
        setStream(stream);
        timerRef.current = setTimeout(stop, MAX_RECORDING_MS);
      } catch {
        if (request !== requestRef.current) return;
        setError("I can't hear you. Please allow the microphone and try again.");
        onClip(null);
      }
    },
    [stop],
  );

  useEffect(
    () => () => {
      requestRef.current++;
      stop();
    },
    [stop],
  );

  return { start, stop, stream, recording: stream !== null, error };
}
