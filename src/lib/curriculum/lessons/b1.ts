// B1 trial lesson: telling a story with a past perfect timeline, and the
// prepositions Russian speakers drop or swap mid-sentence.
//
// Twenty minutes, five stages: warm-up, chunks, dialogue, grammar, production.
// Everything here is cut to fit that clock — the shop version of this lesson is
// forty minutes and carries a second round of controlled practice, which is
// exactly what the trial is selling rather than giving away.
import type { TrialLesson } from "../types";

export const B1_LESSON: TrialLesson = {
  level: "B1",
  title: "Telling a Story That Lands",
  promise:
    "By the end you can tell a two-minute story about something that happened to you, in the right order, and hold the listener to the last line.",
  durationMin: 20,
  focus:
    "B1 is the level where you stop building single sentences and start steering a conversation: ordering events, saying what happened before what, and reaching for the right preposition instead of the one your first language offers.",
  stages: [
    {
      name: "Warm-up: one thing that went wrong",
      minutes: 3,
      teacher:
        "Ask for one small thing that went wrong this week. Do not correct yet; write two or three of the student's sentences on the board exactly as said, because you come back to them in the last stage.",
      student:
        "Answers with two or three sentences, however rough, and listens for the gaps afterwards.",
      script: {
        say: "Before we start properly, tell me about one small thing that went wrong this week. Not a disaster — something annoying. I'll write what you say on the screen, so don't do my job and fix it for me.",
        ask: "Which part of that did you already tell me in the right order?",
        ifStuck:
          "Give me one sentence only: what happened, and where you were. I'll ask for the next part myself.",
        explain: [
          "We're not doing a grammar point yet. I want to hear how you tell it when nobody is correcting you.",
          "Notice where you pause. The pause usually marks the part you're translating in your head instead of saying.",
          "Keep that story — it's the material we come back to at the end, so nothing you say here is wasted.",
        ],
        practice: {
          instruction: "Two quick questions before we move on, answered out loud.",
          items: [
            "In one sentence: what went wrong?",
            "How many sentences did you just use?",
            "Was it easy or hard to tell it in English?",
          ],
          answers: [
            "Accept any one clear sentence that names the event.",
            "Two or three is the target; more is fine.",
            "Either answer works — what matters is that they name it.",
          ],
        },
      },
    },
    {
      name: "Vocabulary: chunks with prepositions",
      minutes: 4,
      teacher:
        "Take the nine chunks in three groups of three. Say each one, have the student say it back, then ask for one true sentence about their week. Circle the small word every time: depends on, wait for, explain it to.",
      student:
        "Repeats the chunk, then makes one true sentence with it, keeping the preposition attached.",
      script: {
        say: "These chunks all travel with a small word attached. I'll say each one, you say it back, then you use it about your own week. Watch the little word — that's the part that moves to the wrong place when you're talking fast.",
        ask: "Which of these did you already know, and which one had the wrong preposition in your head?",
        ifStuck:
          "Just repeat after me first — no sentence yet. Depends on. Your turn. Now one about work: it depends on…",
        explain: [
          "These are chunks, not single words. You learn the small word with the big one, because that pair is what your first language gets wrong.",
          "The pattern is fixed: it depends on, wait for, discuss it with. You cannot swap the small word for a different one and stay right.",
          "Russian often drops that word or uses a direct translation, so trust the chunk as I say it rather than translating it back.",
        ],
        practice: {
          instruction: "I'll say the start, you finish the chunk out loud. Four items.",
          items: [
            "It depends ___ the weather.",
            "I'm waiting ___ my brother.",
            "Can I discuss it ___ you?",
            "It turned ___ that we knew each other.",
          ],
          answers: ["on", "for", "with", "out"],
        },
      },
    },
    {
      name: "Dialogue: the car and the wedding",
      minutes: 3,
      teacher:
        "Read the dialogue aloud once at normal speed while the student listens without reading. Then ask three questions about order: what had happened before they left the house, how long they waited, how they arrived.",
      student:
        "Follows the story, answers the order questions, then reads Mark's part aloud.",
      script: {
        say: "I'm going to read you a short story about a car and a wedding. Just listen the first time — don't read along. Listen for what happened before what.",
        ask: "So which came first: them leaving the house, or the car breaking down?",
        ifStuck:
          "I'll read the first two lines again. Stop me at the moment the trouble actually starts.",
        explain: [
          "This is a story about a journey that went wrong. Everything else in today's lesson comes out of it, so listen to the order rather than the details.",
          "Two of these sentences describe something that happened before the story starts. That is the difference we look at in the next stage.",
          "You'll read Mark's part in a moment, so follow the rhythm now. Mark stays calm while he is describing a disaster.",
        ],
        practice: {
          instruction: "Three questions on the story, out loud, no notes.",
          items: [
            "Which came first: leaving the house, or the car breaking down?",
            "How long did they wait?",
            "How did they get to the wedding in the end?",
          ],
          answers: [
            "The car had broken down before they left the house.",
            "They waited two hours for a truck.",
            "Someone drove them, so they arrived late but in time for the cake.",
          ],
        },
      },
    },
    {
      name: "Grammar: past perfect for the earlier event",
      minutes: 6,
      teacher:
        "Put two events on the board out of order and ask which happened first. Show that the earlier one takes had plus the past participle. Then do four quick oral pairs: By the time I arrived, the film had started.",
      student:
        "Labels which event came first, then reformulates the teacher's pairs aloud.",
      script: {
        say: "Two things happened, but I'm telling you the second one first. Listen: I got to the station at eight, but I had left my ticket at home. So which one actually happened first?",
        ask: "What's the difference between 'I left my ticket' and 'I had left my ticket'?",
        ifStuck:
          "Forget the grammar word for a second. Just say it with 'before': before I got to the station, I…",
        explain: [
          "When you tell a story you often need to jump backwards: this happened, but that had already happened.",
          "For the earlier event, English uses had plus the third form: had left, had started, had gone. The later event stays in the past simple.",
          "Get the order right and the listener follows you. Get it wrong and they will interrupt to ask which came first, which is how a story loses its momentum.",
        ],
        practice: {
          instruction:
            "I'll give you two events. Say one sentence, out loud, with the earlier one in the past perfect. Four items.",
          items: [
            "The film started. I arrived.",
            "She left the office. I called her.",
            "We ate dinner. He told us the news.",
            "They sold the flat. The prices went up.",
          ],
          answers: [
            "The film had started when I arrived.",
            "She had left the office when I called her.",
            "We had eaten dinner when he told us the news.",
            "They had sold the flat before the prices went up.",
          ],
        },
      },
    },
    {
      name: "Production: your story, one minute",
      minutes: 4,
      teacher:
        "Hand over the production task and let the student talk for one minute without interrupting; note errors on paper only. Then give them back the sentences you wrote in the warm-up and show the difference.",
      student:
        "Tells the story unaided while the teacher stays silent, then compares it with their first version.",
      script: {
        say: "Now it's just you. One minute, the story from the start of the lesson, and it has to have something that happened earlier inside it. I won't say a word until you finish.",
        ask: "Which sentence was the 'earlier' one, and did it come out with had in it?",
        ifStuck:
          "Use the story you gave me at the start. Just tell that one again, but put 'I had already…' in it once.",
        explain: [
          "Now the story is yours end to end: something that went wrong, with one earlier event inside it.",
          "I'm not going to interrupt. That is the point — you need to know what you sound like when nobody rescues the sentence.",
          "Afterwards we look at what you said in minute one and what you said now. That difference is the whole lesson.",
        ],
        practice: {
          instruction: "One minute only: tell the story, then answer two questions about it.",
          items: [
            "Tell the story again, in one minute, with at least one past perfect.",
            "Which sentence in your story was the earlier event?",
            "What would you say differently next time?",
          ],
          answers: [
            "Look for: a clear order, at least one had plus third form, and no more than a short pause.",
            "Usually the one with had in it — if there isn't one, that is the feedback for this stage.",
            "Accept anything they name; it shows they heard their own story.",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "it turned out that",
      translation: "оказалось, что",
      example:
        "We planned a quiet evening, but it turned out that half the office was coming.",
    },
    {
      en: "depends on",
      translation: "зависит от",
      example:
        "Everything depends on whether the client signs the contract this week.",
    },
    {
      en: "discuss it with",
      translation: "обсудить с",
      example:
        "I need to discuss it with my manager before I say yes to the new date.",
    },
    {
      en: "wait for",
      translation: "ждать",
      example:
        "We had to wait for a truck before anyone came to open the door.",
    },
    {
      en: "explain it to",
      translation: "объяснить кому-то",
      example:
        "Nobody ever bothered to explain it to me, so I did the wrong thing for a month.",
    },
    {
      en: "the trouble is",
      translation: "проблема в том, что",
      example:
        "The trouble is that we only have two days left and no plan.",
    },
    {
      en: "ended up",
      translation: "в итоге оказался",
      example:
        "We missed the last train and ended up walking home in the rain.",
    },
    {
      en: "out of the blue",
      translation: "неожиданно",
      example:
        "My old boss called me out of the blue after three years.",
    },
    {
      en: "on my own",
      translation: "сам, без помощи",
      example:
        "I had to fill in the whole form on my own and nobody helped me.",
    },
  ],
  dialogue: {
    setting: "Monday morning, two colleagues in the office kitchen",
    lines: [
      {
        speaker: "Anna",
        text: "You look pleased with yourself. Good weekend?",
      },
      {
        speaker: "Mark",
        text: "Better than the last one. It turned out that everything was fine.",
      },
      {
        speaker: "Anna",
        text: "Go on then. What happened?",
      },
      {
        speaker: "Mark",
        text: "The trouble is that we had left the house in a hurry and nobody had checked the fuel.",
      },
      {
        speaker: "Anna",
        text: "Oh no. So you were standing on the road in your nice clothes?",
      },
      {
        speaker: "Mark",
        text: "Out of the blue the engine stopped and we had to wait for a truck for two hours.",
      },
      {
        speaker: "Anna",
        text: "Two hours, before a wedding? Did you miss the whole thing?",
      },
      {
        speaker: "Mark",
        text: "We ended up arriving at the cake. My sister still mentions it.",
      },
    ],
  },
  grammar: {
    name: "Past perfect for the event that came first",
    rule: "When a story needs two past events, the earlier one takes had + past participle and the later one stays in the past simple. The reader should be able to rebuild the order without asking you.",
    examples: [
      {
        correct: "When we got to the station, the train had already left.",
        wrong: "When we got to the station, the train already left.",
        note: "The train left before we arrived, so the earlier verb takes had left.",
      },
      {
        correct: "Nobody had checked the fuel, so we stopped on the motorway.",
        note: "The missing check is the cause; stopping is the event in the foreground.",
      },
      {
        correct: "She told me she had booked the tickets two months before.",
        note: "Reported speech often needs the past perfect because the booking is even further back.",
      },
    ],
  },
  pronunciation: {
    name: "Word stress and the quiet syllable",
    guidance:
      "Russian speakers tend to keep every syllable full, which makes English sound heavier than it is. Stress one syllable hard, reduce the others to a quiet short vowel, and let the rhythm carry the meaning.",
    contrasts: [
      {
        target: "to disCUSS",
        contrast: "to DEscuss",
        note: "The stress is on the second syllable; putting it first hides the word behind the noun discussion.",
      },
      {
        target: "exPLAIN",
        contrast: "EXplain",
        note: "Stress the second syllable and make the first one short and weak.",
      },
      {
        target: "dePEND",
        contrast: "DEpend",
        note: "The first syllable is a schwa, not a full e, so it takes almost no time.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Nobody explained ___ me why the date had changed.",
      answer: "to",
      hint: "explain something to somebody",
    },
    {
      kind: "choice",
      prompt: "Which sentence uses the preposition correctly?",
      options: [
        "It depends from the client.",
        "We discussed about the price.",
        "It depends on the client.",
        "I waited him for an hour.",
      ],
      answer: 2,
    },
    {
      kind: "match",
      prompt: "Match each phrase to the preposition it needs.",
      pairs: [
        ["It depends ___ the weather", "on"],
        ["We waited ___ the bus", "for"],
        ["Explain it ___ me", "to"],
        ["I discussed it ___ my manager", "with"],
      ],
    },
    {
      kind: "transform",
      prompt:
        "Join with the past perfect so the order is clear: She left. Then I arrived.",
      answer: "When I arrived, she had left.",
    },
  ],
  production: {
    instruction:
      "Tell me about a day that went wrong and ended better than you expected. One minute, no notes.",
    writtenInstruction:
      "Describe a day that went wrong and ended better than you expected.",
    requirements: [
      "Use the past perfect at least twice for what had already happened.",
      "Use three of the chunks from the lesson, with the right preposition.",
      "Finish with what the whole thing turned out to be.",
    ],
    model:
      "Last winter I had to get to a client meeting in another city. The trouble is that I had booked the early train and then worked until two in the morning, so I overslept. By the time I reached the station, the train had left. I ended up calling the client from the platform and explaining it to her assistant. It turned out that she was running late herself, so we moved the meeting to the afternoon.",
  },
  wrapUp: {
    achieved:
      "The student can order a story with the past perfect and uses on, for, to and with where the first language would drop them.",
    nextStep:
      "Set the worksheet as homework and ask for a written version of the story, six sentences, with three past perfect verbs.",
    watchFor: [
      "Preposition slips that survive under pressure: depends from, discuss about, wait him, explain me.",
      "Past perfect replaced by the past simple as soon as the story speeds up.",
      "Every syllable pronounced with full length, which flattens the word stress.",
    ],
  },
  playbook: {
    opening:
      "Thanks for making the time. We've got twenty minutes, and I'm going to teach you one real lesson rather than interview you, so you'll be speaking most of it. If I go too fast or you don't understand a word, just say so in English or Russian — I'd rather you interrupt than nod.",
    closing:
      "Here's what I'd say after those twenty minutes: your story held together and your prepositions mostly arrived on time, which is exactly what B1 needs to become B2. The one thing still costing you is the past perfect collapsing when you speed up. I'll send you the worksheet tonight — it's the same lesson, so you're not starting from nothing. If you want to keep going, the next step is the plan I'd put together for you, and a full lesson is forty minutes, so there's twice as much practice in it.",
    correction:
      "Correct in one wave at the end of a stage, and only three things on the call: a preposition in a chunk we just taught, a past perfect that drops to past simple, and anything that makes you lose the meaning. Ignore grammar slips that don't block understanding, and never correct during the one-minute story — write them down and pick three at the end.",
    onScreen: [
      "This playbook, on the stage the student is on.",
      "The vocabulary table, so the chunks are visible while they speak.",
      "A blank page or shared note for writing their exact words from the warm-up.",
    ],
  },
};
