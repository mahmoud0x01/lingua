/*
 * C1 trial lesson: unreal time and clefting — the two structures that let an
 * already-fluent speaker say what they meant instead of what happened.
 */

import type { TrialLesson } from "../types";

export const C1_LESSON: TrialLesson = {
  level: "C1",
  title: "The Sentence Under the Sentence",
  promise:
    "By the end you can say what you meant rather than what happened, using unreal past and cleft sentences to put the weight exactly where you want it.",
  durationMin: 45,
  focus:
    "C1 is where fluency stops being the problem: you can already report events, and this level is about judgement — how much to put on the record, how blunt to be, and which word the listener will remember.",
  stages: [
    {
      name: "Warm-up: what did you actually mean?",
      minutes: 5,
      teacher:
        "Ask for one thing the student said last week at work that they would phrase differently now. Write both versions on the board and ask which one the other person probably heard.",
      student:
        "Gives one real sentence and explains what they wish they had said instead.",
    },
    {
      name: "Unreal past",
      minutes: 10,
      teacher:
        "Present the rule on the board: after it's time, I'd rather and wish, the past form signals distance from reality, not past time. Ask for three true examples about their own team, then correct the tense in each one.",
      student:
        "Builds three sentences of their own and notices where they reach for the present by habit.",
    },
    {
      name: "Clefting",
      minutes: 8,
      teacher:
        "Take one flat complaint from the warm-up and split it with It was … that and What I object to is … . Ask which version sounds like a person who has thought about it.",
      student: "Rewrites the same complaint three ways and says which half now carries the blame.",
    },
    {
      name: "Nuclear stress",
      minutes: 7,
      teacher:
        "Model the cleft twice with the stress in different places and ask what changes. Drill the contrasts: the grammar does nothing until the voice lands on the right word.",
      student:
        "Repeats each pair, then marks the stressed word on their own clefts before saying them.",
    },
    {
      name: "Dialogue and register",
      minutes: 8,
      teacher:
        "Read the post-mortem dialogue in roles. Then ask which lines would survive being pasted into the board memo unchanged, and why the others would not.",
      student:
        "Reads a role, then marks spoken lines and rewrites two of them as written English.",
    },
    {
      name: "Production",
      minutes: 7,
      teacher:
        "Set the production task, listen without interrupting, then replay the two sentences where the emphasis sat in the wrong place.",
      student:
        "Speaks for two minutes, then re-says the sentences the tutor flagged.",
    },
  ],
  vocab: [
    {
      en: "a glaring omission",
      translation: "вопиющий пропуск",
      example:
        "There is a glaring omission on page two: the cost of the pilot is nowhere in the document.",
    },
    {
      en: "a half-hearted attempt",
      translation: "вялая попытка",
      example:
        "As drafted the apology is a half-hearted attempt, and every reader will hear it as one.",
    },
    {
      en: "an underlying assumption",
      translation: "лежащее в основе допущение",
      example:
        "The business case rests on an underlying assumption that prices stay flat for three years.",
    },
    {
      en: "call into question",
      translation: "ставить под сомнение",
      example:
        "Two late deliveries were enough to call into question everything the supplier had promised.",
    },
    {
      en: "with the benefit of hindsight",
      translation: "оглядываясь назад",
      example:
        "Only with the benefit of hindsight does the first quarter look like a warning.",
    },
    {
      en: "concede defeat",
      translation: "признать поражение",
      example: "She was quick to concede defeat once the numbers were on the table.",
    },
    {
      en: "take issue with",
      translation: "возражать, оспаривать",
      example: "I take issue with the word 'unforeseen', since we saw it coming in March.",
    },
    {
      en: "a foregone conclusion",
      translation: "предрешённый исход",
      example: "The vote was a foregone conclusion long before anyone entered the room.",
    },
    {
      en: "bear the brunt of",
      translation: "принять на себя основной удар",
      example: "The junior staff had to bear the brunt of a decision they had no part in.",
    },
    {
      en: "at the expense of",
      translation: "за счёт чего-либо",
      example: "The team hit the date at the expense of the testing nobody had budgeted for.",
    },
    {
      en: "play devil's advocate",
      translation: "играть роль адвоката дьявола",
      example: "Let me play devil's advocate for a minute: what if the client is right?",
    },
    {
      en: "by no means",
      translation: "отнюдь не",
      example: "The plan is by no means reckless, but it is under-costed by a wide margin.",
    },
    {
      en: "lose sight of",
      translation: "упускать из виду",
      example: "We must not lose sight of the fact that nobody has read the contract.",
    },
  ],
  dialogue: {
    setting:
      "Two colleagues turning a failed launch into a memo, ten minutes before it goes to the board",
    lines: [
      {
        speaker: "Nadia",
        text: "Read the draft before I send it. Something in it is still bothering me and I cannot name it.",
      },
      {
        speaker: "Gregor",
        text: "The tone, probably. It reads as if the launch failed by itself, which is convenient for everyone in this room.",
      },
      {
        speaker: "Nadia",
        text: "It is the silence that worries me. There is a glaring omission on page two: nobody mentions that we shipped without the load testing.",
      },
      {
        speaker: "Gregor",
        text: "With the benefit of hindsight that looks reckless. At the time it looked like the only way to hit the date.",
      },
      {
        speaker: "Nadia",
        text: "Both are true, and only one of them is in the memo. It is the second sentence I would rewrite, not the first.",
      },
      {
        speaker: "Gregor",
        text: "Let me play devil's advocate: if we admit the testing was cut, the board will ask who cut it.",
      },
      {
        speaker: "Nadia",
        text: "They will ask anyway. It is not the omission that will hurt us, it is the discovery of it afterwards.",
      },
      {
        speaker: "Gregor",
        text: "Fair. What I object to is the phrase 'resource constraints'. It hides a decision behind a noun.",
      },
      {
        speaker: "Nadia",
        text: "Then name the decision. Not once in four pages do we admit that the deadline was met at the expense of quality.",
      },
      {
        speaker: "Gregor",
        text: "And the apology? As drafted it is a half-hearted attempt, and a half-hearted attempt reads worse than none.",
      },
      {
        speaker: "Nadia",
        text: "Cut it. Let the timeline do the apologising.",
      },
    ],
  },
  grammar: {
    name: "Unreal past and clefting: saying it without saying it",
    rule: "The unreal past — it's time we left, I'd rather you hadn't — puts a fact at arm's length instead of reporting it. A cleft, It was the silence that… or What I object to is…, moves the weight onto the one word you want heard.",
    examples: [
      {
        correct: "It's time we had the conversation about the testing we skipped.",
        wrong: "It's time we have the conversation about the testing we skipped.",
        note: "After it's time, the past form marks urgency, not past time.",
      },
      {
        correct:
          "It was the silence after the deadline that did the damage, not the delay itself.",
        note: "The cleft loads the blame onto the silence and takes it off the delay.",
      },
      {
        correct: "What the board will not forgive is finding out in the memo.",
        note: "A what-cleft puts the real complaint in the first half, where it cannot be missed.",
      },
    ],
  },
  pronunciation: {
    name: "Nuclear stress: putting the weight on the word that means it",
    guidance:
      "A cleft only works if the voice lands where the grammar points: the last prominent word carries the new information, and moving it earlier tells the listener to compare, correct or doubt. Russian-L1 speakers tend to spread the stress evenly, which flattens the implicature the structure just built.",
    contrasts: [
      {
        target: "It was the SILENCE that damaged trust.",
        contrast: "It was the silence that damaged TRUST.",
        note: "Stress first on silence and the sentence accuses; stress on trust and it merely narrates.",
      },
      {
        target: "I'd RATHER you hadn't.",
        contrast: "I'd rather YOU hadn't.",
        note: "Weight on rather is a preference; weight on you turns the same words into an accusation.",
      },
      {
        target: "Not ONCE did she apologise.",
        contrast: "Not once did SHE apologise.",
        note: "On once, the complaint is about frequency; on she, it is about her specifically.",
      },
      {
        target: "He MUST have known.",
        contrast: "He must have KNOWN.",
        note: "On must, you argue the certainty; on known, you argue the knowledge itself.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "It's high time we ___ the testing we skipped, and said so in writing.",
      answer: "discussed",
      hint: "unreal past after it's high time",
    },
    {
      kind: "transform",
      prompt:
        "Make this a reproach rather than a report: You copied the client on that email.",
      answer: "I'd rather you hadn't copied the client on that email.",
    },
    {
      kind: "gap",
      prompt: "Not once ___ the memo acknowledge who signed off on the skipped testing.",
      answer: "does",
      hint: "fronted negative adverbial, present simple",
    },
    {
      kind: "match",
      prompt: "Match each chunk to the move it makes in an argument.",
      pairs: [
        ["take issue with", "disagree with it on the record"],
        ["a foregone conclusion", "an outcome settled before it began"],
        ["bear the brunt of", "take the worst of it without choosing it"],
        ["lose sight of", "stop noticing the thing that mattered"],
        ["by no means", "emphatically not, said with care"],
      ],
    },
    {
      kind: "choice",
      prompt: "Which version puts the blame on the silence rather than on the delay?",
      options: [
        "We delayed the launch and nobody explained why.",
        "It was the silence around the delay that damaged trust.",
        "The delay damaged trust because of the silence.",
        "Trust was damaged by the delay and by the silence.",
      ],
      answer: 1,
    },
    {
      kind: "choice",
      prompt:
        "The testing was cut and the memo never says so. Which sentence gives the likeliest explanation without accusing anyone?",
      options: [
        "Somebody must have decided the tests were not worth the delay.",
        "Somebody cut the testing.",
        "The testing was cut deliberately.",
        "You cut the testing.",
      ],
      answer: 0,
    },
  ],
  production: {
    instruction:
      "Tell me about a decision you defended at the time and would not defend now. Give me what you said then, what you would say now, and where the emphasis falls in each version.",
    writtenInstruction:
      "Write about a decision you defended at the time and would not defend now. Set out what you said then, what you would say now, and where the emphasis falls in each version.",
    requirements: [
      "Use the unreal past at least once, as a reproach or a regret.",
      "Use one cleft, and say out loud which word carries the weight.",
      "Take two items from the vocabulary list and use them as they were taught.",
    ],
    model:
      "At the time I said we had no choice but to ship. What I would say now is that it's time we stopped calling a decision a constraint — we cut the testing ourselves, and a half-hearted attempt to explain that in a footnote fooled nobody. With the benefit of hindsight the risk was a foregone conclusion.",
  },
  wrapUp: {
    achieved:
      "You can now move a fact out of plain reporting into unreal time or a cleft, and hear where the stress has to land for the structure to mean anything.",
    nextStep:
      "Take the memo from the dialogue and rewrite its opening two sentences as a what-cleft and an it-cleft, then read both aloud and record which one you would send.",
    watchFor: [
      "Articles slipping in front of abstract nouns in exactly the sentences they have just made more formal: the silence, a decision, the testing.",
      "Register drift in the other direction — it-clefts and by no means creeping into conversation where a plain sentence would be braver.",
      "Stress spread evenly across a cleft, which leaves the structure correct and the meaning lost.",
    ],
  },
};
