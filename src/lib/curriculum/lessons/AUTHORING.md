# Lesson authoring standard

Everything below is enforced by `lessons.test.ts`. Read it before editing a
lesson file — a lesson that fails these assertions ships as a broken PDF.

## Shape

- `durationMin` is **45**. `stages` must sum to exactly `durationMin` and have
  **at least five** phases. This is the spine of the document; the tutor reads
  it mid-call.
- `vocab`: **12–16** items. Eight is a taster, not a lesson.
- `dialogue`: exactly two speakers, **8–12** lines.
- `grammar.examples`: 2–3 items, **at most one** carrying `wrong`.
- `exercises`: exactly **6**, across **at least three** kinds.
- `pronunciation.contrasts`: at least **3**.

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

