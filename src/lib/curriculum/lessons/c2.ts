/*
 * C2 trial lesson: connotation, restriction and irony — no new grammar, only
 * the control that separates a fluent near-miss from the word that was meant.
 */

import type { TrialLesson } from "../types";

export const C2_LESSON: TrialLesson = {
  level: "C2",
  title: "Correct, But Not What You Meant",
  promise:
    "By the end you can hear the difference between two options that are both correct and choose the one that means exactly what you meant.",
  durationMin: 45,
  focus:
    "C2 is not more grammar: at this level the errors that survive are tonal — a word that fits the sentence and not the situation, or a collocation that is one shade off, and the listener registers it without being able to say why.",
  stages: [
    {
      name: "Warm-up: two correct answers",
      minutes: 5,
      teacher:
        "Put two sentences with a swapped near-synonym on the board and ask which one the student would trust less. Do not name the words yet; let them argue from instinct first.",
      student: "Picks a version and says what it makes them assume about the writer.",
    },
    {
      name: "Connotation and collocation",
      minutes: 11,
      teacher:
        "Work through four pairs where the grammar is identical and the judgement is not. For each, ask what company the word keeps, then have the student state the judgement they want and pick accordingly.",
      student:
        "Builds a two-column list: which words imply approval, which imply a verdict, which are neutral in appearance only.",
    },
    {
      name: "Restriction",
      minutes: 7,
      teacher:
        "Show three cases where a near-synonym is grammatically fine and semantically barred by collocation. Ask the student to say the sentence out loud and report where the ear complains.",
      student:
        "Corrects the collocations and explains the restriction in their own words.",
    },
    {
      name: "Irony and the marked structure",
      minutes: 8,
      teacher:
        "Take one neutral sentence about a failure and mark it three ways: understatement, inversion after a negative adverbial, and a noun-phrase fronting. Ask which one sounds sarcastic and why the grammar alone does not decide.",
      student:
        "Reproduces the three versions and identifies the one that can only be read ironically.",
    },
    {
      name: "Prosody for irony",
      minutes: 7,
      teacher:
        "Model the same sentence twice with a narrow pitch range and then with a widened one, and let the student say which one accuses. Drill the contrasts before diagnosing any segmental errors.",
      student: "Matches pitch range to intent, then marks stress and tone on the dialogue lines.",
    },
    {
      name: "Production",
      minutes: 7,
      teacher:
        "Set the review task and stay silent while it runs. Note the two places where the student reaches for the safer word, since those are the level's real gaps.",
      student:
        "Delivers two versions of the same judgement and defends both choices.",
    },
  ],
  vocab: [
    {
      en: "a wry smile",
      translation: "ироничная усмешка",
      example: "She answered with a wry smile, which told us she had heard the joke before.",
    },
    {
      en: "faintly damning",
      translation: "мягко говоря убийственно",
      example: "The report's conclusion is faintly damning: it praises his diligence and nothing else.",
    },
    {
      en: "a backhanded compliment",
      translation: "сомнительный комплимент",
      example: "Saying the draft was surprisingly clean was a backhanded compliment and he knew it.",
    },
    {
      en: "damn with faint praise",
      translation: "хвалить с оговоркой",
      example: "To damn with faint praise is the surest way to end a career without ever saying so.",
    },
    {
      en: "the irony is not lost on me",
      translation: "иронию я оценил",
      example: "I spent the morning warning people about exactly this, so the irony is not lost on me.",
    },
    {
      en: "a wilful misreading",
      translation: "намеренное искажение смысла",
      example: "Calling the memo a resignation was a wilful misreading of four perfectly plain sentences.",
    },
    {
      en: "under the guise of",
      translation: "под видом",
      example: "The restructuring arrived under the guise of a simplification nobody had requested.",
    },
    {
      en: "a studied indifference",
      translation: "нарочитое безразличие",
      example: "He answered every question, and a studied indifference to the results convinced nobody.",
    },
    {
      en: "a token gesture",
      translation: "жест для вида",
      example: "Free coffee in the break room is a token gesture next to a pay freeze.",
    },
    {
      en: "with a straight face",
      translation: "с невозмутимым видом",
      example: "He said the deadline had always been realistic, and he said it with a straight face.",
    },
    {
      en: "a qualified success",
      translation: "успех с оговорками",
      example: "The pilot was a qualified success, which is what people say when they mean it failed.",
    },
    {
      en: "to rue the day",
      translation: "проклинать тот день",
      example: "They were warned they would come to rue the day the apology was written by lawyers.",
    },
    {
      en: "an air of injured innocence",
      translation: "вид оскорблённой невинности",
      example: "She met every question with an air of injured innocence and answered none of them.",
    },
    {
      en: "beyond reproach",
      translation: "безупречный",
      example: "Nothing in his conduct was beyond reproach, though nothing in it was provable either.",
    },
  ],
  dialogue: {
    setting:
      "Two reviewers comparing notes on the same book, one of whom wrote the jacket copy",
    lines: [
      {
        speaker: "Iris",
        text: "The publisher loved your cover line. They said it was restrained, which I think they meant kindly.",
      },
      {
        speaker: "Pavel",
        text: "Restrained is a backhanded compliment in this trade. It usually means the writer has stopped trying.",
      },
      {
        speaker: "Iris",
        text: "Then look at the review we are fighting. It calls the book a qualified success, and the reviewer is a friend.",
      },
      {
        speaker: "Pavel",
        text: "A friend who damns with faint praise, which is worse than an enemy who simply says it is dull.",
      },
      {
        speaker: "Iris",
        text: "The irony is not lost on me. We spent two weeks begging for that review.",
      },
      {
        speaker: "Pavel",
        text: "And they gave you the sentence you asked for, with a wry smile you could hear through the paper.",
      },
      {
        speaker: "Iris",
        text: "Do you think it was a wilful misreading of the last chapter, or did they just stop at page two hundred?",
      },
      {
        speaker: "Pavel",
        text: "Neither. It is a studied indifference: they read all of it and were careful to sound unmoved.",
      },
      {
        speaker: "Iris",
        text: "If they had hated it properly we could use that. Nobody can quote a lukewarm review on a poster.",
      },
      {
        speaker: "Pavel",
        text: "Then quote myself and be done. My line was faintly damning too, and I wrote it with a straight face.",
      },
      {
        speaker: "Iris",
        text: "You are enjoying this far more than the situation warrants.",
      },
      {
        speaker: "Pavel",
        text: "I am. It is the only revenge available to a man whose prose has just been called restrained.",
      },
    ],
  },
  grammar: {
    name: "Connotation and collocation: the swap that is correct and wrong",
    rule: "At C2 there is no new grammar, so precision moves to the edges of the word: what it implied the last hundred times it was used, and which neighbours it will tolerate. Both options in a pair can pass a grammar check; only one says what you meant.",
    examples: [
      {
        correct: "The review was faintly damning, and every reader understood the verdict.",
        wrong: "The review was faintly critical, and every reader understood the verdict.",
        note: "Critical is neutral and admits doubt; damning is a verdict, so the understatement only works with the stronger word.",
      },
      {
        correct: "His indifference to the result was studied, not careless.",
        note: "Studied marks the indifference as performed, which is the accusation the sentence needs.",
      },
      {
        correct: "She paid him a backhanded compliment and he accepted it as one.",
        note: "The noun phrase itself carries the two-way reading, so no adverb has to explain the tone.",
      },
    ],
  },
  pronunciation: {
    name: "Prosody for irony: narrow pitch, wide pitch",
    guidance:
      "Irony lives in prosody before it lives in vocabulary. A narrow, flat pitch range on a positive word signals that the speaker does not mean it, while a wide range on the same word says they do. Russian-L1 speakers often carry the fall too sharply to the bottom, which makes every understatement sound like a threat.",
    contrasts: [
      {
        target: "It was a qualified success. (flat fall)",
        contrast: "It was a qualified succèss. (final rise)",
        note: "The flat fall reads as a verdict; lifting the final rise leaves the door open and sounds sincere.",
      },
      {
        target: "Restrained. Very restrained.",
        contrast: "Restrained. VÉRY restrained.",
        note: "Flat and level is sarcasm; a wide stressed very is plain emphasis.",
      },
      {
        target: "The irony is not lost on me.",
        contrast: "The irony is not lost on ME.",
        note: "Neutral pitch claims the irony; a heavy final stress means the speaker believes the other person missed it.",
      },
      {
        target: "A wry smile, and nothing more.",
        contrast: "A wry smile, and NOTHING more.",
        note: "The downward narrow range keeps it dry; the wide stressed nothing turns it into a complaint.",
      },
    ],
  },
  exercises: [
    {
      kind: "choice",
      prompt:
        "The reviewer disliked the novel and wanted to say so without being quotable. Which version does that?",
      options: [
        "The novel is a failure of nerve.",
        "The novel is a qualified success.",
        "The novel is a mess from start to finish.",
        "The novel is the worst book I have read this year.",
      ],
      answer: 1,
    },
    {
      kind: "transform",
      prompt:
        "Make this a compliment, keeping the same facts: His interest in the numbers is studied.",
      answer: "His interest in the numbers is meticulous.",
    },
    {
      kind: "gap",
      prompt:
        "Calling the draft 'surprisingly clean' was a ___ compliment, and he took it as the insult it was.",
      answer: "backhanded",
      hint: "it praises and wounds at once",
    },
    {
      kind: "match",
      prompt: "Match each phrase to the judgement it hides.",
      pairs: [
        ["a token gesture", "this costs them nothing"],
        ["a qualified success", "it did not work and nobody will say so"],
        ["beyond reproach", "no fault is findable, which is its own suspicious thing"],
        ["a wilful misreading", "they understood perfectly and chose otherwise"],
        ["a studied indifference", "the calm is a performance"],
        ["an air of injured innocence", "the protest is doing the work of a defence"],
      ],
    },
    {
      kind: "choice",
      prompt:
        "A colleague says 'I am glad someone enjoyed the presentation.' What is she doing?",
      options: [
        "Complimenting the presenter sincerely.",
        "Reporting what the audience said.",
        "Implying that she did not enjoy it.",
        "Apologising for having missed it.",
      ],
      answer: 2,
    },
    {
      kind: "gap",
      prompt:
        "The restructuring arrived under the ___ of simplification, which fooled nobody in engineering.",
      answer: "guise",
      hint: "a disguise worn by a decision",
    },
  ],
  production: {
    instruction:
      "Give me two verdicts on the same thing — a film, a manager, a policy you have lived with — one where you are being kind and one where you are being exact. Then tell me which one you would say to their face and why.",
    writtenInstruction:
      "Write two verdicts on the same thing — a film, a manager, a policy you have lived with — one where you are being kind and one where you are being exact. Then name the one you would say to their face, and why.",
    requirements: [
      "Use three phrases from the list, and keep their tone intact rather than softening them.",
      "Mark your pitch range on at least one line: say it twice, once flat and once wide, and tell me which you mean.",
      "No new grammar. Keep the structures plain and let the vocabulary carry the judgement.",
    ],
    model:
      "Kindly: the project was a qualified success, and the team learned a great deal from it. Exactly: it was a token gesture dressed up as a strategy, and the people who had to deliver it will rue the day it was approved. I would say the first to his face and the second to the people who have to live with it, and the irony is not lost on me that both are true.",
  },
  wrapUp: {
    achieved:
      "You can now separate two correct options by tone rather than by rule, and you can hear your own pitch range decide whether an understatement lands as dry or as hostile.",
    nextStep:
      "Take the two verdicts from the production task and write them as a sixty-word review, then read it aloud and mark every word you would not defend in print.",
    watchFor: [
      "Near-synonym substitution that passes every grammar check: critical for damning, indifferent for studied, praise for faint praise.",
      "Collocation restriction ignored in the other direction — a correct connotation attached to a noun it will not keep company with.",
      "Flat, narrow pitch on everything, which turns deliberate understatement into either sarcasm or vagueness without the student noticing.",
    ],
  },
};
