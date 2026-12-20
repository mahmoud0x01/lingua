# Lesson authoring standard

Everything below is enforced by `lessons.test.ts`. Read it before editing a
lesson file — a lesson that fails these assertions ships as a broken PDF.

## Shape

A trial lesson is **20 minutes**. That is the product: the sample that wins the
student, not the lesson they pay for. The 40-minute lessons are a separate,
later deliverable and are not in this repo yet.

- `durationMin` is **20**. `stages` must sum to exactly `durationMin` and have
  **four or five** phases. This is the spine of the document; the tutor reads it
  mid-call.
- `vocab`: **9** items (8–10 accepted). Every item must be used somewhere in the
  lesson — the dialogue, an exercise, or a stage's practice — because a word that
  appears nowhere is a word the student never meets twice.
- `dialogue`: exactly two speakers, **8** lines (6–10 accepted).
- `grammar.examples`: 2–3 items, **at most one** carrying `wrong`.
- `exercises`: exactly **4**, across **at least three** kinds.
- `pronunciation.contrasts`: **3** items.

Cutting a lesson to fit is a content decision, not a number. Cut the second
example, not the explanation; never pad a stage to reuse material that no longer
fits the clock.

## The teachable layer

Every stage carries `script`, and `script` has five required parts. This layer is
the reason the sheet exists: the tutor reads it aloud, on a shared screen, with
the student listening.

- `say` — the opening words of the stage, verbatim.
- `ask` — **one** question that shows the stage landed. Exactly one `?`.
- `ifStuck` — the easier move when the answer is a shrug. Must differ from `say`.
- `explain` — 2–4 points, each a complete sentence, in the order the student
  needs them. This is the teaching, not a description of the activity. If a point
  would fit any lesson, it is not teaching this one.
- `practice` — the drill that closes the stage: `instruction`, 3–5 `items`, and
  `answers` with the **same length and index** as `items`.

`answers` are for the tutor and are hidden behind a disclosure in the sheet. A
mismatch shows you an answer to a question the student was never asked.

Nothing in the speakable layer may contain "the student" — that phrasing means
an activity note leaked into something meant to be said out loud.

## The learner layer: what the student's PDF can print

Every lesson produces three documents from one block tree: a **student lesson**
(read alone, no tutor, answer key at the back), a **tutor script** (this file on
paper, answers inline), and **homework**. The fields above describe the tutor's
half. These describe the student's, and they are optional in the type for one
reason only — so the documents could ship before the content did.

- `objective` — one sentence naming a capability, not a topic. "Tell a story so
  the listener knows which event happened first", not "The past perfect".
- `stage.objective` — what this part of the lesson is for, printed above it.
- `stage.studentTask` — the instruction as a learner reads it on paper. No
  "tell me", no time limit, no step that needs a partner. For a stage that needs
  one, write the solo fallback: "Read the dialogue aloud twice, once per speaker."
  A stage with no `studentTask` prints no drill at all, which is the correct
  silence: the script is tutor voice and must not be stapled into a handout.
- `script.practice.example` and `exercise.example` — one solved item shown
  *before* the drill, shaped `{ item, answer, why }`. The `why` is one
  learner-facing sentence of reasoning. A printed learner who meets only the
  instruction and then the answer has never seen the move performed.
- `wrapUp.selfCheck` — three or four "Can you …?" questions answerable alone.
  Checkable, concrete: "Can you put the earlier event in had + the third form
  without stopping to think?" Not "Do you understand the past perfect?"

The rule that keeps this honest: **the student document must never contain a
tutor-voiced string**, and `blocks.test.ts` / `document.test.ts` assert exactly
that by searching the serialised blocks for `say`, `ask`, `ifStuck`, every
`explain` point, `practice.instruction`, `stage.teacher` and `stage.student`.
Nothing in the builder falls back to a tutor field: a stage with no
`studentTask` prints no drill, and a lesson with no learner fields prints no
stage section at all. If a sentence only makes sense to someone standing in the
room, it belongs in `script`, and `script` never reaches this document.


## Voice

- `promise` sells: second person, what the student can do afterwards. Ends with
  a full stop.
- `focus` explains: what this level actually is, in one sentence. It must not
  restate the promise.
- Stages read as instructions to a teacher standing in the room: "Model the
  form on the board, then ask one real question." Not "students learn X".
