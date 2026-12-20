import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Headphones, Mic, Square } from "lucide-react";
import { drawPaper, SPEAKING_PROMPTS } from "@/lib/exam/questions";
import type { AnswerMap, ExamResult, ExamSectionId } from "@/lib/exam/types";
import { EXAM_SECTION_LABEL } from "@/lib/exam/types";
import { gradeExam } from "@/lib/exam/scorer";
import { alignedIndexes, normaliseWords } from "@/lib/exam/liveMatch";
import { useSpeechRecognition } from "@/lib/exam/useSpeech";
import { EXAM_DURATION_SEC, useCountdown } from "@/lib/exam/useCountdown";
import { ExamQuestionBody } from "@/components/exam/ExamQuestionBody";
import { ExamResultView } from "@/components/exam/ExamResultView";
import { ExamTimer } from "@/components/exam/ExamTimer";
import { Button, buttonClass } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * The public entrance test.
 *
 * It is deliberately separate from the tutor's studio: no sidebar, no stored
 * data on screen, and the only thing it writes is the finished result. The
 * candidate sees one section at a time so the length of the paper stays hidden
 * behind a progress bar rather than a wall of questions.
 */

const SECTION_ORDER: ExamSectionId[] = [
  "grammar",
  "vocabulary",
  "sentence",
  "mistake",
  "matching",
  "picture",
  "listening",
  "speaking",
];

const SECTION_BLURB: Record<ExamSectionId, string> = {
  grammar: "Выберите подходящую форму.",
  vocabulary: "Выберите слово, которое подходит по смыслу.",
  sentence: "Дополните каждое предложение лучшим вариантом.",
  mistake: "Найдите единственную часть предложения, где есть ошибка.",
  matching: "Подберите к каждой реплике наиболее естественный ответ.",
  picture: "Назовите предмет на картинке.",
  listening: "Прослушайте каждую запись и ответьте на вопросы по ней.",
  speaking: "Прочитайте короткий отрывок вслух. Мы распознаём произнесённые вами слова.",
};

type Stage = "intro" | "paper" | "result";

