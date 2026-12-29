"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Stop automatically so a forgotten microphone never records for long. */
const MAX_SECONDS = 8;

/** Records a short clip. `stream` is the live microphone while recording, so a screen can draw the child's voice. */
export function useRecorder() {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Goes up on every start and when the screen closes, so a late permission is thrown away. */
  const requestRef = useRef(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  /** `onClip` gets the recording once, when it ends by `stop()` or the time limit, if the child is still here. */
  async function start(onClip: (clip: Blob) => void, maxSeconds = MAX_SECONDS) {
    const request = ++requestRef.current;
    setError(null);
    try {
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => microphone.getTracks().forEach((track) => track.stop());
      // The child left, or tapped again, while the browser was asking about the microphone.
      if (request !== requestRef.current) return release();

      const recorder = new MediaRecorder(microphone);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        release();
        recorderRef.current = null;
        setStream(null);
        const clip = new Blob(chunks, { type: recorder.mimeType });
        if (request === requestRef.current && clip.size > 0) onClip(clip);
      };
      recorderRef.current = recorder;
      recorder.start();
      setStream(microphone);
      timerRef.current = setTimeout(stop, maxSeconds * 1000);
    } catch {
      if (request === requestRef.current) setError("I can't hear you. Please allow the microphone and try again.");
    }
  }

  useEffect(() => () => {
    requestRef.current++;
    stop();
  }, [stop]);

  return { start, stop, stream, error };
}