- `wrapUp.watchFor` are errors to listen for next time, phrased for the tutor.

## Vocabulary

Every item is a **chunk, not a bare word**, wherever the level allows it —
`it turned out that…`, not `turn out`. Frequency lists are full of single words
that no one says alone.

- `translation` is a Russian gloss containing Cyrillic. Short: a phrase, not a
  sentence.
- `example` must contain `en` **verbatim** (case-sensitive). This is checked.
- **At least two** items must reappear verbatim in the dialogue.
- Items must be distinct within the lesson.

## Exercises

- `gap`: exactly one `___` in the prompt.
- `choice`: 3–4 options; correct indices must not all be the same.
- `match`: at least 4 pairs, no duplicate left or right entries.
- `transform`: an instruction plus the sentence, in one prompt.

Never write an exercise whose answer is visible in the prompt.

## Accuracy warnings

- Russian glosses must be the *actual* Russian for the English sense. A wrong
  gloss is worse than no gloss. Watch false friends (магазин ≠ magazine).
- Do not use vocabulary above the lesson's level anywhere except as the target
  being taught.
- Grammar assigned to a level must match the researched scope: A1 = *be*,
  present simple, basic questions; A2 = present perfect vs past simple, past
  continuous, comparatives; B1 = present perfect continuous, past perfect,
  second conditional, simple passive, reported speech; B2 = third/mixed
  conditionals, wish/if only, all passives, non-defining relatives, participle
  clauses, inversion; C1 = unreal time, cleft sentences, modal perfects,
  advanced noun phrases; **C2 has no new grammar** — it is control, range,
  marked structures and connotation.

## Interference targets (L1 Russian)

Ranked by measured frequency in Russian-L1 learner corpora. Use these as the
error the lesson is secretly fixing:

1. articles (omitted first, then overused) — never fully acquired, even at B2+
2. present perfect avoided in favour of past simple
3. verb aspect vs English tense
4. missing copula / "I am agree"
5. third-person `-s`, do-support in questions
6. countability: *advices, informations, furnitures, many money*
7. prepositions: *depends from, discuss about, wait him, in the picture*
8. word order / topic-comment: *Swimming likes me*
9. reflexive overuse: *I feel myself good*
10. wh-calques: *How is it called?* → **What is it called?**

False friends to exploit, not to stumble into: магазин (shop), фабрика
(factory), аккуратный (neat), актуальный (current), симпатичный (attractive),
кабинет (office), декада (ten days), спектр (spectrum), техника (equipment).

## Phonology

Ordered by intelligibility cost for Russian speakers, not by how noticeable it
is:

1. final devoicing — destroys plurals and `-ed`
2. /w/ vs /v/ — two-way, including hypercorrection
3. vowel length — ship/sheep, full/fool
4. /θ/ /ð/ → s/z/t/d
5. aspiration on /p t k/
6. /ŋ/ → n
7. word stress, then sentence stress and weak forms at B2+

## The production task, spoken and written

`production.instruction` is what the tutor says out loud on the call, so it may
address the student directly and set the room: "Tell me about a day that went
wrong… Two minutes, no notes." `production.writtenInstruction` is the same task
restated for the worksheet, which the student reads alone at home with no tutor
and no clock. It describes the same scenario and targets the same language
point, and it never contains "tell me", "give me", a time limit, or a notes ban.
Write it as an instruction to the reader: "Describe a day that went wrong and
ended better than you expected." Both fields are required, because a level that
omits the written form silently prints the spoken one.

## The playbook: the call, not the lesson

`playbook` is the only part of the file that describes the *call* rather than the
teaching. It is what turns a plan into something a tutor can run at 20:00 on a
Tuesday without preparing.

- `opening` — the literal first thing said, including the time frame. Say
  twenty minutes, not forty-five: the student should know what they bought.
- `closing` — what to say before hanging up: where the student now stands, the
  one thing still costing them, and the next step. This is where the trial earns
  its keep, so it names the paid lesson's length honestly.
- `correction` — the policy, not a platitude. Which errors you correct, which you
  deliberately ignore, and when. "Correct only what blocks meaning" is not a
  policy; it tells the tutor nothing about what to do in the moment.
- `onScreen` — 2–4 things that should be visible before the first word. Anything
  you would otherwise scramble for mid-call.

The close must match the cut. A 20-minute lesson whose closing still references
forty-five minutes tells the student the material is thinner than promised.


