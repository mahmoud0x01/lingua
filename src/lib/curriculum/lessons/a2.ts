/**
 * A2 trial lesson: "How Did It Go?".
 *
 * The single highest-yield A2 contrast is past simple vs present perfect, so it
 * owns the lesson. The interference being fixed silently: present perfect
 * avoidance (Russian past covers both English forms) and countability
 * (advices, informations, furnitures). The speaking task is narrating something
 * that really happened, because that is the situation where A2 learners freeze.
 */

import type { TrialLesson } from "../types";

export const A2_LESSON: TrialLesson = {
  level: "A2",
  title: "How Did It Go? Telling Someone About Your Weekend",
  promise:
    "By the end you can tell a colleague what you did at the weekend and where you have been, and keep the conversation going with two follow-up questions.",
  durationMin: 45,
  focus:
    "A2 is the level where you can already survive, so the work is choosing between the finished past and the past that still matters now, and doing it fast enough to stay in the conversation.",
  stages: [
    {
      name: "Warm-up",
      minutes: 5,
      teacher:
        "Ask two real questions: what did you do at the weekend, and have you been anywhere nice this year. Note which tense the student reaches for first and say nothing yet.",
      student:
        "Answers both questions in two or three sentences without help.",
    },
    {
      name: "Vocabulary",
      minutes: 10,
      teacher:
        "Present the chunks in threes: questions first, then time phrases, then reactions. For each one ask the student to replace your example with something true from their own month.",
      student:
        "Repeats each chunk, then produces one true sentence with it about their own life.",
    },
    {
      name: "Grammar: finished past vs present perfect",
      minutes: 12,
      teacher:
        "Put two timelines on the board, one closed and one open. Write 'I went to Sochi last year' on the closed one and 'I have been to Sochi' on the open one. Elicit the rule, then drill for ten seconds on the signals: last year, yesterday, in 2019 versus ever, never, just, since.",
      student:
        "Sorts six of the lesson's sentences onto the two timelines and explains one choice out loud.",
    },
    {
      name: "Countability",
      minutes: 5,
      teacher:
        "Write advices, informations and furnitures on the board and ask what is wrong. Give the three fixes: some advice, a piece of information, a lot of furniture. Add the quantifiers a few and a lot of.",
      student:
        "Corrects the three words, then says what they have a lot of and a few of at home.",
    },
    {
      name: "Pronunciation: th",
      minutes: 5,
      teacher:
        "Show the tongue between the teeth for both sounds: voiceless in three, voiced in this. Drill the pairs, then have the student read the four follow-up questions from the dialogue.",
      student:
        "Drills the pairs and reads the questions, keeping the tongue forward on every th.",
    },
    {
      name: "Dialogue",
      minutes: 4,
      teacher:
        "Read the canteen dialogue in two parts, then swap. Ask three comprehension questions: where did the student stay, how long was the journey, and what has just happened to the other speaker.",
      student:
        "Reads their part, answers the questions in full sentences, and marks every past simple and present perfect in the text.",
    },
    {
      name: "Production and wrap-up",
      minutes: 4,
      teacher:
        "Set the production task as a real conversation: the tutor is a colleague who has not seen the student for a month. Do not correct mid-sentence, note three errors, and go through them at the end.",
      student:
        "Narrates a real recent event for one minute, adds two follow-up questions, then reviews the tutor's notes.",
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
      en: "I have never tried",
      translation: "я никогда не пробовал",
      example: "I have never tried surfing, but I want to.",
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
      example: "The new café is much better than the old one.",
    },
    {
      en: "a few",
      translation: "несколько",
      example: "We stayed a few days in a small town.",
    },
    {
      en: "Same here",
      translation: "я тоже",
      example: "I am really tired this week. Same here.",
    },
    {
      en: "anyway",
      translation: "в любом случае",
      example: "The bus was late, so we walked home anyway.",
    },
    {
      en: "some advice",
      translation: "совет",
      example: "She gave me some advice about the journey.",
    },
    {
      en: "a lot of traffic",
      translation: "много машин на дороге",
      example: "We were late because there was a lot of traffic.",
    },
  ],
  dialogue: {
    setting: "Tuesday lunch, the staff canteen. Mira has not seen you since Friday.",
    lines: [
      { speaker: "Mira", text: "You are back. How did it go?" },
      { speaker: "You", text: "Really good, but it rained the whole weekend." },
      { speaker: "Mira", text: "Oh no. Where did you stay?" },
      { speaker: "You", text: "In a small hotel by the river. It was cheaper than the last one." },
      { speaker: "Mira", text: "Have you been to that town before?" },
      { speaker: "You", text: "No, I have never been to this region before." },
      { speaker: "Mira", text: "And was the food good?" },
      { speaker: "You", text: "The fish was amazing. It was worth it." },
      { speaker: "Mira", text: "How long did it take to get there?" },
      { speaker: "You", text: "Three hours by train. Much better than driving." },
      { speaker: "Mira", text: "Nice. I have just moved, so I need a short break too." },
      { speaker: "You", text: "Then go next month. It is only a few hours away." },
    ],
  },
  grammar: {
    name: "Past simple and present perfect: two different jobs",
    rule:
      "Use the past simple for a finished time — last year, yesterday, in 2019. Use the present perfect when the time is open or not named: ever, never, just, since 2020. If you can say exactly when, use the past simple.",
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
    name: "/θ/ and /ð/: the tongue between the teeth",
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
      {
        target: "mouth",
        contrast: "mouse",
        note: "Mouth ends in th; mouse ends in s. Watch the end of the word, not only the start.",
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
      kind: "gap",
      prompt: "She gave me two pieces of ___ about my CV.",
      answer: "advice",
      hint: "advice has no plural",
    },
    {
      kind: "transform",
      prompt: "Make this into a question: You have been to London.",
      answer: "Have you been to London?",
    },
    {
      kind: "choice",
      prompt: "There is a lot of ___ in the city centre today.",
      options: ["traffics", "traffic", "a traffic"],
      answer: 1,
    },
    {
      kind: "match",
      prompt: "Match each sentence to the word that completes it.",
      pairs: [
        ["I ___ to Rome last year.", "went"],
        ["I have ___ been to Rome.", "never"],
        ["We ___ watching TV when he called.", "were"],
        ["She ___ going to visit us in May.", "is"],
      ],
    },
  ],
  production: {
    instruction:
      "Tell a colleague about something you did in the last month — a trip, a move, a course, a family event. They have not seen you for four weeks.",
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
      "Homework: the six worksheet items plus four written sentences about last month, read aloud once before the next call.",
    watchFor: [
      "Present perfect where a finished time is named: 'I have gone there last year'.",
      "Counting uncountables: 'advices', 'informations', 'many traffic'.",
      "Final devoicing on -ed and plurals: 'work' for 'worked', 'friend' for 'friends'.",
    ],
  },
};
