import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A thin wrapper over the Web Speech API for the speaking section.
 *
 * The DOM typings do not include `SpeechRecognition`, so the minimal shape the
 * hook actually touches is declared here instead of reaching for `any`.
 */
interface RecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: { isFinal: boolean; length: number; [index: number]: { transcript: string } };
  };
}

interface RecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => RecognitionLike;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as Record<string, unknown>;
  const ctor = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  return typeof ctor === "function" ? (ctor as RecognitionCtor) : null;
}

function humanError(code: string | undefined): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Доступ к микрофону заблокирован. Разрешите его в браузере, чтобы записать эту часть.";
    case "no-speech":
      return "Я ничего не услышал. Попробуйте ещё раз, ближе к микрофону.";
    case "audio-capture":
      return "Микрофон не найден.";
    case "network":
      return "Распознавание потеряло соединение. Проверьте интернет и попробуйте снова.";
    default:
      return "Распознавание речи неожиданно остановилось.";
  }
}

export interface SpeechResult {
  supported: boolean;
  listening: boolean;
  /** final transcript accumulated across the session */
  transcript: string;
  /** the in-flight phrase the engine is still revising */
  interim: string;
  error: string | null;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

export function useSpeechRecognition(): SpeechResult {
  const [supported] = useState(() => getCtor() !== null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<RecognitionLike | null>(null);
  const keepAliveRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      keepAliveRef.current = false;
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (recognition) {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        try {
          recognition.abort();
        } catch {
          /* already stopped */
        }
      }
    };
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    if (keepAliveRef.current) return;
    keepAliveRef.current = true;
    setError(null);

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalChunk = "";
      let pendingChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) finalChunk += `${text} `;
        else pendingChunk += `${text} `;
      }
      if (finalChunk.trim()) {
        setTranscript((prev) => collapse(`${prev} ${finalChunk}`));
      }
      setInterim(collapse(pendingChunk));
    };

    recognition.onerror = (event) => {
      const code = event.error;
      if (code === "aborted") return;
      if (code === "no-speech") {
        // Silence is not a failure the candidate should see; the engine ends
        // and the auto-restart below picks the stream back up.
        return;
      }
      keepAliveRef.current = false;
      if (mountedRef.current) {
        setError(humanError(code));
        setListening(false);
      }
    };

    recognition.onend = () => {
      // Browsers end the stream after a few seconds of silence. While the
      // candidate still has the section open we restart it so a pause does not
      // silently truncate their answer.
      if (keepAliveRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          keepAliveRef.current = false;
        }
      }
      if (mountedRef.current) setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      keepAliveRef.current = false;
      setError(humanError(undefined));
    }
  }, []);

  const stop = useCallback(() => {
    keepAliveRef.current = false;
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        /* already stopped */
      }
    }
    if (mountedRef.current) setListening(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    setTranscript("");
    setInterim("");
    setError(null);
  }, [stop]);

  return { supported, listening, transcript, interim, error, start, stop, reset };
}

function collapse(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
