/*
 * C2 trial lesson: connotation, restriction and irony — no new grammar, only
 * the control that separates a fluent near-miss from the word that was meant.
 *
 * Twenty minutes, five stages. The forty-minute lesson repeats the connotation
 * work across an eight-pair set and adds a second production; the trial keeps
 * the sharpest pair, the collocation test and one verdict the student delivers
 * twice.
 */

import type { TrialLesson } from "../types";

export const C2_LESSON: TrialLesson = {
  level: "C2",
  title: "Correct, But Not What You Meant",
  promise:
    "By the end you can hear the difference between two options that are both correct and choose the one that means exactly what you meant.",
  durationMin: 20,
  focus:
    "C2 is not more grammar: at this level the errors that survive are tonal — a word that fits the sentence and not the situation, or a collocation that is one shade off, and the listener registers it without being able to say why.",
  stages: [
    {
      name: "Warm-up: two correct answers",
      minutes: 3,
      teacher:
        "Put two sentences with a swapped near-synonym on the board and ask which one the student would trust less. Do not name the words yet; let them argue from instinct first.",
      student: "Picks a version and says what it makes them assume about the writer.",
      script: {
        say: "I have two sentences on the screen. Both are grammatical, both are true, and I would not trust them equally. Read them once, then tell me which one you believe less — before you explain why.",
        ask: "Which sentence makes you assume something about the person who wrote it?",
        ifStuck:
          "Start with the one you would rather receive in an email. Then tell me what the other one quietly does to you.",
        explain: [
          "Both sentences are true and both are grammatical, which is the whole problem. Accuracy is not what separates them.",
          "One of them is saying something about the writer that it never states: a judgement, a distance, a hint that the reader should already know.",
          "At this level the error is not a wrong word. It is the right word in a room where it does not belong.",
        ],
        practice: {
          instruction: "Three quick judgements, out loud, one sentence each.",
          items: [
            "Which of the two would you trust less, and in one word: why?",
            "If this had been written about you, would you be annoyed?",
            "Which word did the work?",
          ],
          answers: [
            "Accept any single word that names the judgement: cold, dismissive, careful, smug.",
            "Either answer is fine, as long as they name the sentence that caused it.",
            "The near-synonym, not the verb. If they name the wrong word, that gap is the lesson.",
          ],
        },
      },
    },
    {
      name: "Connotation: the word that keeps company",
      minutes: 4,
      teacher:
        "Work through the diligent and industrious pair, then the two words in the vocabulary list that carry a verdict. For each, ask what company the word keeps, then have the student state the judgement they want and pick accordingly.",
      student:
        "Sorts each pair by who would say it and about whom, then defends one choice.",
      script: {
        say: "Here are two words that mean hard-working, and I would not use them in the same sentence. Tell me who uses each one, and about whom, before you decide which you would want in your own reference.",
        ask: "Which of these two would you rather have written about you, and what would the other one imply?",
        ifStuck:
          "Take one pair only. 'Diligent' and 'industrious' both mean hard-working. Which one would you put in a reference letter, and which in a warning?",
        explain: [
          "A word keeps company. Learn the company and you learn the meaning the dictionary will not give you.",
          "Diligent is what you write about someone you are describing from a distance. Industrious is a slightly old-fashioned word that now sounds like a report.",
          "So the test is not 'is this word correct'. It is 'who would say this, and about whom, and would they say it to your face'.",
        ],
        practice: {
          instruction: "One word each, out loud. Just pick, then say who would say it.",
          items: [
            "A colleague's work is good. Say it so it sounds like praise.",
            "Same work. Say it so it sounds like a formal record.",
            "Same work. Say it so it sounds like you are withholding something.",
          ],
          answers: [
            "Strong, reliable, did a good job.",
            "Diligent, conscientious, performed to the required standard.",
            "Adequate, competent, or praise only the effort, which is the quiet version of a verdict.",
          ],
        },
      },
    },
    {
      name: "Collocation: fine and never said",
      minutes: 3,
      teacher:
        "Show the make and do contrast, then two pairs from the list. Ask the student to say each sentence out loud and report where the ear complains rather than quoting a rule.",
      student:
        "Corrects the collocations and explains the restriction in their own words.",
      script: {
        say: "These sentences are grammatically fine and nobody would ever say them. Read each one out loud and tell me where your ear complains — not the rule, the complaint.",
        ask: "What is the word that wants to be next to this one instead?",
        ifStuck:
          "Do the first one only: 'make a decision' but 'do a mistake'. Say both out loud and tell me which one your mouth already knows.",
        explain: [
          "Collocation is the rule no grammar book states: certain words are allowed next to certain others and the rest are technically fine and never said.",
          "You can make a decision and do a mistake, and the second one will be corrected by someone who cannot tell you why. The reason is usage, not logic.",
          "The practical test is hear it once. If you have never heard the pair, assume it is wrong and use the word you have heard instead.",
        ],
        practice: {
          instruction:
            "Read each line out loud, then say the version a native speaker would use. Three items.",
          items: [
            "I want to do a decision today.",
            "He did a lot of progress this month.",
            "The pilot was a qualified success, which is what people say when they mean it failed.",
          ],
          answers: [
            "I want to make a decision today.",
            "He made a lot of progress this month.",
            "Correct as it stands — qualified success is the fixed phrase, and the sentence is already doing the ironic work.",
          ],
        },
      },
    },
    {
      name: "Irony: the grammar that accuses",
      minutes: 6,
      teacher:
        "Take one neutral sentence about a failure and mark it three ways: understatement, inversion after a negative adverbial, and noun-phrase fronting. Ask which one sounds sarcastic and why the grammar alone does not decide. Then model the same line flat and wide so pitch, not wording, does the accusing.",
      student:
        "Reproduces the versions, identifies the ironic one, then repeats the line twice with different pitch ranges.",
      script: {
        say: "One neutral sentence about a failure, and I'll mark it three ways. Same facts every time. Listen for the one where the grammar does the accusing and the words stay innocent.",
        ask: "Which of the three can only be read ironically, whatever tone I use?",
        ifStuck:
          "Read the third one again, the one that starts with the noun phrase. Say it in a completely flat voice and tell me if the sarcasm survives.",
        explain: [
          "Irony is not a tone of voice laid on top of a sentence. Certain structures make the accusation unavoidable, and the reader supplies the tone themselves.",
          "Fronting the noun phrase puts the failure at the start, where the sentence has to live with it. Inversion after a negative adverbial does the same work a beat later, and it sounds like a person being careful.",
          "Tone only carries irony when the words leave room for it. If the sentence is already a verdict, a flat voice reads as contempt and a warm voice reads as cruelty.",
        ],
        practice: {
          instruction: "Three lines, out loud. First read it, then say it flat, then say it wide.",
          items: [
            "It was a qualified success.",
            "Rarely have I read a report so thorough.",
            "The timing could have been better.",
          ],
          answers: [
            "Flat keeps the verdict and the exit; wide turns it into encouragement, which is a different sentence.",
            "Inverted, so the sentence is already ironic before the voice arrives. A wide range makes it plainly sarcastic.",
            "Understatement: flat is damning, wide is forgiving. The student should hear that the words did not change.",
          ],
        },
      },
    },
    {
      name: "Production: the verdict you actually send",
      minutes: 4,
      teacher:
        "Stay silent while it runs. Note the two places where the student reaches for the safer word, since those are the level's real gaps.",
      student:
        "Delivers two versions of the same judgement and defends both choices.",
      script: {
        say: "Last part, and it's yours. Give me a real judgement you have had to deliver, a review or a verdict on someone's work, twice: once safe, once with the edge on it. I won't interrupt either one.",
        ask: "Which version would you actually send, and what are you paying for it?",
        ifStuck:
          "Just one line to start: say the good news and the bad news in the same sentence, and let me hear which half you softened.",
        explain: [
          "You have twenty minutes of vocabulary behind you, so use three of those phrases rather than inventing new ones. The point is control, not range.",
          "The safe version is not the failure here. Sending the safe version when you meant the other one is the failure.",
          "The last question is the real test at this level: every choice about how to phrase a judgement has a price, and a C2 speaker knows what they are paying.",
        ],
        practice: {
          instruction:
            "One judgement, said twice, then two questions answered in a sentence each.",
          items: [
            "Say a verdict on someone's work twice: once kind, once exact.",
            "Which one would you send, and what does the other one cost you?",
            "Which phrase from today did you use, and did it keep its tone?",
          ],
          answers: [
            "Look for the same facts in both versions, with only the shading moving. If the facts change, it is a rewrite, not a register shift.",
            "Either answer is fine if the cost is named: the kind version costs precision, the exact one costs the relationship.",
            "Accept any of the nine phrases used accurately. A phrase used backwards is the feedback for this stage.",
          ],
        },
      },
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
      example:
        "The report's conclusion is faintly damning: it praises his diligence and nothing else.",
    },
    {
      en: "a backhanded compliment",
      translation: "сомнительный комплимент",
      example:
        "Saying the draft was surprisingly clean was a backhanded compliment and he knew it.",
    },
    {
      en: "damn with faint praise",
      translation: "хвалить с оговоркой",
      example:
        "To damn with faint praise is the surest way to end a career without ever saying so.",
    },
    {
      en: "the irony is not lost on me",
      translation: "иронию я оценил",
      example:
        "I spent the morning warning people about exactly this, so the irony is not lost on me.",
    },
    {
      en: "a studied indifference",
      translation: "нарочитое безразличие",
      example:
        "He answered every question, and a studied indifference to the results convinced nobody.",
    },
    {
      en: "a token gesture",
      translation: "жест для вида",
      example: "Free coffee in the break room is a token gesture next to a pay freeze.",
    },
    {
      en: "a qualified success",
      translation: "успех с оговорками",
      example:
        "The pilot was a qualified success, which is what people say when they mean it failed.",
    },
    {
      en: "with a straight face",
      translation: "с невозмутимым видом",
      example:
        "He said the deadline had always been realistic, and he said it with a straight face.",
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
        text: "It is a studied indifference: they read all of it and were careful to sound unmoved.",
      },
      {
        speaker: "Pavel",
        text: "Then quote myself and be done. My line was faintly damning too, and I wrote it with a straight face.",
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
        contrast: "It was a qualified success. (final rise)",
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
      kind: "match",
      prompt: "Match each phrase to the judgement it hides.",
      pairs: [
        ["a token gesture", "this costs them nothing"],
        ["a qualified success", "it did not work and nobody will say so"],
        ["a studied indifference", "the calm is a performance"],
        ["a backhanded compliment", "it praises and wounds at once"],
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
  ],
  production: {
    instruction:
      "Give me two verdicts on the same thing, a film, a manager, or a policy you have lived with, one where you are being kind and one where you are being exact. Then tell me which one you would say to their face and why.",
    writtenInstruction:
      "Write two verdicts on the same thing, a film, a manager, or a policy you have lived with, one where you are being kind and one where you are being exact. Then name the one you would say to their face, and why.",
    requirements: [
      "Use three phrases from the list, and keep their tone intact rather than softening them.",
      "Mark your pitch range on at least one line: say it twice, once flat and once wide, and tell me which you mean.",
      "No new grammar. Keep the structures plain and let the vocabulary carry the judgement.",
    ],
    model:
      "The policy was a qualified success, which is what people say when they mean it cost more than it returned. Read plainly, it sounds like a verdict; said warmly, it sounds like a man being generous with someone else's money. I would send the exact one to the committee and the kind one to the people who have to run it, and I would know exactly which of the two I was buying.",
  },
  wrapUp: {
    achieved:
      "The student can name the judgement a near-synonym makes, hear where a collocation is barred, and use pitch rather than volume to carry irony.",
    nextStep:
      "Write three verdicts on the same thing, one per register, and mark which word is doing the judging in each.",
    watchFor: [
      "Reaching for the neutral word under pressure, which erases the judgement instead of delivering it.",
      "Collocations that are grammatically legal and idiomatically absent, missed because the student reasons from meaning.",
      "Carrying the pitch fall too hard to the bottom, which turns understatement into hostility.",
    ],
  },
  playbook: {
    opening:
      "Thanks for making the time. We've got twenty minutes, and I'm going to teach rather than interview you, so you'll be doing most of the talking. This is a level where being understood stops being the problem and being understood exactly becomes it. If I go too fast, interrupt me in English or Russian.",
    closing:
      "Here's where that puts you: you can already hear that two correct words are not the same word, which is the whole of C2 vocabulary work. What is still costing you is the neutral word arriving first under pressure. I'll send the worksheet tonight, and a full lesson is forty minutes, so there is twice the practice in it and a second production task.",
    correction:
      "Correct in one wave at the end of a stage, and only where the wording changed the meaning: a near-synonym that delivered the wrong judgement, a collocation nobody says, and pitch that turned a verdict into a compliment. Leave grammar alone unless it obscures the judgement, and never correct during the final two versions.",
    onScreen: [
      "This playbook, on the stage the student is on.",
      "The vocabulary table, so the phrases are visible while they speak.",
      "A blank side panel for the four pairs, sorted by the student.",
    ],
  },
};
