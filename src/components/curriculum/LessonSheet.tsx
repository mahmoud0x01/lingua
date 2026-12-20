import { useId } from "react";
import { BookOpen, MessageSquareQuote, PenLine, Radio, Target, Volume2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { CEFR_META } from "@/lib/labels";
import type { CEFRLevel } from "@/types";
import type { Exercise, TrialLesson } from "@/lib/curriculum/types";

/**
 * The tutor's on-screen sheet: the whole showcase lesson, readable while the
 * screen is shared.
 *
 * This is deliberately the *tutor* view, so exercise answers and the production
 * model answer are present — but each one is collapsed behind a disclosure,
 * because the screen is shared with the student. Printing an answer beside its
 * own prompt ends the exercise before the student attempts it. The
 * student-facing worksheet is the homework PDF, built separately by
 * `buildHomeworkDocument` — the two never share rendering, so an answer cannot
 * leak into the handout.
 *
 * Everything here is derived from the lesson object; nothing is invented at
 * render time and nothing is fetched.
 */
export function LessonSheet({ lesson, level }: { lesson: TrialLesson; level: CEFRLevel }) {
  const meta = CEFR_META[level];
  // An empty stage list must read as 0 min, not NaN.
  const totalMinutes = lesson.stages.reduce((sum, stage) => sum + stage.minutes, 0) || 0;

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <Card className="flex flex-col gap-3 p-[18px]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-[12px] text-[12px] font-bold"
              style={{ backgroundColor: meta.bg, color: meta.ink }}
              aria-hidden="true"
            >
              {level}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-ink/60">
                {meta.name} · showcase lesson
              </p>
              <h2 className="mt-0.5 text-[19px] leading-tight font-semibold text-ink">
                {lesson.title}
              </h2>
              <p className="mt-1 max-w-[68ch] text-[12.5px] leading-snug text-ink/75">
                {lesson.promise}
              </p>
            </div>
          </div>
          <p className="shrink-0 text-[11px] text-ink/45 tabular">
            {lesson.durationMin} min · {lesson.vocab.length} words ·{" "}
            {lesson.exercises.length} exercises
          </p>
        </div>

        <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink/60">
            <Target className="size-3.5" aria-hidden="true" />
            What this level means in practice
          </p>
          <p className="mt-1 text-[12.5px] leading-snug text-ink/80">{lesson.focus}</p>
        </div>
      </Card>

      <Section
        id="playbook"
        title="Playbook"
        note="the call, as a script"
        icon={<Radio className="size-3.5" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-2">
          <div className="rounded-[12px] border border-brand/25 bg-[#e65f2b0f] px-3 py-2.5">
            <p className="text-[10.5px] font-bold tracking-wide text-brand uppercase">
              Opening — say this first
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink/90">
              &ldquo;{lesson.playbook.opening}&rdquo;
            </p>
          </div>

          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
            <p className="text-[10.5px] font-bold tracking-wide text-ink/50 uppercase">
              Correction policy
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink/80">
              {lesson.playbook.correction}
            </p>
          </div>

          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
            <p className="text-[10.5px] font-bold tracking-wide text-ink/50 uppercase">
              On screen before you start
            </p>
            <ul className="mt-1 flex flex-col gap-1">
              {lesson.playbook.onScreen.map((item) => (
                <li key={item} className="flex gap-1.5 text-[11.5px] leading-snug text-ink/75">
                  <span aria-hidden="true" className="mt-[6px] size-1 shrink-0 rounded-full bg-ink/30" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
            <p className="text-[10.5px] font-bold tracking-wide text-ink/50 uppercase">
              Closing — before you hang up
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink/80">
              &ldquo;{lesson.playbook.closing}&rdquo;
            </p>
          </div>
        </div>
      </Section>

      <Section id="stages" title="Stages" note={`${lesson.stages.length} phases · ${totalMinutes} min`}>
        <ol className="flex flex-col gap-2.5">
          {lesson.stages.map((stage, index) => (
            <li
              key={`${stage.name}-${index}`}
              className="rounded-[12px] border border-ink/8 bg-white/55 p-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-[13px] font-semibold text-ink">
                  <span className="mr-1.5 text-[11px] font-bold text-ink/40 tabular">
                    {index + 1}
                  </span>
                  {stage.name}
                </h4>
                <span className="shrink-0 text-[10.5px] font-semibold text-brand tabular">
                  {stage.minutes} min
                </span>
              </div>

              {/* The speakable layer is the reason this screen exists, so it
                  leads. The activity description drops below it as a reminder. */}
              <dl className="mt-2 flex flex-col gap-1.5">
                <div className="rounded-[8px] bg-[#06060608] px-2 py-1.5">
                  <dt className="text-[9.5px] font-bold tracking-wide text-ink/45 uppercase">Say</dt>
                  <dd className="mt-0.5 text-[12.5px] leading-relaxed text-ink/90">
                    &ldquo;{stage.script.say}&rdquo;
                  </dd>
                </div>
                <div className="rounded-[8px] bg-[#e65f2b0f] px-2 py-1.5">
                  <dt className="text-[9.5px] font-bold tracking-wide text-brand uppercase">Ask</dt>
                  <dd className="mt-0.5 text-[12.5px] leading-relaxed text-ink/90">
                    &ldquo;{stage.script.ask}&rdquo;
                  </dd>
                </div>
                <div className="rounded-[8px] bg-[#dfa5100f] px-2 py-1.5">
                  <dt className="text-[9.5px] font-bold tracking-wide text-warn uppercase">
                    If stuck
                  </dt>
                  <dd className="mt-0.5 text-[12.5px] leading-relaxed text-ink/85">
                    &ldquo;{stage.script.ifStuck}&rdquo;
                  </dd>
                </div>
              </dl>

              {/* The teaching itself. `say` opens the stage; these points are
                  what makes the stage a lesson rather than an activity, and
                  they are the part a tutor runs out of time to invent live. */}
              <div className="mt-2 rounded-[8px] border border-ink/8 px-2 py-1.5">
                <p className="text-[9.5px] font-bold tracking-wide text-ink/45 uppercase">
                  Explain
                </p>
                <ol className="mt-1 flex flex-col gap-1">
                  {stage.script.explain.map((point, pointIndex) => (
                    <li
                      key={`${stage.name}-point-${pointIndex}`}
                      className="flex min-w-0 gap-1.5 text-[12px] leading-relaxed text-ink/85"
                    >
                      <span className="shrink-0 font-semibold text-ink/35 tabular">
                        {pointIndex + 1}.
                      </span>
                      <span className="min-w-0 break-words">{point}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* The drill that proves the stage landed. Prompt is open; the
                  key is collapsed, because this screen is shared with the
                  student and a visible answer key ends the exercise. */}
              <div className="mt-2 rounded-[8px] bg-[#1a932e0d] px-2 py-1.5">
                <p className="text-[9.5px] font-bold tracking-wide text-ok uppercase">Practice</p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-ink/70">
                  {stage.script.practice.instruction}
                </p>
                <ol className="mt-1 flex flex-col gap-0.5">
                  {stage.script.practice.items.map((item, itemIndex) => (
                    <li
                      key={`${stage.name}-item-${itemIndex}`}
                      className="min-w-0 break-words text-[12px] leading-relaxed text-ink/85"
                    >
                      <span className="mr-1 font-semibold text-ink/35 tabular">{itemIndex + 1}.</span>
                      {item}
                    </li>
                  ))}
                </ol>
                <details className="group mt-1.5">
                  <summary className="cursor-pointer list-none text-[10.5px] font-semibold text-ok/80 select-none hover:text-ok">
                    Show answer key
                  </summary>
                  <ol className="mt-1 flex flex-col gap-0.5">
                    {stage.script.practice.answers.map((answer, answerIndex) => (
                      <li
                        key={`${stage.name}-answer-${answerIndex}`}
                        className="min-w-0 break-words text-[11.5px] leading-relaxed text-ink/60"
                      >
                        <span className="mr-1 tabular text-ink/30">{answerIndex + 1}.</span>
                        {answer}
                      </li>
                    ))}
                  </ol>
                </details>
              </div>

              <p className="mt-2 text-[10.5px] leading-snug text-ink/40">
                <span className="font-semibold">Prep note: </span>
                {stage.teacher}
              </p>
              <p className="mt-1 border-l-2 border-ink/12 pl-2 text-[11px] leading-snug text-muted">
                <span className="font-semibold text-ink/55">Student: </span>
                {stage.student}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="grammar" title="Grammar" note={lesson.grammar.name}>
        <p className="text-[12.5px] leading-relaxed text-ink/85">{lesson.grammar.rule}</p>
        <ul className="mt-2.5 flex flex-col gap-2">
          {lesson.grammar.examples.map((example, index) => (
            <li
              key={`${example.correct}-${index}`}
              className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2"
            >
              <p className="flex items-start gap-2 text-[12.5px] font-semibold text-ink">
                <span
                  className="mt-[5px] size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: "#1a932e" }}
                  aria-hidden="true"
                />
                <span>
                  <span className="sr-only">Correct: </span>
                  {example.correct}
                </span>
              </p>
              {example.wrong && (
                <p className="mt-1 flex items-start gap-2 text-[12px] text-muted">
                  <span
                    className="mt-[5px] size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: "#ee201c" }}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="sr-only">Wrong: </span>
                    <span className="line-through decoration-[#ee201c99]">{example.wrong}</span>
                  </span>
                </p>
              )}
              <p className="mt-1 text-[11px] leading-snug text-ink/50">{example.note}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="vocab" title="Vocabulary" note={`${lesson.vocab.length} items`}>
        <ul className="grid gap-2 md:grid-cols-2">
          {lesson.vocab.map((item) => (
            <li
              key={item.en}
              className="min-w-0 break-words rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2"
            >
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[12.5px] font-semibold text-ink">{item.en}</span>
                <span className="text-[11.5px] text-muted">{item.translation}</span>
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink/60">{item.example}</p>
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
          <p className="text-[12.5px] leading-relaxed text-ink/85">
            {lesson.pronunciation.guidance}
          </p>
          <ul className="mt-2.5 grid gap-2 md:grid-cols-2">
            {lesson.pronunciation.contrasts.map((contrast, index) => (
              <li
                key={`${contrast.target}-${contrast.contrast}-${index}`}
                className="min-w-0 break-words rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2"
              >
                <p className="text-[12.5px] font-semibold text-ink">
                  {contrast.target}
                  <span className="mx-1.5 font-normal text-ink/35">vs</span>
                  {contrast.contrast}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">{contrast.note}</p>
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
        <ul className="flex flex-col gap-1.5">
          {lesson.dialogue.lines.map((line, index) => (
            <li key={`${line.speaker}-${index}`} className="flex gap-2 text-[12.5px] leading-snug">
              <span className="w-[72px] shrink-0 text-right font-semibold text-ink/60">
                {line.speaker}
              </span>
              <span className={line.speaker === "You" ? "text-brand" : "text-ink/85"}>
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
        <ol className="flex flex-col gap-2.5">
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
        <p className="text-[12.5px] leading-relaxed text-ink/85">{lesson.production.instruction}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {lesson.production.requirements.map((requirement) => (
            <li
              key={requirement}
              className="rounded-[20px] bg-[#0606060f] px-2 py-0.5 text-[11px] text-ink/70"
            >
              {requirement}
            </li>
          ))}
        </ul>
        <details className="group mt-2.5 rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
          <summary className="cursor-pointer list-none text-[10.5px] font-semibold text-ink/50 select-none hover:text-ink/70">
            Model answer — open after the student has spoken
          </summary>
          <p className="mt-1 text-[12px] leading-relaxed text-ink/80">{lesson.production.model}</p>
        </details>
      </Section>

      <Section id="wrap-up" title="Wrap-up" note="close the call">
        <div className="grid gap-2.5 md:grid-cols-2">
          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
            <p className="text-[10.5px] font-semibold text-ink/50">By the end, the student can</p>
            <p className="mt-1 text-[12px] leading-snug text-ink/80">{lesson.wrapUp.achieved}</p>
          </div>
          <div className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
            <p className="text-[10.5px] font-semibold text-ink/50">Next step</p>
            <p className="mt-1 text-[12px] leading-snug text-ink/80">{lesson.wrapUp.nextStep}</p>
          </div>
        </div>
        <div className="mt-2.5 rounded-[12px] border border-dashed border-ink/12 px-3 py-2">
          <p className="text-[10.5px] font-semibold text-ink/50">Watch for next time</p>
          <ul className="mt-1 flex flex-col gap-1">
            {lesson.wrapUp.watchFor.map((item) => (
              <li key={item} className="flex gap-1.5 text-[11.5px] leading-snug text-muted">
                <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-full bg-ink/25" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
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
    <section aria-labelledby={headingId} className="rounded-[14px] border border-ink/8 bg-white/35 p-[14px]">
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 id={headingId} className="flex items-center gap-1.5 section-title">
          {icon}
          {title}
        </h3>
        {note && <p className="text-[10.5px] text-ink/45">{note}</p>}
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
    <details className="group mt-1.5">
      <summary className="inline-flex cursor-pointer list-none items-baseline gap-1.5 rounded-[8px] bg-[#1a932e0f] px-2 py-0.5 text-[10px] font-bold tracking-wide text-ok uppercase select-none hover:bg-[#1a932e1a]">
        Show {label.toLowerCase()}
      </summary>
      <p className="mt-1 inline-block rounded-[8px] bg-[#1a932e1a] px-2 py-0.5 text-[12px] font-semibold text-ink">
        {children}
      </p>
    </details>
  );
}

function ExerciseRow({ exercise, index }: { exercise: Exercise; index: number }) {
  return (
    <li className="rounded-[12px] border border-ink/8 bg-white/55 px-3 py-2">
      <p className="text-[12.5px] leading-relaxed text-ink/85">
        <span className="mr-1.5 text-[11px] font-bold text-ink/40 tabular">{index + 1}</span>
        {exercise.prompt}
      </p>

      {exercise.kind === "gap" && (
        <>
          {exercise.hint && (
            <p className="mt-1 text-[11px] text-muted">Hint: {exercise.hint}</p>
          )}
          <Answer>{exercise.answer}</Answer>
        </>
      )}

      {exercise.kind === "choice" && (
        <ul className="mt-1.5 flex flex-col gap-1">
          {exercise.options.map((option, optionIndex) => (
            <li
              key={`${option}-${optionIndex}`}
              className="flex items-baseline gap-1.5 rounded-[8px] px-2 py-0.5 text-[12px] text-ink/75"
            >
              <span className="text-[10.5px] font-bold text-ink/35 tabular">
                {String.fromCharCode(97 + optionIndex)})
              </span>
              <span>{option}</span>
            </li>
          ))}
        </ul>
      )}
      {exercise.kind === "choice" && (
        <Answer>{exercise.options[exercise.answer] ?? ""}</Answer>
      )}

      {exercise.kind === "match" && (
        <>
          {/* The pairs are the answer, so they are not printed here. Left and
              right are drawn as two separate banks; the right one is reversed
              so reading across a row does not hand back the pairing. */}
          <div className="mt-1.5 grid gap-x-3 gap-y-1 sm:grid-cols-2">
            <ul className="flex flex-col gap-1">
              {exercise.pairs.map((pair, pairIndex) => (
                <li
                  key={`left-${pair[0]}-${pairIndex}`}
                  className="flex min-w-0 items-baseline gap-1.5 text-[12px] text-ink/80"
                >
                  <span className="text-[10.5px] font-bold text-ink/35 tabular">
                    {pairIndex + 1}.
                  </span>
                  <span className="min-w-0 break-words font-semibold text-ink">{pair[0]}</span>
                </li>
              ))}
            </ul>
            <ul className="flex flex-col gap-1">
              {[...exercise.pairs].reverse().map((pair, pairIndex) => (
                <li
                  key={`right-${pair[1]}-${pairIndex}`}
                  className="flex min-w-0 items-baseline gap-1.5 text-[12px] text-ink/80"
                >
                  <span className="text-[10.5px] font-bold text-ink/35 tabular">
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