export function Exam() {
  const { saveExamResult } = useStore();
  const reduce = useReducedMotion();

  const [stage, setStage] = useState<Stage>("intro");
  const [name, setName] = useState("");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [promptIndex, setPromptIndex] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<ExamResult | null>(null);
  const [nameError, setNameError] = useState("");
  const [deadline, setDeadline] = useState<number | null>(null);
  const startedAt = useRef<number>(Date.now());

  // One draw per attempt: the paper is fixed for the whole sitting, and a
  // retake gets a new seed rather than the same questions in a new order.
  const [seed, setSeed] = useState(() => Date.now());
  const paper = useMemo(() => drawPaper(seed), [seed]);

  // The whole page is Russian, so the document has to say so for screen
  // readers and for the browser's own hyphenation and spell-checking.
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = "ru";
    return () => {
      document.documentElement.lang = prev;
    };
  }, []);

  const section = SECTION_ORDER[sectionIndex];
  const questions = paper.bySection[section];

  const answeredCount = useMemo(
    () => Object.keys(answers).length + (transcript.trim() ? 1 : 0),
    [answers, transcript],
  );
  const totalCount = paper.counts.questions;
  const progress = Math.round((answeredCount / totalCount) * 100);

  // The speaking transcript is the answer to the speaking section, so it is
  // kept in the same map the scorer reads.
  const setAnswer = useCallback((questionId: string, value: AnswerMap[string]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }, []);

  const start = () => {
    if (name.trim().length < 2) {
      setNameError("Сначала укажите имя.");
      return;
    }
    setNameError("");
    startedAt.current = Date.now();
    setDeadline(Date.now() + EXAM_DURATION_SEC * 1000);
    setStage("paper");
  };

  const finish = useCallback(() => {
    const graded = gradeExam({
      name,
      questions: paper.questions,
      answers,
      transcript,
      speakingPromptId: SPEAKING_PROMPTS[promptIndex]?.id,
      durationSec: (Date.now() - startedAt.current) / 1000,
    });
    setResult(graded);
    saveExamResult(graded);
    setStage("result");
  }, [answers, name, paper, promptIndex, saveExamResult, transcript]);

  const next = () => {
    if (sectionIndex < SECTION_ORDER.length - 1) {
      setSectionIndex((i) => i + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    finish();
  };

  const back = () => {
    if (sectionIndex === 0) return;
    setSectionIndex((i) => i - 1);
    window.scrollTo({ top: 0 });
  };

  const restart = () => {
    setSeed(Date.now());
    setAnswers({});
    setTranscript("");
    setPromptIndex(0);
    setSectionIndex(0);
    setResult(null);
    setStage("intro");
    startedAt.current = Date.now();
    setDeadline(null);
  };

  const countdown = useCountdown(stage === "paper" ? deadline : null);

  // `finish` changes identity with every answer, so the expiry effect reads it
  // through a ref rather than re-subscribing on each keystroke.
  const finishRef = useRef(finish);

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    if (stage !== "paper" || !countdown.expired) return;
    finishRef.current();
  }, [countdown.expired, stage]);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[880px] items-center justify-between gap-4 px-5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-ink text-[13px] font-bold text-white">
              L
            </span>
            <span className="text-[15px] font-bold tracking-[-0.01em]">Lingua</span>
          </Link>
          {stage === "paper" ? (
            <ExamTimer secondsLeft={countdown.secondsLeft} tone={countdown.tone} />
          ) : (
            <span className="text-[12px] font-semibold text-muted">Вступительный тест</span>
          )}
        </div>
      </header>

      {stage === "intro" && (
        <Intro
          name={name}
          nameError={nameError}
          questionCount={paper.counts.questions}
          trackCount={paper.counts.tracks}
          onName={setName}
          onStart={start}
          reduce={!!reduce}
        />
      )}

      {stage === "paper" && (
        <main className="mx-auto flex w-full max-w-[880px] flex-col gap-6 px-5 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-[11px] font-bold tracking-[0.16em] text-muted uppercase">
                Часть {sectionIndex + 1} из {SECTION_ORDER.length}
              </p>
              <p className="tabular text-[12px] font-semibold text-muted">{progress}% выполнено</p>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-label="Прогресс теста"
            >
              <motion.div
                className="h-full rounded-full bg-brand"
                initial={false}
                animate={{ width: `${Math.max(2, progress)}%` }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
          </div>

          <motion.section
            key={section}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            className="flex flex-col gap-5 rounded-[20px] bg-white/45 p-4 sm:p-6"
          >
            <div className="flex flex-col gap-1.5">
              <h1 className="text-[22px] font-bold tracking-[-0.02em] sm:text-[26px]">
                {EXAM_SECTION_LABEL[section]}
              </h1>
              <p className="text-[13px] text-muted">{SECTION_BLURB[section]}</p>
            </div>

            {section === "speaking" ? (
              <SpeakingSection
                promptIndex={promptIndex}
                onPrompt={setPromptIndex}
                onTranscript={setTranscript}
              />
            ) : (
              <ol className="flex flex-col gap-7">
                {questions.map((question, index) => {
                  const track =
                    question.kind === "listen"
                      ? paper.tracks.find((t) => t.id === question.track)
                      : undefined;
                  return (
                    <li key={question.id} className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <span className="tabular text-[11px] font-bold text-muted">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="h-px flex-1 bg-ink/10" aria-hidden />
                      </div>
                      <ExamQuestionBody
                        question={question}
                        answer={answers[question.id]}
                        onChange={(value) => setAnswer(question.id, value)}
                        track={track}
                      />
                    </li>
                  );
                })}
              </ol>
            )}
          </motion.section>

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              onClick={back}
              disabled={sectionIndex === 0}
              className={cn(sectionIndex === 0 && "invisible")}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Назад
            </Button>
            <Button variant="primary" onClick={next}>
              {sectionIndex === SECTION_ORDER.length - 1 ? "Узнать мой уровень" : "Продолжить"}
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </main>
      )}

      {stage === "result" && result && (
        <main>
          <ExamResultView result={result} onRestart={restart} />
        </main>
      )}
    </div>
  );
}

