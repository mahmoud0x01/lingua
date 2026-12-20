import { useEffect, useRef, useState } from "react";
import { Check, Play, Pause, Volume2 } from "lucide-react";
import type {
  ExamQuestion,
  ListenQuestion,
  ListenTrack,
  MatchQuestion,
  AnswerMap,
} from "@/lib/exam/types";
import { PictureArt } from "@/components/exam/PictureArt";
import { MatchBoard } from "@/components/exam/MatchBoard";
import { cn } from "@/lib/utils";

/**
 * Renders one question and reports the candidate's answer upward.
 *
 * Answers are kept in a single map keyed by question id, which is exactly the
 * shape the scorer consumes — no transformation happens between what the
 * candidate clicked and what gets marked.
 */

function OptionButton({
  label,
  active,
  index,
  onClick,
  disabled,
}: {
  label: string;
  active: boolean;
  index: number;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "group flex w-full items-center gap-3 rounded-[14px] border px-3.5 py-3 text-left text-sm leading-[1.4] transition",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        active
          ? "border-brand bg-brand/10 font-semibold text-ink"
          : "border-ink/10 bg-white/65 text-ink/85 hover:border-ink/25 hover:bg-white",
      )}
    >
      <span
        className={cn(
          "tabular grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold",
          active ? "bg-brand text-white" : "bg-ink/8 text-ink/60 group-hover:bg-ink/12",
        )}
        aria-hidden
      >
        {String.fromCharCode(65 + index)}
      </span>
      <span className="min-w-0 flex-1">{label}</span>
      {active && <Check className="size-4 shrink-0 text-brand" aria-hidden />}
    </button>
  );
}

function Blanks({ prompt }: { prompt: string }) {
  const parts = prompt.split("___");
  if (parts.length === 1) return <>{prompt}</>;
  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < parts.length - 1 && (
            <span className="mx-1 inline-block min-w-[52px] border-b-2 border-dashed border-brand/60 align-baseline">
              &nbsp;
            </span>
          )}
        </span>
      ))}
    </>
  );
}

function AudioPlayer({ track }: { track: ListenTrack }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onEnd = () => setPlaying(false);
    const onPlay = () => {
      setPlaying(true);
      setPlayed(true);
    };
    const onPause = () => setPlaying(false);
    el.addEventListener("ended", onEnd);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    return () => {
      el.removeEventListener("ended", onEnd);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, []);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => setPlaying(false));
    else el.pause();
  };

  return (
    <div className="flex items-center gap-3 rounded-[16px] border border-ink/10 bg-white/70 p-3">
      <audio ref={ref} src={track.src} preload="auto" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Пауза: ${track.title}` : `Слушать: ${track.title}`}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-[#232323] active:scale-95"
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-[1px]" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-ink">{track.title}</p>
        <p className="truncate text-[12px] text-muted">{track.setting}</p>
      </div>
      <span className="tabular flex shrink-0 items-center gap-1 text-[11px] font-semibold text-muted">
        <Volume2 className="size-3.5" aria-hidden />
        {played ? `${track.durationSec} с` : "слушать"}
      </span>
    </div>
  );
}

function MatchBody({
  question,
  answer,
  onChange,
}: {
  question: MatchQuestion;
  answer: unknown;
  onChange: (value: Record<string, string>) => void;
}) {
  return <MatchBoard question={question} answer={answer} onChange={onChange} />;
}

export function ExamQuestionBody({
  question,
  answer,
  onChange,
  track,
}: {
  question: ExamQuestion;
  answer: AnswerMap[string] | undefined;
  onChange: (value: AnswerMap[string]) => void;
  track?: ListenTrack;
}) {
  switch (question.kind) {
    case "mistake":
      return (
        <div className="flex flex-col gap-3">
          <p className="text-[13px] text-muted">Одна часть этого предложения содержит ошибку. Нажмите на неё.</p>
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 rounded-[14px] bg-white/60 p-3.5 text-[15px] leading-[1.6]">
            {question.parts.map((part, index) => {
              const active = answer === index;
              return (
                <button
                  key={`${part}-${index}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(index)}
                  className={cn(
                    "rounded-[8px] border border-transparent px-1.5 py-0.5 transition",
                    active
                      ? "border-brand bg-brand/12 font-semibold text-ink"
                      : "text-ink/85 hover:border-ink/15 hover:bg-white",
                  )}
                >
                  {part}
                </button>
              );
            })}
          </div>
        </div>
      );

    case "match":
      return (
        <MatchBody
          question={question}
          answer={answer}
          onChange={(value) => onChange(value)}
        />
      );

    default: {
      const q: ListenQuestion | ExamQuestion = question;
      const options = "options" in q ? q.options : [];
      const isPicture = q.kind === "picture";
      return (
        <div className="flex flex-col gap-4">
          {track && <AudioPlayer track={track} />}
          {isPicture && (
            <div className="flex justify-center rounded-[18px] bg-white/60 py-4">
              <PictureArt art={q.art} className="size-[132px] text-ink" />
            </div>
          )}
          <p className="text-[17px] leading-[1.5] font-semibold tracking-[-0.01em] text-ink">
            <Blanks prompt={q.prompt} />
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {options.map((option, index) => (
              <OptionButton
                key={option}
                index={index}
                label={option}
                active={answer === index}
                onClick={() => onChange(index)}
              />
            ))}
          </div>
        </div>
      );
    }
  }
}
