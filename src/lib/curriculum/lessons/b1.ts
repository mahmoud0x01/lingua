// B1 trial lesson: telling a story with a past perfect timeline, and the
// prepositions Russian speakers drop or swap mid-sentence.
import type { TrialLesson } from "../types";

export const B1_LESSON: TrialLesson = {
  level: "B1",
  title: "Telling a Story That Lands",
  promise:
    "By the end you can tell a two-minute story about something that happened to you, in the right order, and hold the listener to the last line.",
  durationMin: 45,
  focus:
    "B1 is the level where you stop building single sentences and start steering a conversation: ordering events, saying what happened before what, and reaching for the right preposition instead of the one your first language offers.",
  stages: [
    {
      name: "Warm-up: one thing that went wrong",
      minutes: 5,
      teacher:
        "Ask for one small thing that went wrong this week. Do not correct yet; write two or three of the student's sentences on the board exactly as said, because you will come back to them.",
      student:
        "Answers with two or three sentences, however rough, and listens for the gaps afterwards.",
    },
    {
      name: "Vocabulary: chunks with prepositions",
      minutes: 10,
      teacher:
        "Take the thirteen chunks in four groups of three. Say each one in a sentence of your own, then ask the student to say it back about their own week. Circle the preposition every time: depends on, wait for, explain it to.",
      student:
        "Repeats the chunk, then makes one true sentence with it, keeping the preposition attached.",
    },
    {
      name: "Dialogue: the car and the wedding",
      minutes: 8,
      teacher:
        "Read the dialogue aloud once at normal speed. Then ask three comprehension questions about order: what had happened before they left the house, how long they waited, how they arrived.",
      student:
        "Follows the story, answers the order questions, then reads Mark's part aloud.",
    },
    {
      name: "Grammar: past perfect for the earlier event",
      minutes: 10,
      teacher:
        "Put two events on the board out of order and ask which happened first. Show that the earlier one takes had plus the past participle. Then do four quick oral pairs: By the time I arrived, the film had started.",
      student:
        "Labels which event came first, then reformulates the teacher's pairs aloud.",
    },
    {
      name: "Pronunciation: stress and the quiet syllable",
      minutes: 5,
      teacher:
        "Drill the four contrast pairs. Clap on the stressed syllable and keep the unstressed one short. For really, hold the tongue still and away from the ridge so the Russian trill does not come back.",
      student:
        "Claps the beat with the teacher, then repeats each pair twice without the trill.",
    },
    {
      name: "Controlled practice, then the story",
      minutes: 7,
      teacher:
        "Set the worksheet and take the first three items together. Then hand over the production task and let the student talk for two minutes without interrupting; note errors on paper only.",
      student:
        "Completes the first items with support, then tells the story unaided while the teacher stays silent.",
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
        "We had to wait for an hour before anyone came to open the door.",
    },
    {
      en: "explain it to",
      translation: "объяснить кому-то",
      example:
        "Nobody ever bothered to explain it to me, so I did the wrong thing for a month.",
    },
    {
      en: "I'm used to getting up early",
      translation: "я привык рано вставать",
      example:
        "I'm used to getting up early, so a six o'clock start is fine for me.",
    },
    {
      en: "make up your mind",
      translation: "принять решение",
      example:
        "You cannot keep both options open forever, so make up your mind by Friday.",
    },
    {
      en: "it's worth trying",
      translation: "стоит попробовать",
      example:
        "The walk takes an hour, but it's worth trying at least once.",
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
      en: "looking forward to",
      translation: "с нетерпением ждать",
      example:
        "I'm looking forward to hearing how the interview went.",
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
        text: "Better than the last one. A lot went wrong, but it turned out that everything was fine.",
      },
      {
        speaker: "Anna",
        text: "Go on then. What happened?",
      },
      {
        speaker: "Mark",
        text: "We were driving to my sister's wedding and we were already late.",
      },
      {
        speaker: "Anna",
        text: "And of course the car had other plans.",
      },
      {
        speaker: "Mark",
        text: "The trouble is that we had left the house in a hurry and nobody had checked the fuel.",
      },
      {
        speaker: "Anna",
        text: "Oh no. So you were standing on the road with your nice clothes on?",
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
      {
        speaker: "Anna",
        text: "Honestly, that is a better story than arriving on time.",
      },
    ],
  },
  grammar: {
    name: "Past perfect for the event that came first",
    rule: "When a story needs two past events, the earlier one takes had + past participle and the later one stays in the past simple. The reader should be able to rebuild the order without asking you.",
    examples: [
      {
        correct:
          "When we got to the station, the train had already left.",
        wrong: "When we got to the station, the train already left.",
        note: "The train left before we arrived, so the earlier verb takes had left.",
      },
      {
        correct:
          "Nobody had checked the fuel, so we stopped on the motorway.",
        note: "The missing check is the cause; stopping is the event in the foreground.",
      },
      {
        correct:
          "She told me she had booked the tickets two months before.",
        note: "Reported speech often needs the past perfect because the booking is even further back.",
      },
    ],
  },
  pronunciation: {
    name: "Word stress, the quiet syllable, and a soft /r/",
    guidance:
      "Russian speakers tend to keep every syllable full and to trill /r/, which makes English sound heavier than it is. Stress one syllable hard, reduce the others to a quiet short vowel, and keep the tongue away from the ridge for /r/.",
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
      {
        target: "really, with a soft r",
        contrast: "rrreally, with a trill",
        note: "For English /r/ the tongue tip stays down and never touches the ridge; the Russian trill adds beats that are not there.",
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
    {
      kind: "gap",
      prompt: "By the time we got to the platform, the train ___ already left.",
      answer: "had",
      hint: "the earlier event in the story",
    },
    {
      kind: "choice",
      prompt: "Which line starts the background of a story rather than the action?",
      options: [
        "Then I called the office.",
        "We were sitting outside when my phone rang.",
        "I answered it at once.",
        "After that we went home.",
      ],
      answer: 1,
    },
  ],
  production: {
    instruction:
      "Tell me about a day that went wrong and ended better than you expected. Two minutes, no notes.",
    writtenInstruction:
      "Describe a day that went wrong and ended better than you expected.",
    requirements: [
      "Use the past perfect at least twice for what had already happened.",
      "Use four of the chunks from the lesson, with the right preposition.",
      "Finish with what the whole thing turned out to be.",
    ],
    model:
      "Last winter I had to get to a client meeting in another city. The trouble is that I had booked the early train and then worked until two in the morning, so I overslept. By the time I reached the station, the train had left and the next one was in three hours. I ended up calling the client from the platform and explaining it to her assistant. It turned out that she was running late herself, so we moved the meeting to the afternoon and did it properly. I'm used to getting up early now, I promise.",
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
};
