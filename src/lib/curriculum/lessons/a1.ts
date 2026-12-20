/**
 * A1 trial lesson: "First Contact".
 *
 * Scope is deliberately the A1 survival kit: the verb *be*, basic wh-questions,
 * *this is*, possession, and the three questions a false beginner needs in the
 * next 24 hours (who you are, where you are from, what time it is / what it
 * costs). The interference being fixed without ever naming it: the missing
 * copula ("I from Russia") and English question word order.
 */

import type { TrialLesson } from "../types";

export const A1_LESSON: TrialLesson = {
  level: "A1",
  title: "First Contact: Introducing Yourself",
  promise:
    "By the end you can introduce yourself, ask someone their name and country, and get through a first conversation without switching to Russian.",
  durationMin: 45,
  focus:
    "A1 is short sentences with the verb be, a handful of everyday questions, and saying them out loud to a stranger before your brain has time to translate.",
  stages: [
    {
      name: "Warm-up",
      minutes: 5,
      teacher:
        "Say hello and introduce yourself in three sentences. Then ask the student three easy questions: name, country, job. Write their answers on the board exactly as they say them.",
      student:
        "Answers in single words or short phrases. Agrees that the answers are true before any correction happens.",
    },
    {
      name: "Vocabulary",
      minutes: 10,
      teacher:
        "Present the thirteen chunks in two groups: introductions, then café and time phrases. Read each one, have the student repeat it, and ask 'And for you?' after every item.",
      student:
        "Repeats each chunk, then makes it true about themselves in one short sentence.",
    },
    {
      name: "Grammar: the verb be",
      minutes: 10,
      teacher:
        "Draw am / is / are in three columns on the board and put one example under each. Elicit the rule from the student. Then show the question order: the verb moves to the front, before you or he.",
      student:
        "Builds four sentences about themselves and turns two of them into questions.",
    },
    {
      name: "Pronunciation: w and v",
      minutes: 5,
      teacher:
        "Model where and very side by side. Exaggerate the lip round for /w/ and the teeth on the lip for /v/. Drill the pairs, then have the student read the question line from the dialogue.",
      student: "Drills each pair, then reads 'Where are you from?' ten times.",
    },
    {
      name: "Dialogue",
      minutes: 6,
      teacher:
        "Read the café dialogue aloud with the student, taking one part each. Read it twice, then swap parts. Ask two comprehension questions: where is the student from, and what does the coffee cost.",
      student:
        "Reads their part, then answers the comprehension questions in full sentences with am and is.",
    },
    {
      name: "Controlled practice",
      minutes: 5,
      teacher:
        "Set the six worksheet exercises. Circulate and only write on paper — do not correct aloud in the middle. Check the two gap items together at the end.",
      student: "Works through the worksheet alone, out loud, one item at a time.",
    },
    {
      name: "Production and wrap-up",
      minutes: 4,
      teacher:
        "Run the production task as a role play: the tutor is the new colleague and knows nothing. Then read the wrap-up out loud and set the homework.",
      student:
        "Introduces themselves from memory, asks two questions back, then repeats the model answer once.",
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
      en: "How are you?",
      translation: "Как дела?",
      example: "Good morning. How are you?",
    },
    {
      en: "I am fine, thank you.",
      translation: "Хорошо, спасибо.",
      example: "I am fine, thank you.",
    },
    {
      en: "Can I have",
      translation: "Можно мне",
      example: "Can I have a cup of coffee, please?",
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
    {
      en: "See you tomorrow.",
      translation: "До завтра.",
      example: "Goodbye. See you tomorrow.",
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
      { speaker: "Lena", text: "Sorry. What time is it?" },
      { speaker: "You", text: "It is nine o'clock. Can I have a cup of coffee, please?" },
      { speaker: "Lena", text: "Yes, of course. That is three euros." },
      { speaker: "You", text: "How much is it? Oh, sorry. Here you are." },
      { speaker: "You", text: "Thank you. See you tomorrow." },
    ],
  },
  grammar: {
    name: "The verb be: am, is, are — and question order",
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
    name: "/w/ and /v/: two different sounds",
    guidance:
      "Russian has no /w/, so where can come out as vere and very as wery. For /w/, round your lips before the sound starts and keep your teeth away from your lip. For /v/, the top teeth touch the bottom lip.",
    contrasts: [
      {
        target: "where",
        contrast: "very",
        note: "Where starts with round lips; very starts with teeth on the bottom lip.",
      },
      {
        target: "west",
        contrast: "vest",
        note: "West is one lip shape; vest needs the teeth. Keep them apart in 'the west'.",
      },
      {
        target: "wine",
        contrast: "vine",
        note: "Wine is a drink with round lips; vine is a plant with a biting /v/.",
      },
      {
        target: "wet",
        contrast: "vet",
        note: "Wet describes rain; vet is a doctor for animals. Only the first sound differs.",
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
      options: ["Where you are from?", "You are from where?", "Where are you from?"],
      answer: 2,
    },
    {
      kind: "gap",
      prompt: "___ you a student?",
      answer: "Are",
      hint: "put the verb before the person",
    },
    {
      kind: "transform",
      prompt: "Turn this into a question: You are from Spain.",
      answer: "Are you from Spain?",
    },
    {
      kind: "choice",
      prompt: "Complete the sentence: There ___ two chairs in the room.",
      options: ["is", "are", "am"],
      answer: 1,
    },
    {
      kind: "match",
      prompt: "Match each question to the answer you would give.",
      pairs: [
        ["What is your name?", "My name is Dima."],
        ["Where are you from?", "I am from Russia."],
        ["What time is it?", "It is nine o'clock."],
        ["How much is it?", "Three euros, please."],
      ],
    },
  ],
  production: {
    instruction:
      "Introduce yourself to a new colleague at work. They know nothing about you, and you cannot use your notes.",
    writtenInstruction:
      "Write an introduction for a new colleague at work. They know nothing about you.",
    requirements: [
      "Say your name, your country and your job — each sentence needs am or is.",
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
      "Homework: the six worksheet items plus five sentences about yourself, written down and read aloud once.",
    watchFor: [
      "A sentence with no verb: 'I from Russia' — stop it the moment it appears.",
      "Question word order, 'Where you are from?' — have them move the verb themselves.",
      "Missing articles before jobs: 'I am teacher' instead of 'I am a teacher'.",
    ],
  },
};
