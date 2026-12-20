/**
 * A1 trial lesson: "First Contact".
 *
 * Scope is deliberately the A1 survival kit: the verb *be*, basic wh-questions,
 * *this is*, and the three questions a false beginner needs in the next 24
 * hours (who you are, where you are from, what it costs). The interference
 * being fixed without ever naming it: the missing copula ("I from Russia") and
 * English question word order.
 *
 * Twenty minutes, five stages: warm-up, phrases, dialogue, be + questions,
 * production. The pronunciation point is a field on the lesson, not its own
 * timed stage, because a beginner cannot hold the grammar and the mouth at
 * once in a trial call.
 */

import type { TrialLesson } from "../types";

export const A1_LESSON: TrialLesson = {
  level: "A1",
  title: "First Contact: Introducing Yourself",
  promise:
    "By the end you can introduce yourself, ask someone their name and country, and get through a first conversation without switching to Russian.",
  durationMin: 20,
  focus:
    "A1 is short sentences with the verb be, a handful of everyday questions, and saying them out loud to a stranger before your brain has time to translate.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      teacher:
        "Say hello and introduce yourself in three short sentences. Then ask three easy questions: name, country, job. Write the answers on the board exactly as they come, because you come back to them in the last stage.",
      student:
        "Answers in single words or short phrases. Nobody corrects anything yet.",
      script: {
        say: "Hello. I am your teacher today. My name is Dima. I am from Russia, and I live in Kazan. Now you. Start with your name.",
        ask: "What is your name?",
        ifStuck:
          "One word only. Your name. Say it like this: my name is Anna.",
        explain: [
          "In English a sentence needs a small verb. We use am, is, or are.",
          "With I we use am. So we say: I am Anna.",
          "To give your name we say: my name is Anna.",
          "You do not need the word I in that sentence. My name is enough.",
        ],
        practice: {
          instruction:
            "Now you. Say each sentence out loud and put in the missing word.",
          items: [
            "I ___ Anna.",
            "My name ___ Dima.",
            "I ___ from Russia.",
            "My name ___ Lena.",
          ],
          answers: ["am", "is", "am", "is"],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      teacher:
        "Present the nine phrases in two groups: introductions, then café. Read each one, have the student repeat it, then ask for one true sentence. Keep am and is underlined on the screen the whole time.",
      student:
        "Repeats each phrase, then makes it true about themselves in one short sentence.",
      script: {
        say: "Here are nine short phrases. I say one, you say it back. Then you change one word to be true for you. First: my name is. Your turn.",
        ask: "Which phrase can you use right now?",
        ifStuck:
          "No sentence yet. Just repeat after me: my name is. Good. Now add your name: my name is Anna.",
        explain: [
          "These phrases are ready to use. You do not change the grammar.",
          "Only the last word changes. My name is Anna. I work in a shop.",
          "Keep the small word in. For example: I am from Russia, not I from Russia.",
          "Say them slowly at first. Slow and correct is better than fast.",
        ],
        practice: {
          instruction:
            "Now you. Change the last word so the phrase is true for you.",
          items: [
            "My name is ___.",
            "I am from ___.",
            "I live in ___.",
            "I work in ___.",
          ],
          answers: [
            "My name is Anna.",
            "I am from Russia.",
            "I live in Kazan.",
            "I work in a shop.",
          ],
        },
      },
    },
    {
      name: "Dialogue: a café near the metro",
      minutes: 3,
      teacher:
        "Read the dialogue aloud once while the student listens without reading. Then read it again, one part each. Ask two comprehension questions: where the customer is from, and what the coffee costs.",
      student:
        "Follows the conversation, answers the two questions, then reads their part aloud.",
      script: {
        say: "Now a short conversation in a café. I am Lena. You are a customer. Listen first, do not read. Then we read it together, one part each.",
        ask: "So where is the customer from?",
        ifStuck:
          "Just one line. I say: where are you from. You say: I am from Russia.",
        explain: [
          "In the café we use short, polite sentences.",
          "The question is: where are you from? The verb comes first.",
          "We answer with am: I am from Russia.",
          "For a price we ask: how much is it? We answer: it is three euros.",
        ],
        practice: {
          instruction: "Now you. I ask a short question. You answer out loud.",
          items: [
            "Where are you from?",
            "What is your name?",
            "How much is it?",
            "What time is it?",
          ],
          answers: [
            "I am from Russia.",
            "My name is Dima.",
            "It is three euros.",
            "It is nine o'clock.",
          ],
        },
      },
    },
    {
      name: "Grammar: the verb be and question order",
      minutes: 6,
      teacher:
        "Draw am, is, are in three columns with one example under each and elicit the rule. Then show that the verb moves to the front in a question. Model where and very side by side once, and listen for where without passing it through the teeth.",
      student:
        "Builds four sentences about themselves, turns two of them into questions, and says where and very once each.",
      script: {
        say: "Look at the screen. Three words: am, is, are. Am goes with I. Is goes with he, she, it. Are goes with you, we, they. One more thing: in a question the verb goes first.",
        ask: "So how do you say it: where are you from, or where you are from?",
        ifStuck:
          "Copy my sentence. I am from Russia. Now say it about you. Only change the country.",
        explain: [
          "Am goes with I. We say: I am a student.",
          "Is goes with he, she and it. We say: she is a teacher.",
          "Are goes with you, we and they. We say: you are my friend.",
          "In a question the verb goes first. So: where are you from?",
        ],
        practice: {
          instruction: "Now you. Complete each question or sentence out loud.",
          items: [
            "I ___ from Russia.",
            "She ___ a teacher.",
            "Where ___ you from?",
            "___ you a student?",
            "This ___ my friend.",
          ],
          answers: ["am", "is", "are", "Are", "is"],
        },
      },
    },
    {
      name: "Production and wrap-up",
      minutes: 4,
      teacher:
        "Run the production task as a role play: you are the new colleague and know nothing. Then read the wrap-up aloud, set the homework, and show the sentences you wrote in the warm-up beside what they said now.",
      student:
        "Introduces themselves from memory, asks two questions back, then repeats the model answer once.",
      script: {
        say: "Last part. I am a new colleague. I know nothing about you. No notes now. You tell me your name, your country, and your job. Then you ask me two questions.",
        ask: "Can you say all of that again without looking at the screen?",
        ifStuck:
          "Only three sentences. My name is. I am from. I work in. Go slowly.",
        explain: [
          "You know enough for a real introduction now.",
          "Every sentence needs am or is. My name is Dima. I am from Russia.",
          "After three sentences, ask a question. The verb goes first.",
          "Ask two questions back: where are you from? What is your job?",
        ],
        practice: {
          instruction: "Now you. Say each short answer out loud. Full sentence.",
          items: [
            "Say your name and your country.",
            "Say where you live.",
            "Ask me where I am from.",
            "Ask me what my job is.",
          ],
          answers: [
            "My name is Dima. I am from Russia.",
            "I live in Kazan.",
            "Where are you from?",
            "What is your job?",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "my name is",
      translation: "меня зовут",
      example: "Hello, my name is Dima.",
    },
    {
      en: "I am from",
      translation: "я из",
      example: "I am from Russia.",
    },
    {
      en: "Where are you from?",
      translation: "Откуда вы?",
      example: "Excuse me. Where are you from?",
    },
    {
      en: "I live in",
      translation: "я живу в",
      example: "I live in Moscow.",
    },
    {
      en: "I work in a shop",
      translation: "я работаю в магазине",
      example: "I work in a shop near the metro.",
    },
    {
      en: "This is my friend",
      translation: "это мой друг",
      example: "This is my friend, Olga.",
    },
    {
      en: "Nice to meet you.",
      translation: "Приятно познакомиться.",
      example: "Hello, Anna. Nice to meet you.",
    },
    {
      en: "How much is it?",
      translation: "Сколько это стоит?",
      example: "Excuse me. How much is it?",
    },
    {
      en: "What time is it?",
      translation: "Который час?",
      example: "Sorry. What time is it?",
    },
  ],
  dialogue: {
    setting: "A small café near the metro, Monday morning. Lena works here.",
    lines: [
      { speaker: "Lena", text: "Hello. My name is Lena." },
      { speaker: "You", text: "Hello, Lena. Nice to meet you." },
      { speaker: "Lena", text: "Where are you from?" },
      { speaker: "You", text: "I am from Russia. I live in Kazan." },
      { speaker: "Lena", text: "What is your job?" },
      { speaker: "You", text: "I work in a shop. And you?" },
      { speaker: "Lena", text: "I work here. This is my family café." },
      { speaker: "You", text: "How much is a coffee? Oh, and what time is it?" },
    ],
  },
  grammar: {
    name: "The verb be: am, is, are, and question order",
    rule:
      "Use am with I, is with he, she, it and this, and are with you, we and they. A short sentence still needs the verb. In a question the verb comes first: Where are you from?",
    examples: [
      {
        correct: "I am from Russia.",
        wrong: "I from Russia.",
        note: "Russian has no verb in the present, English does. Keep am after I.",
      },
      {
        correct: "Where are you from?",
        note: "Are comes before you. Russian puts the question word first and keeps the order.",
      },
      {
        correct: "This is my friend.",
        note: "Use this is to put one person or thing in front of someone.",
      },
    ],
  },
  pronunciation: {
    name: "w and v: two different sounds",
    guidance:
      "Russian has no w sound, so where can come out as vere and very as wery. For w, round your lips before the sound starts and keep your teeth away from your lip. For v, the top teeth touch the bottom lip.",
    contrasts: [
      {
        target: "where",
        contrast: "very",
        note: "Where starts with round lips; very starts with teeth on the bottom lip.",
      },
      {
        target: "wine",
        contrast: "vine",
        note: "Wine is a drink with round lips; vine is a plant with a biting v.",
      },
      {
        target: "west",
        contrast: "vest",
        note: "West is one lip shape; vest needs the teeth. Keep them apart in the west.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "I ___ from Russia.",
      answer: "am",
      hint: "use the verb be with I",
    },
    {
      kind: "choice",
      prompt: "Choose the correct question.",
      options: [
        "Where you are from?",
        "You are from where?",
        "Where are you from?",
      ],
      answer: 2,
    },
    {
      kind: "transform",
      prompt: "Turn this into a question: You are from Spain.",
      answer: "Are you from Spain?",
    },
    {
      kind: "match",
      prompt: "Match each question to the answer you would give.",
      pairs: [
        // Sourced from the dialogue the student has just heard: "What is your
        // job?" / "I work in a shop." A match that drills questions the call
        // never introduced asks the student to guess rather than recognise.
        ["What is your job?", "I work in a shop."],
        ["Where are you from?", "I am from Russia."],
        ["What time is it?", "It is nine o'clock."],
        ["How much is coffee?", "Three euros, please."],
      ],
    },
  ],
  production: {
    instruction:
      "Introduce yourself to a new colleague at work. They know nothing about you, and you cannot use your notes.",
    writtenInstruction:
      "Write an introduction for a new colleague at work. They know nothing about you.",
    requirements: [
      "Say your name, your country and your job. Each sentence needs am or is.",
      "Ask them two questions, with the verb at the front.",
      "At least five sentences, no notes.",
    ],
    model:
      "Hello. My name is Dima, and I am from Russia. I live in Kazan. I work in a shop. This is my first week here. Where are you from? What is your job? Nice to meet you.",
  },
  wrapUp: {
    achieved:
      "The student can introduce themselves, answer three personal questions, and ask them back with the verb first.",
    nextStep:
      "Homework: the four worksheet items plus five sentences about yourself, written down and read aloud once.",
    watchFor: [
      "A sentence with no verb: 'I from Russia'. Stop it the moment it appears.",
      "Question word order, 'Where you are from?'. Have them move the verb themselves.",
      "Missing articles before jobs: 'I am teacher' instead of 'I am a teacher'.",
    ],
  },
  playbook: {
    opening:
      "Hello, and thank you for the call. My name is Dima. I am from Russia, and I teach English. We have twenty minutes. We will not use Russian. Say one short sentence now: your name.",
    closing:
      "Good work today. You introduced yourself, you asked questions, and you used am and is. That is real progress at A1. Next step: the four exercises on the sheet, then five sentences about yourself, written down and read aloud once. See you at the next lesson.",
    correction:
      "Correct two things and only two: a sentence with no verb, such as 'I from Russia', and a question in the wrong order, such as 'Where you are from'. Fix them once, clearly, and have the student say it correctly. Let go of articles, small word endings, and any hesitation in the middle of a sentence. Write those down and keep them for the next lesson.",
    onScreen: [
      "The joined sentence 'I am from Russia' with am underlined.",
      "Three columns: am, is, are, with one example under each.",
      "The question 'Where are you from?' with the verb circled.",
      "The four worksheet exercises, answers hidden.",
    ],
  },
};
