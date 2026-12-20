/*
 * C1 trial lesson: clefting, and the nuclear stress that makes a cleft mean
 * anything at all. Cut to the twenty-minute trial shape: the paid lesson takes
 * the same point through unreal past and register, which is twice the practice.
 */

import type { TrialLesson } from "../types";

export const C1_LESSON: TrialLesson = {
  level: "C1",
  title: "The Sentence Under the Sentence",
  promise:
    "By the end you can say what you meant rather than what happened, using unreal past and cleft sentences to put the weight exactly where you want it.",
  durationMin: 20,
  focus:
    "C1 is where fluency stops being the problem: you can already report events, and this level is about judgement, how much to put on the record, how blunt to be, and which word the listener will remember.",
  stages: [
    {
      name: "Warm-up: what did you actually mean?",
      minutes: 3,
      teacher:
        "Ask for one thing the student said last week that they would phrase differently now. Write both versions on the board and ask which one the other person probably heard.",
      student:
        "Gives one real sentence and says what they wish they had said instead.",
      script: {
        say: "We begin with something you have already said this week. Give me one sentence you put to a colleague in the last few days that you would phrase differently now; say it exactly as it came out, then tell me what you actually meant.",
        ask: "Which version would the person you said it to have heard, the one you used or the one you meant?",
        ifStuck:
          "Keep it small and concrete. Finish this for me: last week I told someone that, and what I really wanted to say was this.",
        explain: [
          "A sentence you would take back is rarely ungrammatical; what failed was where the weight sat, and the listener kept the word that landed hardest.",
          "Ask which word the other person threw back at you a day later, because that is where your sentence put its emphasis rather than where you intended it.",
          "Changing the verb softens your mood, while moving the structure changes who the sentence is about, and the second one is what a room remembers.",
        ],
        practice: {
          instruction:
            "Three lines, one at a time. Say each again so the weight sits where I ask, and keep the facts untouched.",
          items: [
            "You said the delay was not really our fault. Say your intended meaning without excusing anyone.",
            "You said the numbers were roughly fine. Say it as a judgement you stand behind.",
            "You said we could maybe look at it later. Say it as a request that carries a deadline.",
          ],
          answers: [
            "We delayed it, and the reason we gave did not hold.",
            "The numbers hold, and I would sign off on them today.",
            "I need us to reopen this before Thursday.",
          ],
        },
      },
    },
    {
      name: "Vocabulary: nine chunks that do the arguing",
      minutes: 4,
      teacher:
        "Take the nine chunks in three groups of three. Say each, have the student say it back, then ask for one true sentence about their own team. Circle the chunk, not the single word.",
      student:
        "Repeats the chunk, then makes one true sentence with it, keeping the chunk intact.",
      script: {
        say: "These nine chunks are the ones a memo is actually built from. I say each one, you say it back, then you use it about your own team. Keep the chunk whole; the moment you rebuild it word by word, it stops sounding like a person who has thought about it.",
        ask: "Which of these have you heard in your own office, and which one would you never say out loud?",
        ifStuck:
          "Repeat after me first, no sentence yet. At the expense of. Your turn. Now one about a deadline you hit: we hit the date at the expense of.",
        explain: [
          "These are chunks, not vocabulary, and each one carries an argument rather than a meaning, so you learn the whole move and not the words inside it.",
          "Some of them accuse and some of them hedge: call into question, take issue with, play devil's advocate. Choose by how much you want to put on the record.",
          "Russian has a close translation for every one of them, and the translation is usually blunter than the English, so use the chunk as it is given here.",
        ],
        practice: {
          instruction:
            "I say the start of a chunk, you finish it out loud. Four items, no notes.",
          items: [
            "There is a glaring ___ on page two.",
            "Only with the benefit of ___ does that look reckless.",
            "Let me play devil's ___ for a minute.",
            "We hit the date at the ___ of the testing.",
          ],
          answers: ["omission", "hindsight", "advocate", "expense"],
        },
      },
    },
    {
      name: "Dialogue: the memo, ten minutes before the board",
      minutes: 3,
      teacher:
        "Read the dialogue aloud once at normal speed while the student listens without reading. Then ask which line would survive being pasted into the memo unchanged, and read Nadia's part together.",
      student:
        "Listens first, answers the register question, then reads Nadia aloud.",
      script: {
        say: "Two colleagues are turning a failed launch into a memo, and the board reads it in ten minutes. Just listen the first time, no reading along. Listen for which lines sound spoken and which ones could go into the document as written.",
        ask: "Which of Nadia's lines could go into the memo unchanged, and what makes the others unfit for it?",
        ifStuck:
          "I will read her first two lines again. Stop me at the sentence you could paste into a memo without editing a word.",
        explain: [
          "Spoken lines carry their weight through pronouns and contractions, and memo lines replace both, which is why a pasted sentence reads as casual rather than careless.",
          "A cleft is the bridge between the two registers: it adds formality without adding content, so the split sentence survives a document that the flat one does not.",
          "The adverbs are where the register breaks, and every probably or anyway is a signal that the speaker was still thinking while talking.",
        ],
        practice: {
          instruction:
            "Three lines from the dialogue. Tell me which would reach the board unchanged, then put the others in written English.",
          items: [
            "The tone, probably.",
            "It is the silence that worries me.",
            "Cut it. Let the timeline do the apologising.",
          ],
          answers: [
            "Unfit, hedge and fragment: the memo's tone concerns us more than its content.",
            "Survives unchanged: already a cleft with a full subject and verb.",
            "Unfit: we propose removing the apology and letting the timeline speak for itself.",
          ],
        },
      },
    },
    {
      name: "Grammar: the cleft, and where the weight sits",
      minutes: 6,
      teacher:
        "Take one flat complaint and split it two ways on the board, first with it was the blank that, then with what I object to is. Ask which half the listener will quote back, then let the student split the same fact both ways.",
      student:
        "Splits one complaint two ways and names which half now carries the blame.",
      script: {
        say: "One flat complaint, split two ways. First with it was the silence that, then with what I object to is. The facts stay identical in both versions; only the weight moves, and you are the one who decides where it belongs.",
        ask: "Which half of the split sentence is the listener going to repeat back to you afterwards?",
        ifStuck:
          "Do the it-cleft by hand: it was, then the thing that annoyed you, then that, then the rest. Put the annoying noun first and I will take the sentence from there.",
        explain: [
          "An it-cleft splits one fact into two halves: the noun after it was carries the blame, and everything after that becomes background the listener already accepts.",
          "The what-cleft reverses the order, so the complaint lands in the first half and is states it as a finding rather than an accusation against a person.",
          "The grammar does nothing until the voice agrees with it, because a cleft with the stress in the wrong place sounds like a flat sentence with extra words.",
        ],
        practice: {
          instruction:
            "Four flat statements. Split each as an it-cleft, then as a what-cleft, and say which half you would defend.",
          items: [
            "The pilot overran its budget because the scope grew.",
            "Gregor used the phrase resource constraints, and that annoyed me.",
            "The board will not forgive finding out afterwards.",
            "Nobody in the memo admits who cut the testing.",
          ],
          answers: [
            "It was the scope that overran the budget, not the pilot. What overran the budget was the scope.",
            "It was the phrase resource constraints that annoyed me. What I object to is the phrase resource constraints.",
            "It is finding out afterwards that the board will not forgive. What the board will not forgive is finding out afterwards.",
            "It was nobody in the memo who admitted it. What the memo never states is who cut the testing.",
          ],
        },
      },
    },
    {
      name: "Production: the decision you would defend differently",
      minutes: 4,
      teacher:
        "Set the production task, listen without interrupting, then replay the two sentences where the emphasis sat in the wrong place and have the student re-say them.",
      student:
        "Speaks for two minutes, then re-says the sentences the tutor flagged.",
      script: {
        say: "Last part, and it is yours. Tell me about a decision you defended at the time and would not defend now: what you said then, what you would say now, and where the emphasis falls in each version. Two minutes, no notes, and I will not interrupt you once.",
        ask: "In the version you would say now, which word are you most hoping I remember?",
        ifStuck:
          "Then give me thirty seconds and one sentence each. At the time I said this, and now I would say this.",
        explain: [
          "A decision you defended reads differently once you stop defending it, and the honest version usually moves the blame from circumstance onto a choice somebody made.",
          "Use the unreal past for what you would have done differently and a cleft for what you want remembered; one of each is enough for two minutes.",
          "Say your version twice with the stress in different places, because the word you leave the weight on is the word I will quote back to you.",
        ],
        practice: {
          instruction:
            "Three sentences of your own, thirty seconds each. Say the old version, then the version you would defend now, with a stated emphasis.",
          items: [
            "Take something you approved under pressure and say what you would have done instead.",
            "Take a deadline that slipped and name the decision rather than the circumstance.",
            "Take a decision you still defend and state which word must carry the weight.",
          ],
          answers: [
            "At the time I said the date was fixed; what I would say now is that it is time we admitted we set it ourselves.",
            "It was not the supplier who slipped the date, it was our own sign-off that came three weeks late.",
            "I stand by the cut, and the word that carries it is late: we shipped LATE rather than badly.",
          ],
        },
      },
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
      en: "with the benefit of hindsight",
      translation: "оглядываясь назад",
      example:
        "Only with the benefit of hindsight does the first quarter look like a warning.",
    },
    {
      en: "take issue with",
      translation: "возражать, оспаривать",
      example:
        "I take issue with the word unforeseen, since we saw it coming in March.",
    },
    {
      en: "play devil's advocate",
      translation: "играть роль адвоката дьявола",
      example:
        "Let me play devil's advocate for a minute: what if the client is right?",
    },
    {
      en: "at the expense of",
      translation: "за счёт чего-либо",
      example:
        "The team hit the date at the expense of the testing nobody had budgeted for.",
    },
    {
      en: "call into question",
      translation: "ставить под сомнение",
      example:
        "Two late deliveries were enough to call into question everything the supplier had promised.",
    },
    {
      en: "by no means",
      translation: "отнюдь не",
      example:
        "The plan is by no means reckless, but it is under-costed by a wide margin.",
    },
    {
      en: "lose sight of",
      translation: "упускать из виду",
      example:
        "We must not lose sight of the fact that nobody has read the contract.",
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
        speaker: "Gregor",
        text: "Let me play devil's advocate: if we admit the testing was cut, the board will ask who cut it.",
      },
      {
        speaker: "Nadia",
        text: "They will ask anyway. It is not the omission that will hurt us, it is the discovery of it afterwards.",
      },
      {
        speaker: "Gregor",
        text: "Fair. What I object to is the phrase resource constraints. It hides a decision behind a noun.",
      },
      {
        speaker: "Nadia",
        text: "Then name the decision. The deadline was met at the expense of quality, and the apology as drafted is a half-hearted attempt.",
      },
    ],
  },
  grammar: {
    name: "Clefting: moving the weight onto the word you want heard",
    rule: "A cleft splits one fact into two halves: it was the blank that puts the blame on the noun after it was, and what I object to is turns the complaint into a finding. The facts do not change, only which half a listener can quote back.",
    examples: [
      {
        correct:
          "It was the silence after the deadline that did the damage, not the delay itself.",
        note: "The cleft loads the blame onto the silence and takes it off the delay.",
      },
      {
        correct: "What the board will not forgive is finding out in the memo.",
        note: "A what-cleft puts the real complaint in the first half, where it cannot be missed.",
      },
      {
        correct: "It is not the omission that will hurt us, it is the discovery.",
        note: "Two clefts in one sentence contrast the two halves and settle which one matters.",
      },
    ],
  },
  pronunciation: {
    name: "Nuclear stress: putting the weight on the word that means it",
    guidance:
      "A cleft only works if the voice lands where the grammar points: the prominent word carries the new information, and moving it earlier tells the listener to compare, correct or doubt. Russian-L1 speakers tend to spread the stress evenly, which flattens the implicature the structure just built.",
    contrasts: [
      {
        target: "It was the SILENCE that damaged trust.",
        contrast: "It was the silence that damaged TRUST.",
        note: "Stress first on silence and the sentence accuses; stress on trust and it merely narrates.",
      },
      {
        target: "What I object to is the PHRASE.",
        contrast: "What I object to is the phrase RESOURCE CONSTRAINTS.",
        note: "On phrase, the objection is to the wording; on the words themselves, it is to the content.",
      },
      {
        target: "Not ONCE did she apologise.",
        contrast: "Not once did SHE apologise.",
        note: "On once, the complaint is about frequency; on she, it is about her specifically.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "It was the omission on page two ___ did the damage, not the delay itself.",
      answer: "that",
      hint: "an it-cleft needs one joining word after the noun",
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
        "Which sentence states the complaint as a finding rather than as an accusation against a person?",
      options: [
        "What the memo never states is who cut the testing.",
        "You cut the testing and everyone here knows it.",
        "The testing was cut, and somebody signed it off.",
        "Whoever cut the testing should say so in writing.",
      ],
      answer: 0,
    },
    {
      kind: "match",
      prompt: "Match each chunk to the move it makes in an argument.",
      pairs: [
        ["take issue with", "disagree with it on the record"],
        ["play devil's advocate", "argue the other side on purpose"],
        ["at the expense of", "gained by costing something else"],
        ["by no means", "emphatically not, said with care"],
        ["lose sight of", "stop noticing the thing that mattered"],
      ],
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
      "At the time I said we had no choice but to ship. What I would say now is that it is time we stopped calling a decision a constraint: we cut the testing ourselves, and a half-hearted attempt to explain that in a footnote fooled nobody.",
  },
  wrapUp: {
    achieved:
      "You can move a fact out of plain reporting into a cleft, and you can hear where the stress has to land for the structure to mean anything.",
    nextStep:
      "Take the memo from the dialogue and rewrite its opening two sentences as a what-cleft and an it-cleft, then read both aloud and note which one you would send.",
    watchFor: [
      "Articles slipping in front of abstract nouns in exactly the sentences they have just made more formal: the silence, a decision, the testing.",
      "Register drift in the other direction, so it-clefts and by no means creep into conversation where a plain sentence would be braver.",
      "Stress spread evenly across a cleft, which leaves the structure correct and the meaning lost.",
    ],
  },
  playbook: {
    opening:
      "We have twenty minutes and one question worth the time: what did you mean, and what did the room hear? Take a sentence you said at work this week that you would sharpen now, and give me the version that came out of your mouth rather than the one you would like to have said.",
    closing:
      "You now have one structure and the habit of listening for the beat, and the habit is the part that will not stay in the lesson. Before the next call, rewrite the opening two sentences of the memo from our dialogue as a what-cleft and an it-cleft, read both aloud, and note which one you would actually send. The full lesson takes the same point through unreal past and register, with twice the practice.",
    correction:
      "Correct the form of the cleft every time it slips, and correct the article in front of the abstract noun, since the structure is what makes the noun feel formal. Correct misplaced nuclear stress on the spot by making them say the line twice. Let go of minor slips that do not change who gets the blame: a dropped auxiliary in fast speech, a preposition choice inside an idiom, and any vocabulary they reach for and get nearly right.",
    onScreen: [
      "The warm-up sentence, written twice: as they said it, and as they meant it.",
      "The two cleft frames, it was the blank that and what I object to is, with the blame-carrying half underlined.",
      "The three stress pairs, each written twice with the stressed word capitalised.",
    ],
  },
};