function Intro({
  name,
  nameError,
  questionCount,
  trackCount,
  onName,
  onStart,
  reduce,
}: {
  name: string;
  nameError: string;
  questionCount: number;
  trackCount: number;
  onName: (value: string) => void;
  onStart: () => void;
  reduce: boolean;
}) {
  const facts = [
    { icon: <Check className="size-3.5" />, text: `Вопросов: ${questionCount}` },
    {
      icon: <Headphones className="size-3.5" />,
      text: `Аудиозаписей: ${trackCount}`,
    },
    { icon: <Mic className="size-3.5" />, text: "Один устный отрывок" },
  ];
  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-col gap-7 px-5 py-12 sm:py-16">
      <motion.div
        className="flex flex-col gap-3"
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      >
        <p className="text-[11px] font-bold tracking-[0.18em] text-muted uppercase">
          Определение уровня английского
        </p>
        <h1 className="text-[clamp(28px,6vw,40px)] leading-[1.1] font-bold tracking-[-0.03em]">
          Узнайте свой уровень примерно за двадцать минут.
        </h1>
        <p className="max-w-[46ch] text-[14px] leading-[1.6] text-ink/70">
          Восемь коротких частей, оцениваемых по правилам, а не на глаз. В конце вы увидите
          уровень, который подтвердила работа, и результат по каждой части.
        </p>
      </motion.div>

      <div className="flex flex-wrap gap-2">
        {facts.map((fact) => (
          <span
            key={fact.text}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[12px] font-semibold text-ink/75"
          >
            <span className="text-brand" aria-hidden>
              {fact.icon}
            </span>
            {fact.text}
          </span>
        ))}
      </div>

      <form
        className="flex flex-col gap-3 rounded-[20px] bg-white/45 p-4 sm:p-5"
        onSubmit={(event) => {
          event.preventDefault();
          onStart();
        }}
      >
        <label htmlFor="exam-name" className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">
          Ваше имя
        </label>
        <input
          id="exam-name"
          className="field"
          placeholder="Достаточно имени"
          value={name}
          autoComplete="name"
          aria-invalid={!!nameError}
          onChange={(event) => onName(event.target.value)}
        />
        {nameError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {nameError}
          </p>
        )}
        <button type="submit" className={buttonClass("primary", "lg", "mt-1 w-full")}>
          Начать тест
          <ArrowRight className="size-4" aria-hidden />
        </button>
        <p className="text-center text-[11px] text-muted">
          Ответы не покидают это устройство. В конце вы увидите свой уровень — покажите его преподавателю.
        </p>
      </form>
    </main>
  );
}

function SpeakingSection({
  promptIndex,
  onPrompt,
  onTranscript,
}: {
  promptIndex: number;
  onPrompt: (index: number) => void;
  onTranscript: (value: string) => void;
}) {
  const speech = useSpeechRecognition();
  const prompt = SPEAKING_PROMPTS[promptIndex];
  const expected = useMemo(() => normaliseWords(prompt.text), [prompt.text]);
  const spoken = useMemo(
    () => normaliseWords(`${speech.transcript} ${speech.interim}`),
    [speech.transcript, speech.interim],
  );
  const matched = useMemo(() => alignedIndexes(expected, spoken), [expected, spoken]);

  const fullTranscript = speech.transcript;
  useEffect(() => {
    onTranscript(fullTranscript);
  }, [fullTranscript, onTranscript]);

  // Words of the passage in render order, with their original punctuation kept.
  const tokens = useMemo(() => prompt.text.split(/(\s+)/), [prompt.text]);
  let wordIndex = -1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {SPEAKING_PROMPTS.map((option, index) => (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              speech.reset();
              onPrompt(index);
            }}
            className={cn(
              "rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
              index === promptIndex
                ? "bg-ink text-white"
                : "bg-white/70 text-ink/70 hover:bg-white",
            )}
          >
            Отрывок {index + 1}
          </button>
        ))}
      </div>

      <p className="rounded-[16px] bg-white/70 p-4 text-[15px] leading-[1.75] tracking-[-0.005em] text-ink/55">
        {tokens.map((token, index) => {
          if (/^\s+$/.test(token)) return <span key={index}>{token}</span>;
          wordIndex += 1;
          const hit = matched.has(wordIndex);
          return (
            <span
              key={index}
              className={cn(
                "rounded-[4px] transition-colors duration-200",
                hit ? "bg-ok/18 text-ink" : "",
              )}
            >
              {token}
            </span>
          );
        })}
      </p>

      {speech.supported ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            {speech.listening ? (
              <button type="button" onClick={speech.stop} className={buttonClass("danger", "md")}>
                <Square className="size-3.5" aria-hidden />
                Остановить запись
              </button>
            ) : (
              <button type="button" onClick={speech.start} className={buttonClass("primary", "md")}>
                <Mic className="size-4" aria-hidden />
                {fullTranscript ? "Записать снова" : "Начать запись"}
              </button>
            )}
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-muted">
              <span
                className={cn(
                  "size-2 rounded-full",
                  speech.listening ? "animate-pulse bg-danger" : "bg-ink/20",
                )}
                aria-hidden
              />
              {speech.listening ? "Слушаю…" : fullTranscript ? "Записано" : "Готово"}
            </span>
          </div>
          {speech.error && (
            <p role="alert" className="text-[12px] font-medium text-danger">
              {speech.error}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor="exam-typed-speech" className="text-[12px] font-semibold text-ink/75">
            Ваш браузер не распознаёт речь — введите отрывок текстом.
          </label>
          <textarea
            id="exam-typed-speech"
            className="field"
            rows={4}
            placeholder="Введите отрывок так, как прочитали бы его вслух…"
            value={fullTranscript}
            onChange={(event) => onTranscript(event.target.value)}
          />
        </div>
      )}

      {fullTranscript && (
        <p className="text-[12px] text-muted">
          Распознано: <span className="font-semibold text-ink/70">{fullTranscript}</span>
        </p>
      )}
    </div>
  );
}
