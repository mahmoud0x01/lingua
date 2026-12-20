// B2 trial lesson: disagreeing at work without sounding rude — inversion after
// negative adverbials, plus the register gap Russian speakers carry into English.
import type { TrialLesson } from "../types";

export const B2_LESSON: TrialLesson = {
  level: "B2",
  title: "Disagreeing Without a Fight",
  promise:
    "By the end you can disagree with a colleague in a meeting, concede what is fair, and still land your point without the room turning cold.",
  durationMin: 45,
  focus:
    "B2 is not about new tenses for their own sake; it is about range and control — choosing the structure that sets the tone, and knowing that the same idea can be delivered as a verdict or as an offer.",
  stages: [
    {
      name: "Warm-up: a decision you pushed back on",
      minutes: 5,
      teacher:
        "Ask for a time the student disagreed with a decision at work. Let them say it their natural way, then repeat their sentence back in a more diplomatic form without explaining why yet.",
      student:
        "Describes the situation in three or four sentences and hears the difference between the two versions.",
    },
    {
      name: "Vocabulary: hedging and pushing back",
      minutes: 10,
      teacher:
        "Group the thirteen items into agreeing-with-a-doubt, disagreeing-softly, and refusing-cleanly. Ask the student to place each chunk in one group, then to use two of them about their own team.",
      student:
        "Sorts the chunks, notices that English disagreement almost always starts by giving something, then produces two true sentences.",
    },
    {
      name: "Dialogue: the launch date",
      minutes: 8,
      teacher:
        "Read the dialogue once. Then ask: who concedes first, who actually gets their way, and which line would have cost Elena the argument if Mark had said it differently.",
      student:
        "Answers on the level of intention rather than grammar, then reads Elena's part with the right amount of coolness.",
    },
    {
      name: "Grammar: not only, never, under no circumstances",
      minutes: 10,
      teacher:
        "Write Not only did we miss the deadline, but we also paid for it on the board and underline the inverted auxiliary. Show that the same sentence without inversion sounds flat, and that inversion is for emphasis, never for routine reporting.",
      student:
        "Transforms four flat sentences into inverted ones, then says one about their own project.",
    },
    {
      name: "Pronunciation: weak forms and where the stress lands",
      minutes: 5,
      teacher:
        "Drill the four contrasts. Keep can, was, for and of short and quiet, then move the stress across the same phrase to show how the meaning changes: I didn't say SHE was wrong.",
      student:
        "Repeats the phrases with weak forms, then shifts the stress to answer four quick questions.",
    },
    {
      name: "Controlled practice, then the pushback",
      minutes: 7,
      teacher:
        "Take the first three worksheet items together, then give the role play: student is against the date, teacher is the client-facing colleague. Do not rescue them mid-sentence.",
      student:
        "Works through the items, then holds their position for ninety seconds while conceding one point.",
    },
  ],
  vocab: [
    {
      en: "I see your point, but",
      translation: "понимаю, но",
      example:
        "I see your point, but the client has already announced the date publicly.",
    },
    {
      en: "that said",
      translation: "при этом",
      example:
        "The design is strong; that said, the form is still confusing to fill in.",
    },
    {
      en: "to be fair",
      translation: "справедливости ради",
      example:
        "The brief changed twice, and to be fair, we had also moved the date ourselves.",
    },
    {
      en: "a fair point",
      translation: "справедливое замечание",
      example:
        "That is a fair point and I will raise it with the client tomorrow.",
    },
    {
      en: "play devil's advocate",
      translation: "спорить ради проверки идеи",
      example:
        "Let me play devil's advocate for a minute: what happens if the beta is late?",
    },
    {
      en: "a subtle shift in tone",
      translation: "едва заметная смена тона",
      example:
        "There was a subtle shift in tone after she read the second paragraph.",
    },
    {
      en: "cope with pressure",
      translation: "справляться с давлением",
      example:
        "The smaller team simply cannot cope with pressure of that kind before a launch.",
    },
    {
      en: "a matter of principle",
      translation: "дело принципа",
      example:
        "For him it is a matter of principle, so logic will not move him.",
    },
    {
      en: "I'd rather not",
      translation: "я бы предпочёл не",
      example:
        "I'd rather not commit to a date before we have the test results.",
    },
    {
      en: "I'm afraid I can't",
      translation: "боюсь, я не могу",
      example:
        "I'm afraid I can't sign that off without a second opinion.",
    },
    {
      en: "to put it another way",
      translation: "иначе говоря",
      example:
        "The plan is risky — or, to put it another way, it could cost us the account.",
    },
    {
      en: "with all due respect",
      translation: "при всём уважении",
      example:
        "With all due respect, that estimate came before we had seen the data.",
    },
    {
      en: "where I'd push back is",
      translation: "где я бы возразил",
      example:
        "Where I'd push back is the assumption that the client will wait.",
    },
  ],
  dialogue: {
    setting: "A planning meeting, two colleagues and a launch date that cannot hold",
    lines: [
      {
        speaker: "Elena",
        text: "I want to launch on the fifteenth and fix whatever breaks afterwards.",
      },
      {
        speaker: "Mark",
        text: "I see your point, but I would rather not ship something we are ashamed of.",
      },
      {
        speaker: "Elena",
        text: "That is a fair point, except the client has already announced the date.",
      },
      {
        speaker: "Mark",
        text: "To be fair, they announced it before they had seen the testing report.",
      },
      {
        speaker: "Elena",
        text: "Fine. Let me play devil's advocate then. If we delay, who tells them?",
      },
      {
        speaker: "Mark",
        text: "Where I'd push back is the idea that a delay is the bigger risk.",
      },
      {
        speaker: "Elena",
        text: "Not only would we lose the announcement, we would also look like we cannot cope with pressure.",
      },
      {
        speaker: "Mark",
        text: "With all due respect, one bad week is a matter of principle for them, not for us.",
      },
      {
        speaker: "Elena",
        text: "That said, I need a date I can promise on the call today.",
      },
      {
        speaker: "Mark",
        text: "Offer the fifteenth for the beta, or to put it another way, a version nobody pays for yet.",
      },
      {
        speaker: "Elena",
        text: "I'm afraid I can't promise that alone, but I will take it to them.",
      },
      {
        speaker: "Mark",
        text: "Do. And notice the subtle shift in tone when you say beta instead of launch.",
      },
    ],
  },
  grammar: {
    name: "Inversion with negative adverbials",
    rule: "When a sentence opens with a negative adverbial — not only, never, rarely, under no circumstances, no sooner — the subject and auxiliary swap, as in a question. The structure adds force, so it belongs to a deliberate argument, not to a neutral report.",
    examples: [
      {
        correct:
          "Not only did we miss the deadline, but we also paid for the reprint.",
        wrong: "Not only we missed the deadline, but we also paid for the reprint.",
        note: "Not only at the front forces did we, exactly as a question would.",
      },
      {
        correct:
          "Under no circumstances should we promise a date we cannot hold.",
        note: "The fronted negative phrase pulls should before the subject.",
      },
      {
        correct:
          "No sooner had she sent the email than the client called back.",
        note: "The past perfect inverts as had she, and no sooner pairs with than, not when.",
      },
    ],
  },
  pronunciation: {
    name: "Weak forms, and stress that carries the argument",
    guidance:
      "Russian speakers give can, was, for and of their full value and stress every word fairly evenly, which makes a polite disagreement sound like a list of demands. Squeeze the grammar words into a schwa and put the weight on the one word that carries the point.",
    contrasts: [
      {
        target: "I can promise that",
        contrast: "I can't promise that",
        note: "The negative is carried by the vowel and the final t, not by extra volume; both need can as a short weak form.",
      },
      {
        target: "It was a fair point",
        contrast: "It WAS a fair point",
        note: "Weak was is almost invisible; stressing it is how English says the opposite is now true.",
      },
      {
        target: "wait for the report",
        contrast: "wait FOR the report",
        note: "For reduces to a schwa before a consonant; stressing it points at the purpose, not the object.",
      },
      {
        target: "a subtle shift in tone",
        contrast: "a sub-tle shift in tone",
        note: "Keep the b silent and run shift in together, so the phrase lands on tone.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Not only ___ we miss the deadline, but we also paid for the reprint.",
      answer: "did",
      hint: "invert the auxiliary, as in a question",
    },
    {
      kind: "choice",
      prompt: "Which reply refuses cleanly without sounding harsh?",
      options: [
        "No. That is impossible.",
        "I'm afraid I can't sign that off without a second opinion.",
        "You are wrong, and you know it.",
        "Do it again properly.",
      ],
      answer: 1,
    },
    {
      kind: "match",
      prompt: "Match each blunt line to the version you could say in a meeting.",
      pairs: [
        ["You are wrong.", "I see your point, but I read it differently."],
        ["No.", "I'm afraid I can't agree to that today."],
        ["This plan will fail.", "Where I'd push back is the timeline."],
        ["Lower the price.", "I wonder whether the price is the real issue."],
        ["Do it again.", "Would it be worth looking at it once more?"],
      ],
    },
    {
      kind: "transform",
      prompt:
        "Begin with the negative adverbial: We rarely see a shift in tone like that.",
      answer: "Rarely do we see a shift in tone like that.",
    },
    {
      kind: "gap",
      prompt: "Under no circumstances ___ we promise a date we cannot hold.",
      answer: "should",
      hint: "a modal of obligation, inverted with the subject",
    },
    {
      kind: "choice",
      prompt:
        "Your colleague says the date is too early. Which reply concedes something and then disagrees?",
      options: [
        "I completely disagree and I will not discuss it.",
        "Fine, cancel the launch.",
        "That is a fair point, but the client has already announced it.",
        "You always worry too much.",
      ],
      answer: 2,
    },
  ],
  production: {
    instruction:
      "Role play: your manager wants to promise a launch date you think is unsafe. Argue for a delay without damaging the relationship.",
    writtenInstruction:
      "Your manager wants to promise a launch date you think is unsafe. Write your reply arguing for a delay without damaging the relationship.",
    requirements: [
      "Concede one real point before you disagree, using that said or a fair point.",
      "Use one inversion with a negative adverbial for your strongest sentence.",
      "Refuse one thing cleanly with I'm afraid I can't, then offer an alternative.",
    ],
    model:
      "I see your point, and to be fair, the client has been waiting since spring. That said, not only would we ship something half-tested, but we would also be the team that promised twice. I'm afraid I can't sign off on the fifteenth. Where I'd push back is the assumption that the announcement matters more than the product, so what if we offer them a beta on the fifteenth and the full launch a fortnight later? To put it another way, we lose two weeks of noise, not the account.",
  },
  wrapUp: {
    achieved:
      "The student can concede a point, disagree, and refuse something all in one turn, with inversion used once for force rather than decoration.",
    nextStep:
      "Set the worksheet, plus a voice note of the role play, sixty seconds, so the tone can be checked without the pressure of the call.",
    watchFor: [
      "Bare refusals that arrive without any hedge: No, That is impossible, You are wrong.",
      "Inversion attempted without the auxiliary, as in Not only we missed the deadline.",
      "Reflexive overuse such as I feel myself confident, which turns up again under pressure.",
    ],
  },
};
