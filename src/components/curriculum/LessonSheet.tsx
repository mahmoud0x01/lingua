import { useId } from "react";
import { BookOpen, MessageSquareQuote, PenLine, Radio, Target, Volume2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { CEFR_META } from "@/lib/labels";
import type { CEFRLevel } from "@/types";
import type { Exercise, TrialLesson, WorkedExample } from "@/lib/curriculum/types";

/**
 * The tutor's on-screen sheet: the whole trial lesson, readable while the
 * screen is shared.
 *
 * This is deliberately the *tutor* view, so exercise answers and the production
 * model answer are present — but each one is collapsed behind a disclosure,
 * because the screen is shared with the student. Printing an answer beside its
 * own prompt ends the exercise before the student attempts it. The student's
 * own copies are built separately by `buildStudentLessonDocument` and
 * `buildHomeworkDocument`; the builders only print learner-authored fields, so
 * tutor voice cannot leak into the handout.
 *
 * Typography is a closed scale — 13 (signposts), 15 (body), 16 (spoken),
 * 17 (stage names), 22 (titles) — because this page is read at arm's length
 * on a shared screen, not leaned into like a document.
 *
 * Everything here is derived from the lesson object; nothing is invented at
 * render time and nothing is fetched.
 */
export function LessonSheet({ lesson, level }: { lesson: TrialLesson; level: CEFRLevel }) {
  const meta = CEFR_META[level];
  // An empty stage list must read as 0 min, not NaN.
  const totalMinutes = lesson.stages.reduce((sum, stage) => sum + stage.minutes, 0) || 0;

  return (
    <div className="flex flex-col gap-5 lg:gap-7">
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-[12px] text-[15px] font-bold"
              style={{ backgroundColor: meta.bg, color: meta.ink }}
              aria-hidden="true"
            >
              {level}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] leading-snug font-semibold text-ink/60">
                {meta.name} · trial lesson
              </p>
              <h2 className="mt-1 text-[22px] leading-tight font-semibold text-ink">
                {lesson.title}
              </h2>
              <p className="mt-1.5 max-w-[68ch] text-[15px] leading-relaxed text-ink/75">
                {lesson.promise}
              </p>
              {lesson.objective && (
                <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-ink/80">
                  <span className="font-semibold text-ink/55">By the end: </span>
                  {lesson.objective}
                </p>
              )}
            </div>
          </div>
          <p className="shrink-0 text-[13px] text-ink/45 tabular">
            {lesson.durationMin} min · {lesson.vocab.length} words ·{" "}
            {lesson.exercises.length} exercises
          </p>
        </div>

        <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[13px] leading-snug font-semibold text-ink/60">
            <Target className="size-3.5" aria-hidden="true" />
            What this level means in practice
          </p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{lesson.focus}</p>
        </div>
      </Card>

      <Section
        id="playbook"
        title="Playbook"
        note="the call, as a script"
        icon={<Radio className="size-3.5" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-2.5">
          <div className="rounded-[12px] border border-brand/25 bg-[#e65f2b0f] px-3.5 py-3">
            <p className="text-[13px] leading-snug font-bold tracking-wide text-brand uppercase">
              Opening — say this first
            </p>
            <p className="mt-1 text-[16px] leading-relaxed text-ink/90">
              &ldquo;{lesson.playbook.opening}&rdquo;
            </p>
          </div>

          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-3">
            <p className="text-[13px] leading-snug font-bold tracking-wide text-ink/50 uppercase">
              Correction policy
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/80">
              {lesson.playbook.correction}
            </p>
          </div>

          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-3">
            <p className="text-[13px] leading-snug font-bold tracking-wide text-ink/50 uppercase">
              On screen before you start
            </p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {lesson.playbook.onScreen.map((item) => (
                <li key={item} className="flex gap-2 text-[15px] leading-relaxed text-ink/75">
                  <span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-ink/30" />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-3">
            <p className="text-[13px] leading-snug font-bold tracking-wide text-ink/50 uppercase">
              Closing — before you hang up
            </p>
            <p className="mt-1 text-[16px] leading-relaxed text-ink/90">
              &ldquo;{lesson.playbook.closing}&rdquo;
            </p>
          </div>
        </div>
      </Section>

      <Section id="stages" title="Stages" note={`${lesson.stages.length} phases · ${totalMinutes} min`}>
        <ol className="flex flex-col gap-3">
          {lesson.stages.map((stage, index) => (
            <li
              key={`${stage.name}-${index}`}
              className="min-w-0 rounded-[12px] border border-ink/8 bg-white/55 p-4"
            >
              {/* The heading row doubles as the summary line: number, name,
                  minutes. A tutor mid-call scans down for the card they are on
                  and needs to find it without reading the body. */}
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex min-w-0 items-baseline gap-2.5">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 translate-y-[1px] place-items-center rounded-[8px] bg-brand text-[15px] font-bold text-white tabular"
                  >
                    {index + 1}
                  </span>
                  <h4 className="min-w-0 text-[17px] leading-snug font-semibold text-ink">
                    {stage.name}
                  </h4>
                </div>
                <span className="shrink-0 text-[13px] leading-snug font-semibold text-brand tabular">
                  {stage.minutes} min
                </span>
              </div>

              {stage.objective && (
                <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-ink/60">
                  {stage.objective}
                </p>
              )}

              {/* The speakable layer is the reason this screen exists, so it
                  leads and carries the most weight in the card. */}
              <div className="mt-3">
                <Label tone="brand">Say</Label>
                <blockquote className="mt-1.5 rounded-r-[8px] border-l-[3px] border-brand bg-[#e65f2b14] px-3.5 py-2.5 text-[16px] leading-relaxed text-ink">
                  &ldquo;{stage.script.say}&rdquo;
                </blockquote>
              </div>

              {/* The teaching itself. These points are what makes the stage a
                  lesson rather than an activity, and they are the part a tutor
                  runs out of time to invent live. */}
              <div className="mt-3.5">
                <Label>Explain</Label>
                <ol className="mt-1.5 flex flex-col gap-1.5">
                  {stage.script.explain.map((point, pointIndex) => (
                    <li
                      key={`${stage.name}-point-${pointIndex}`}
                      className="flex min-w-0 gap-2 text-[15px] leading-relaxed text-ink/85"
                    >
                      <span className="shrink-0 font-semibold text-brand tabular">
                        {pointIndex + 1}.
                      </span>
                      <span className="min-w-0 break-words">{point}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-3.5">
                <div className="flex items-center gap-1.5">
                  {/* The one line the tutor must not skip, so it gets a mark
                      of its own rather than another grey label. */}
                  <span
                    aria-hidden="true"
                    className="grid size-5 shrink-0 place-items-center rounded-full bg-brand/10 text-[13px] leading-none font-bold text-brand"
                  >
                    ?
                  </span>
                  <Label tone="brand">Ask</Label>
                </div>
                <p className="mt-1 text-[15px] leading-relaxed text-ink">
                  &ldquo;{stage.script.ask}&rdquo;
                </p>
              </div>

              <div className="mt-3 rounded-[10px] bg-[#dfa51014] px-3.5 py-2.5">
                <Label tone="warn">If stuck</Label>
                <p className="mt-1 text-[15px] leading-relaxed text-ink/85">
                  &ldquo;{stage.script.ifStuck}&rdquo;
                </p>
              </div>

              {/* The drill that proves the stage landed. Prompt is open; the
                  key is collapsed, because this screen is shared with the
                  student and a visible answer key ends the exercise. */}
              <div className="mt-3 rounded-[10px] bg-[#1a932e0d] px-3.5 py-2.5">
                <Label tone="ok">Practice</Label>
                <p className="mt-1 text-[15px] leading-relaxed text-ink/70">
                  {stage.script.practice.instruction}
                </p>
                {stage.script.practice.example && (
                  <WorkedExampleNote example={stage.script.practice.example} />
                )}
                <ol className="mt-2 flex flex-col gap-1">
                  {stage.script.practice.items.map((item, itemIndex) => (
                    <li
                      key={`${stage.name}-item-${itemIndex}`}
                      className="min-w-0 break-words text-[15px] leading-relaxed text-ink/85"
                    >
                      <span className="mr-1.5 font-semibold text-ink/40 tabular">{itemIndex + 1}.</span>
                      <RichText text={item} />
                    </li>
                  ))}
                </ol>
                <details className="group mt-2">
                  <summary className="cursor-pointer list-none text-[13px] leading-snug font-semibold text-ok/80 select-none hover:text-ok">
                    Show answer key
                  </summary>
                  <ol className="mt-1.5 flex flex-col gap-1">
                    {stage.script.practice.answers.map((answer, answerIndex) => (
                      <li
                        key={`${stage.name}-answer-${answerIndex}`}
                        className="min-w-0 break-words text-[15px] leading-relaxed text-ink/60"
                      >
                        <span className="mr-1.5 text-ink/30 tabular">{answerIndex + 1}.</span>
                        {answer}
                      </li>
                    ))}
                  </ol>
                </details>
              </div>

              {stage.studentTask && (
                <p className="mt-3 border-l-2 border-ink/12 pl-3 text-[15px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink/55">Student task: </span>
                  {stage.studentTask}
                </p>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section id="grammar" title="Grammar" note={lesson.grammar.name}>
        <p className="text-[15px] leading-relaxed text-ink/85">{lesson.grammar.rule}</p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {lesson.grammar.examples.map((example, index) => (
            <li
              key={`${example.correct}-${index}`}
              className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5"
            >
              <p className="flex items-start gap-2 text-[15px] leading-relaxed font-semibold text-ink">
                <span
                  className="mt-[8px] size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: "#1a932e" }}
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">
                  <span className="sr-only">Correct: </span>
                  {example.correct}
                </span>
              </p>
              {example.wrong && (
                <p className="mt-1 flex items-start gap-2 text-[15px] leading-relaxed text-muted">
                  <span
                    className="mt-[8px] size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: "#ee201c" }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">
                    <span className="sr-only">Wrong: </span>
                    <span className="line-through decoration-[#ee201c99]">{example.wrong}</span>
                  </span>
                </p>
              )}
              <p className="mt-1 text-[15px] leading-relaxed text-ink/50">{example.note}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="vocab" title="Vocabulary" note={`${lesson.vocab.length} items`}>
        <ul className="grid gap-2.5 md:grid-cols-2">
          {lesson.vocab.map((item) => (
            <li
              key={item.en}
              className="min-w-0 break-words rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5"
            >
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[15px] font-semibold text-ink">{item.en}</span>
                <span className="text-[15px] text-muted">{item.translation}</span>
              </p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink/60">{item.example}</p>
            </li>
          ))}
        </ul>
      </Section>

      {lesson.pronunciation && (
        <Section
          id="pronunciation"
          title="Pronunciation"
          note={lesson.pronunciation.name}
          icon={<Volume2 className="size-3.5" aria-hidden="true" />}
        >
          <p className="text-[15px] leading-relaxed text-ink/85">
            {lesson.pronunciation.guidance}
          </p>
          <ul className="mt-3 grid gap-2.5 md:grid-cols-2">
            {lesson.pronunciation.contrasts.map((contrast, index) => (
              <li
                key={`${contrast.target}-${contrast.contrast}-${index}`}
                className="min-w-0 break-words rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5"
              >
                <p className="text-[15px] leading-relaxed font-semibold text-ink">
                  {contrast.target}
                  <span className="mx-1.5 font-normal text-ink/35">vs</span>
                  {contrast.contrast}
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{contrast.note}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section
        id="dialogue"
        title="Dialogue"
        note={lesson.dialogue.setting}
        icon={<MessageSquareQuote className="size-3.5" aria-hidden="true" />}
      >
        <ul className="flex flex-col gap-2">
          {lesson.dialogue.lines.map((line, index) => (
            <li key={`${line.speaker}-${index}`} className="flex gap-2.5 text-[15px] leading-relaxed">
              <span className="w-[84px] shrink-0 text-right font-semibold text-ink/60">
                {line.speaker}
              </span>
              <span
                className={
                  line.speaker === "You" ? "min-w-0 break-words text-brand" : "min-w-0 break-words text-ink/85"
                }
              >
                {line.text}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="exercises"
        title="Exercises"
        note="answers behind a disclosure, so nothing is on screen before the attempt"
        icon={<BookOpen className="size-3.5" aria-hidden="true" />}
      >
        <ol className="flex flex-col gap-3">
          {lesson.exercises.map((exercise, index) => (
            <ExerciseRow key={`${exercise.kind}-${index}`} exercise={exercise} index={index} />
          ))}
        </ol>
      </Section>

      <Section
        id="production"
        title="Production"
        note="what the student says unaided"
        icon={<PenLine className="size-3.5" aria-hidden="true" />}
      >
        <p className="text-[15px] leading-relaxed text-ink/85">{lesson.production.instruction}</p>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {lesson.production.requirements.map((requirement) => (
            <li
              key={requirement}
              className="rounded-[20px] bg-[#0606060f] px-2.5 py-1 text-[15px] leading-snug text-ink/70"
            >
              {requirement}
            </li>
          ))}
        </ul>
        <details className="group mt-3 rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5">
          <summary className="cursor-pointer list-none text-[13px] leading-snug font-semibold text-ink/50 select-none hover:text-ink/70">
            Model answer — open after the student has spoken
          </summary>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">
            <RichText text={lesson.production.model} />
          </p>
        </details>
      </Section>

      <Section id="wrap-up" title="Wrap-up" note="close the call">
        <div className="grid gap-2.5 md:grid-cols-2">
          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5">
            <p className="text-[13px] leading-snug font-semibold text-ink/50">
              By the end, the student can
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{lesson.wrapUp.achieved}</p>
          </div>
          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5">
            <p className="text-[13px] leading-snug font-semibold text-ink/50">Next step</p>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{lesson.wrapUp.nextStep}</p>
          </div>
        </div>
        <div className="mt-2.5 rounded-[12px] border border-dashed border-ink/12 px-3.5 py-2.5">
          <p className="text-[13px] leading-snug font-semibold text-ink/50">Watch for next time</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {lesson.wrapUp.watchFor.map((item) => (
              <li key={item} className="flex gap-2 text-[15px] leading-relaxed text-muted">
                <span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-ink/25" />
                <span className="min-w-0 break-words">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        {lesson.wrapUp.selfCheck && lesson.wrapUp.selfCheck.length > 0 && (
          <div className="mt-2.5 rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5">
            <p className="text-[13px] leading-snug font-semibold text-ink/50">Check yourself</p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {lesson.wrapUp.selfCheck.map((question) => (
                <li key={question} className="flex gap-2 text-[15px] leading-relaxed text-ink/80">
                  <span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-ink/25" />
                  <span className="min-w-0 break-words">{question}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>
    </div>
  );
}

const LABEL_TONE = {
  brand: "text-brand",
  ok: "text-ok",
  warn: "text-warn",
  muted: "text-ink/45",
} as const;

/** All-caps signposts, not reading text — the only place 13px is allowed. */
function Label({
  tone = "muted",
  children,
}: {
  tone?: keyof typeof LABEL_TONE;
  children: React.ReactNode;
}) {
  return (
    <p className={`text-[13px] leading-snug font-bold tracking-wide uppercase ${LABEL_TONE[tone]}`}>
      {children}
    </p>
  );
}

function Section({
  id,
  title,
  note,
  icon,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  // Prefixed rather than a bare `lesson-${id}`: if the sheet ever renders twice
  // on one page, bare ids would duplicate and `aria-labelledby` would resolve
  // to whichever copy came first.
  const headingId = `${useId()}-${id}`;
  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[14px] border border-ink/8 bg-white/35 p-4"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        {/* The `.section-title` utility is 16px and shared by eleven other
            pages, so this sheet overrides it locally instead of changing it. */}
        <h3
          id={headingId}
          className="flex items-center gap-1.5 text-[22px] leading-snug font-semibold text-ink"
        >
          {icon}
          {title}
        </h3>
        {note && <p className="text-[13px] leading-snug text-ink/45">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Answer({ label = "Answer", children }: { label?: string; children: React.ReactNode }) {
  // Collapsed, for the same reason the practice key is: this screen is shared
  // with the student. An answer printed beside its own prompt ends the exercise
  // before the student has attempted it, so the tutor opens it when they want
  // it and not before.
  return (
    <details className="group mt-2">
      <summary className="inline-flex cursor-pointer list-none items-baseline gap-1.5 rounded-[8px] bg-[#1a932e0f] px-2.5 py-1 text-[13px] leading-snug font-bold tracking-wide text-ok uppercase select-none hover:bg-[#1a932e1a]">
        Show {label.toLowerCase()}
      </summary>
      <p className="mt-1.5 inline-block rounded-[8px] bg-[#1a932e1a] px-2.5 py-1 text-[15px] leading-snug font-semibold text-ink">
        {children}
      </p>
    </details>
  );
}

/**
 * Authored strings mark the phrase a task asks the learner to find with
 * `**phrase**` (the time marker, the bold claim, the focused phrase). Render
 * those runs as `<strong>` instead of printing the markers; the PDF renderer
 * parses the same markup into Roboto's bold weight.
 */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={`${part}-${index}`} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      })}
    </>
  );
}

function WorkedExampleNote({ example }: { example: WorkedExample }) {
  return (
    <div className="mt-2 rounded-[8px] border border-ink/8 bg-white/65 px-3 py-2 text-[15px] leading-relaxed">
      <p className="text-ink/75">
        <span className="font-semibold text-ink/50">Example: </span>
        <RichText text={example.item} />
      </p>
      <p className="mt-0.5 text-ok">
        <span className="font-semibold">Answer: </span>
        <RichText text={example.answer} />
      </p>
      <p className="mt-0.5 text-ink/55">
        <RichText text={example.why} />
      </p>
    </div>
  );
}

function ExerciseRow({ exercise, index }: { exercise: Exercise; index: number }) {
  return (
    <li className="min-w-0 rounded-[12px] border border-ink/8 bg-white/55 px-3.5 py-2.5">
      <p className="text-[15px] leading-relaxed text-ink/85">
        <span className="mr-2 font-bold text-ink/40 tabular">{index + 1}</span>
        <RichText text={exercise.prompt} />
      </p>
      {exercise.example && <WorkedExampleNote example={exercise.example} />}

      {exercise.kind === "gap" && (
        <>
          {exercise.hint && <p className="mt-1 text-[15px] leading-relaxed text-muted">Hint: {exercise.hint}</p>}
          <Answer>{exercise.answer}</Answer>
        </>
      )}

      {exercise.kind === "choice" && (
        <ul className="mt-2 flex flex-col gap-1">
          {exercise.options.map((option, optionIndex) => (
            <li
              key={`${option}-${optionIndex}`}
              className="flex min-w-0 items-baseline gap-2 rounded-[8px] px-2 py-0.5 text-[15px] leading-relaxed text-ink/75"
            >
              <span className="text-[13px] leading-snug font-bold text-ink/35 tabular">
                {String.fromCharCode(97 + optionIndex)})
              </span>
              <span className="min-w-0 break-words">
                <RichText text={option} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {exercise.kind === "choice" && <Answer>{exercise.options[exercise.answer] ?? ""}</Answer>}

      {exercise.kind === "match" && (
        <>
          {/* The pairs are the answer, so they are not printed here. Left and
              right are drawn as two separate banks; the right one is reversed
              so reading across a row does not hand back the pairing. */}
          <div className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
            <ul className="flex flex-col gap-1.5">
              {exercise.pairs.map((pair, pairIndex) => (
                <li
                  key={`left-${pair[0]}-${pairIndex}`}
                  className="flex min-w-0 items-baseline gap-2 text-[15px] leading-relaxed text-ink/80"
                >
                  <span className="text-[13px] leading-snug font-bold text-ink/35 tabular">
                    {pairIndex + 1}.
                  </span>
                  <span className="min-w-0 break-words font-semibold text-ink">{pair[0]}</span>
                </li>
              ))}
            </ul>
            <ul className="flex flex-col gap-1.5">
              {[...exercise.pairs].reverse().map((pair, pairIndex) => (
                <li
                  key={`right-${pair[1]}-${pairIndex}`}
                  className="flex min-w-0 items-baseline gap-2 text-[15px] leading-relaxed text-ink/80"
                >
                  <span className="text-[13px] leading-snug font-bold text-ink/35 tabular">
                    {String.fromCharCode(97 + pairIndex)})
                  </span>
                  <span className="min-w-0 break-words">{pair[1]}</span>
                </li>
              ))}
            </ul>
          </div>
          <Answer label="Key">
            {exercise.pairs
              .map(
                (_pair, pairIndex) =>
                  `${pairIndex + 1}-${String.fromCharCode(97 + exercise.pairs.length - 1 - pairIndex)}`,
              )
              .join("  ")}
          </Answer>
        </>
      )}

      {exercise.kind === "transform" && <Answer>{exercise.answer}</Answer>}
    </li>
  );
}
