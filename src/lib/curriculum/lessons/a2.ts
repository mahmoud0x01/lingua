/**
 * A2 trial lesson: "How Did It Go?".
 *
 * The single highest-yield A2 contrast is past simple vs present perfect, so it
 * owns the lesson. The interference being fixed silently: present perfect
 * avoidance (Russian past covers both English forms) and countability
 * (advices, informations, furnitures), which rides along inside the grammar
 * stage as one example rather than taking minutes of its own.
 *
 * Twenty minutes, five stages: warm-up, vocabulary, dialogue, grammar,
 * production. Everything here is cut to fit that clock.
 */

import type { TrialLesson } from "../types";

export const A2_LESSON: TrialLesson = {
  level: "A2",
  title: "How Did It Go? Telling Someone About Your Weekend",
  promise:
    "By the end you can tell a colleague what you did at the weekend and where you have been, and keep the conversation going with two follow-up questions.",
  durationMin: 20,
  focus:
    "A2 is the level where you can already survive, so the work is choosing between the finished past and the past that still matters now, and doing it fast enough to stay in the conversation.",
  stages: [
    {
      name: "Warm-up: your weekend in two sentences",
      minutes: 3,
      teacher:
        "Ask two real questions: what did you do at the weekend, and have you been anywhere nice this year. Note which tense they reach for first and say nothing yet.",
      student:
        "Answers both questions in two or three sentences without help.",
      script: {
        say: "Let us start easy. Tell me two things about your weekend, and then one place you visited this year. No paper, just talk.",
        ask: "Which of those two answers felt harder to say out loud?",
        ifStuck: "Just one word is fine. Saturday, or Sunday? We build the sentence after.",
        explain: [
          "A good weekend answer has three parts: what you did, where you went, and who was with you.",
          "For the weekend, use the past simple, because Saturday and Sunday are finished: I went, I stayed, I saw.",
          "For a place this year, you can also say I have been, because this year is still open.",
          "Add one word about how it felt: good, busy, tiring, or much better than last time.",
        ],
        practice: {
          instruction: "Your turn. Finish each sentence out loud about your own weekend.",
          items: [
            "On Saturday I ...",
            "The weather was ...",
            "This year I have been ...",
            "It was ...",
          ],
          answers: [
            "On Saturday I went to a cafe with my sister.",
            "The weather was cold and windy.",
            "This year I have been to Turkey.",
            "It was much better than last year.",
          ],
        },
      },
    },
    {
      name: "Vocabulary: the phrases that keep it going",
      minutes: 4,
      teacher:
        "Take the nine phrases in three groups of three: questions first, then time and length, then reactions. Say each one, have them say it back, then ask for one true sentence about their own month.",
      student:
        "Repeats each phrase, then produces one true sentence with it about their own life.",
      script: {
        say: "I have some short phrases for you. I will say one, you say it back, then you use it about your own month. Last month I moved house, so I say I have just moved.",
        ask: "Can you make one sentence with last year about something you really did?",
        ifStuck: "Say it after me first. Last year I went to the sea. Your turn.",
        explain: [
          "How did it go is the natural question after an event, so answer with a reaction first: it was great, or it was hard.",
          "Use last year and last month with the past simple, because that time is finished: last year I went to the sea.",
          "Use I have just with something that happened a short time ago, when the news is still warm: I have just moved.",
          "It took plus a time tells how long something lasted, and in the end marks how it finished.",
        ],
        practice: {
          instruction: "Your turn. I say the phrase, you use it in a true sentence about your month.",
          items: [
            "Use last year.",
            "Use I have just.",
            "Use it took.",
            "Use in the end.",
          ],
          answers: [
            "Last year I went to the sea with my family.",
            "I have just started a new job.",
            "It took two hours to get home.",
            "In the end we stayed at home.",
          ],
        },
      },
    },
    {
      name: "Dialogue: Tuesday in the canteen",
      minutes: 3,
      teacher:
        "Read the canteen dialogue in two parts, then swap. Ask three comprehension questions: how long the journey took, whether they had been there before, and how the food turned out.",
      student:
        "Reads their part, answers the questions in full sentences, and marks every past simple and present perfect in the text.",
      script: {
        say: "Now a real conversation. Mira meets you in the canteen on Tuesday and she has not seen you since Friday. You read your part, I read hers, and we swap after.",
        ask: "In Mira's part, which question is about the finished weekend and which one is about your whole life?",
        ifStuck: "Read only the first four lines. I will read Mira for you.",
        explain: [
          "Mira asks how did it go, because the weekend is finished, and you answer in the past simple.",
          "Then she asks have you been, because she means any time in your life, and no date is given.",
          "Notice the answers: much better than driving and it was worth it both describe the weekend.",
          "Before you answer a question, find the time word, because that word chooses your tense.",
        ],
        practice: {
          instruction: "Your turn. Answer each question in one full sentence.",
          items: [
            "Where did you stay?",
            "Have you been to that town before?",
            "How long did it take?",
            "Was the food good?",
          ],
          answers: [
            "I stayed in a small hotel by the river.",
            "No, I have never been to this region before.",
            "It took three hours by train.",
            "In the end the fish was amazing.",
          ],
        },
      },
    },
    {
      name: "Grammar: finished past or still open",
      minutes: 6,
      teacher:
        "Put two timelines on the board, one closed and one open. Write 'I went to Sochi last year' on the closed one and 'I have been to Sochi' on the open one. Elicit the rule, drill the signals, then fix three uncountables on the same board: advices, informations, furnitures.",
      student:
        "Sorts the lesson's sentences onto the two timelines, explains one choice, then corrects the three uncountable words.",
      script: {
        say: "English has two past forms, and they do two different jobs. Look at the screen. One line is closed, one line is open. Last year I went to Sochi goes on the closed line, and I have been to Sochi goes on the open one.",
        ask: "If you say last year, which line do you use?",
        ifStuck: "Look at the word last year. The year is finished, so the line is closed. Try the answer again.",
        explain: [
          "The past simple names a finished time: last year, yesterday, in 2019, on Monday.",
          "The present perfect does not name a time, so the time stays open: ever, never, just, since 2020.",
          "So I went to Sochi last year is correct, and I have gone to Sochi last year is wrong.",
          "One short test: if you can say exactly when it happened, use the past simple, never the present perfect. The same habit fixes words with no plural: advice, information, traffic and furniture never take an s, so it is two pieces of advice.",
        ],
        practice: {
          instruction: "Your turn. Say each sentence with the correct form, and fix the two plural traps.",
          items: [
            "I ___ to Rome last year. (go)",
            "She ___ just moved. (have)",
            "We ___ in this flat since 2019. (live)",
            "Two ___ of advice. (piece)",
            "There was a lot of ___. (traffic)",
          ],
          answers: [
            "I went to Rome last year.",
            "She has just moved.",
            "We have lived in this flat since 2019.",
            "Two pieces of advice.",
            "There was a lot of traffic.",
          ],
        },
      },
    },
    {
      name: "Production: your month, one minute",
      minutes: 4,
      teacher:
        "Set the production task as a real conversation: the tutor is a colleague who has not seen them for a month. Do not correct mid-sentence, note three errors, and go through them at the end.",
      student:
        "Narrates a real recent event for one minute, adds two follow-up questions, then reviews the notes.",
      script: {
        say: "Let us talk like colleagues. I have not seen you for a month, so tell me about one thing you did. A trip, a course, a move, anything real. I will listen and write notes, and we will look at them at the end.",
        ask: "And what question would you ask me now to keep this going?",
        ifStuck: "Start with this: last week I went to. Then tell me two things about that day.",
        explain: [
          "Tell the story in three moves: what you did, one detail, and how it went.",
          "Keep the past simple for the story, and use the present perfect when you mean your whole life.",
          "Finish with a question to the other person, so the conversation keeps moving.",
          "Use how did it go or same here when you answer their news back.",
        ],
        practice: {
          instruction: "Your turn. Say one true sentence for each part of the story.",
          items: [
            "What you did.",
            "One detail, like the journey or the weather.",
            "How it went.",
            "One question for me.",
          ],
          answers: [
            "Last week I went to a small town near the river.",
            "It took two hours by train and it rained a lot.",
            "In the end it was worth it.",
            "Have you been there?",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "How did it go?",
      translation: "Как всё прошло?",
      example: "You had your interview today. How did it go?",
    },
    {
      en: "it was worth it",
      translation: "это того стоило",
      example: "The trip was expensive, but it was worth it.",
    },
    {
      en: "I have just moved",
      translation: "я только что переехал",
      example: "I have just moved to a new flat near the park.",
    },
    {
      en: "Have you been to",
      translation: "Вы бывали в",
      example: "Have you been to Portugal before?",
    },
    {
      en: "last year",
      translation: "в прошлом году",
      example: "I went to Sochi last year.",
    },
    {
      en: "it took two hours",
      translation: "это заняло два часа",
      example: "We went by bus and it took two hours.",
    },
    {
      en: "in the end",
      translation: "в конце концов",
      example: "We waited an hour and in the end we walked home.",
    },
    {
      en: "much better than",
      translation: "гораздо лучше, чем",
      example: "The new cafe is much better than the old one.",
    },
    {
      en: "some advice",
      translation: "совет",
      example: "She gave me some advice about the journey.",
    },
  ],
  dialogue: {
    setting: "Tuesday lunch, the staff canteen. Mira has not seen you since Friday.",
    lines: [
      { speaker: "Mira", text: "You are back. How did it go?" },
      { speaker: "You", text: "Really good, but it rained the whole weekend." },
      { speaker: "Mira", text: "Where did you stay, and how long did it take to get there?" },
      { speaker: "You", text: "Three hours by train. Much better than driving." },
      { speaker: "Mira", text: "Have you been to that town before?" },
      { speaker: "You", text: "No, I have never been to this region before." },
      { speaker: "Mira", text: "And was the food good? I have just moved, so I need some advice about the town." },
      { speaker: "You", text: "In the end the fish was amazing. It was worth it." },
    ],
  },
  grammar: {
    name: "Past simple and present perfect: two different jobs",
    rule:
      "Use the past simple for a finished time: last year, yesterday, in 2019. Use the present perfect when the time is open or not named: ever, never, just, since 2020. If you can say exactly when, use the past simple.",
    examples: [
      {
        correct: "I went to Sochi last year.",
        wrong: "I have gone to Sochi last year.",
        note: "Last year is finished, so the past simple is the only choice.",
      },
      {
        correct: "I have never tried surfing.",
        note: "No time is named and the experience is still open, so use have tried.",
      },
      {
        correct: "She has just moved, so she is still unpacking.",
        note: "Just means a moment ago and the result matters now.",
      },
    ],
  },
  pronunciation: {
    name: "th: the tongue between the teeth",
    guidance:
      "Russian has no th sounds, so think becomes sink and they becomes day. Put the tongue tip lightly between the teeth and blow. Keep the tongue there and add voice for the sound in this, they and brother.",
    contrasts: [
      {
        target: "think",
        contrast: "sink",
        note: "Think needs the tongue between the teeth; sink is a kitchen sink or a boat going down.",
      },
      {
        target: "three",
        contrast: "tree",
        note: "Three is a number; tree is a plant. The tongue must show for three.",
      },
      {
        target: "they",
        contrast: "day",
        note: "They starts with the voiced th; day starts with d and the tongue stays inside.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "I ___ my keys yesterday morning, so I was late. (lose)",
      answer: "lost",
      hint: "yesterday is a finished time",
    },
    {
      kind: "choice",
      prompt: "We ___ in this flat since 2019.",
      options: ["lived", "live", "have lived"],
      answer: 2,
    },
    {
      kind: "transform",
      prompt: "Make this into a question: You have been to London.",
      answer: "Have you been to London?",
    },
    {
      kind: "match",
      prompt: "Match each sentence to the word that completes it.",
      pairs: [
        ["It ___ two hours by train.", "took"],
        ["I have ___ moved, so the flat is a mess.", "just"],
        ["There was a lot of ___ on the road.", "traffic"],
        ["She gave me some ___ about the journey.", "advice"],
      ],
    },
  ],
  production: {
    instruction:
      "Tell me about something you did in the last month. A trip, a move, a course, a family event. I have not seen you for four weeks, so tell it like a colleague would.",
    writtenInstruction:
      "Write a message to a colleague you have not seen for four weeks, about something you did in the last month: a trip, a move, a course or a family event.",
    requirements: [
      "At least two sentences with the past simple and one with the present perfect.",
      "One comparison: much better than, cheaper than, or the best.",
      "Ask them two follow-up questions at the end.",
    ],
    model:
      "I have just moved to a new flat, so the month was busy. Last week I went to Kazan for three days. It took two hours by train, which is much better than driving. The hotel was cheap and it rained a lot, but in the end it was worth it. Have you been to Kazan? How did your month go?",
  },
  wrapUp: {
    achieved:
      "The student can narrate a recent event in the past simple, switch to the present perfect for experience, and add a comparison without stopping.",
    nextStep:
      "Homework: the four worksheet items plus four written sentences about last month, read aloud once before the next call.",
    watchFor: [
      "Present perfect where a finished time is named: 'I have gone there last year'.",
      "Counting uncountables: 'advices', 'informations', 'many traffic'.",
      "Final devoicing on -ed and plurals: 'work' for 'worked', 'friend' for 'friends'.",
    ],
  },
  playbook: {
    opening:
      "Hi, good to meet you. We have twenty minutes, and I am going to start with one question, so just answer in your own words and do not worry about mistakes. What did you do at the weekend?",
    closing:
      "That was a good call, and it was only twenty minutes. You told me a real story in English and you asked me two questions back. For next time, the homework is on the screen: four short items and four sentences about your last month. Read those sentences out loud once before we meet again. Shall we find a time next week?",
    correction:
      "Correct the tense choice, the uncountable nouns, and the th sound, because those three come back every time. Say the fixed sentence once and ask for a repeat; do not explain it twice. Let go of unexpected vocabulary, article slips in a fast sentence, and anything that stops the story in the first two minutes.",
    onScreen: [
      "Two timelines, one closed and one open, with the two Sochi sentences written on them",
      "The nine target phrases, grouped in threes",
      "The canteen dialogue with your part marked",
      "The four homework items, so you can show what comes next",
    ],
  },
};
