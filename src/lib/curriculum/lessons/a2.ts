// A2 trial lesson: "Have You Ever Tried Pottery?"
//
// Twenty minutes, five stages: warm-up, vocabulary, dialogue, core language,
// production. The learner-facing layer (objective, studentTask, worked
// examples, selfCheck) prints in the student lesson PDF; the script layer
// prints only in the tutor script.
import type { TrialLesson } from "../types";

export const A2_LESSON: TrialLesson = {
  level: "A2",
  title: "Have You Ever Tried Pottery?",
  objective: "You can ask if someone has tried an activity and follow up about when it happened.",
  promise: "You can turn a yes-or-no question about a hobby into a short conversation.",
  durationMin: 20,
  focus: "You move from the present perfect for experience to the past simple for a finished occasion.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      objective: "Spot the difference between any time up to now and a finished time.",
      studentTask: "Write ANY TIME or FINISHED TIME beside each bold phrase, then read the cue aloud.",
      script: {
        say: "Imagine someone has invited you to a pottery class. First, let's find out whether you've done anything like it before.",
        ask: "Does “last Saturday” give a finished time or mean any time up to now?",
        ifStuck: "Picture a calendar. Put your finger on last Saturday, then move your hand across all the days up to today.",
        explain: [
          "With “ever,” you can ask about any time in someone's life up to now.",
          "A phrase like “last Saturday” takes you to one finished time on the calendar.",
        ],
        practice: {
          instruction: "Label the bold cue ANY TIME or FINISHED TIME.",
          example: {
            item: "I went **yesterday**.",
            answer: "FINISHED TIME",
            why: "Yesterday is a day that has already ended.",
          },
          items: [
            "Have you **ever** done it?",
            "I went **last Saturday**.",
            "She tried it **two weeks ago**.",
          ],
          answers: [
            "ANY TIME",
            "FINISHED TIME",
            "FINISHED TIME",
          ],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      objective: "Use chunks that help you decide whether to try a hobby.",
      studentTask: "Read the vocabulary and its glosses, then choose from “on your own,” “with a friend,” “give it a go,” and “sign up for a class” for each cue and say your choice aloud.",
      script: {
        say: "These phrases will help you find out what the class was like before you decide to go.",
        ask: "If you “give it a go,” do you try the activity or book a place in a class?",
        ifStuck: "Imagine sitting at the pottery wheel and trying to make something. Say “give it a go” for that action.",
        explain: [
          "“Give it a go” is an informal way to say you'll try something.",
          "When you “sign up for a class,” you put your name down to join it.",
          "If you go “on your own,” you go without a friend or anyone else with you.",
        ],
        practice: {
          instruction: "Pick one phrase from “on your own,” “with a friend,” “give it a go,” and “sign up for a class” for each cue.",
          example: {
            item: "You go alone.",
            answer: "on your own",
            why: "This phrase tells you that nobody goes with you.",
          },
          items: [
            "You go together with someone you know well.",
            "You try the activity to see if you like it.",
            "You put your name on the list to join a class.",
          ],
          answers: [
            "with a friend",
            "give it a go",
            "sign up for a class",
          ],
        },
      },
    },
    {
      name: "Dialogue",
      minutes: 3,
      objective: "Find the line where the conversation moves from experience to one particular visit.",
      studentTask: "Read the dialogue aloud twice, once per speaker, then copy the exact detail that answers each cue.",
      script: {
        say: "You read Eva. Listen for the moment when Max takes the story to a day on the calendar.",
        ask: "What words in Max's first reply tell you exactly when he went?",
        ifStuck: "Look at Max's reply just after “Yes, I have.” Find two words that name a day.",
        explain: [
          "Eva starts with “Have you ever” because she first needs to know if Max has tried pottery at all.",
          "Max says “Yes, I have” and moves into the past simple when he names the day.",
        ],
        practice: {
          instruction: "Copy the exact phrase from Max's lines that gives each detail.",
          example: {
            item: "Who went with Max",
            answer: "with a friend",
            why: "Max says he went with a friend in his first reply.",
          },
          items: [
            "The day Max went",
            "The type of class, including the article",
            "How messy it was, including the word “messy”",
          ],
          answers: [
            "last Saturday",
            "a beginner class",
            "a bit messy",
          ],
        },
      },
    },
    {
      name: "Core language",
      minutes: 6,
      objective: "Form a question about experience and switch to the past simple for when it happened.",
      studentTask: "Read the rule and examples, then complete each blank with the correct form of the verb in brackets.",
      script: {
        say: "You can make the whole exchange with two steps. Ask if it has happened, then ask about the day it happened.",
        ask: "Which verb form follows “did you” in “When did you go”?",
        ifStuck: "Compare “I went” with “Did you go.” Point to “did” and say “go” after it.",
        explain: [
          "Build the first question with “Have you ever” and the third form of the verb, like “tried” or “made.”",
          "Use the past simple for a finished occasion, as in “I went last Saturday.”",
          "In the follow-up question, “did” already shows the past, so the next verb uses its base form.",
        ],
        practice: {
          instruction: "Say the form of the verb in brackets that fits the blank.",
          example: {
            item: "Have you ever ___ a mug? (make)",
            answer: "made",
            why: "After “Have you ever,” you need the third form of “make.”",
          },
          items: [
            "Have you ever ___ a pottery class? (try)",
            "I ___ to one last Saturday. (go)",
            "When did you ___ it? (try)",
          ],
          answers: ["tried", "went", "try"],
        },
      },
    },
    {
      name: "Production",
      minutes: 4,
      objective: "Build a short exchange that moves from experience to a useful detail.",
      studentTask: "Fill the three rehearsal blanks with the correct verb forms, then write both sides of the exchange in Production and read them aloud.",
      script: {
        say: "You're deciding whether to try a pottery class. Ask me about it, then switch roles and use the last-Friday visit to answer.",
        ask: "After “Yes, I have,” what question can you ask to find out the day?",
        ifStuck: "Start the question with “When did you” and add “go.”",
        explain: [
          "Ask about the experience first so you know whether the person has a visit to talk about.",
          "Once you hear a day, ask what happened and use the answer to decide if you want to try it too.",
        ],
        practice: {
          instruction: "Complete each rehearsal line with the correct form of the verb in brackets.",
          example: {
            item: "What did you ___ there? (make)",
            answer: "make",
            why: "“Did” carries the past tense, so “make” stays in its base form.",
          },
          items: [
            "Have you ever ___ pottery? (try)",
            "When did you ___? (go)",
            "I ___ a mug last Friday. (make)",
          ],
          answers: ["tried", "go", "made"],
        },
      },
    },
  ],
  vocab: [
    {
      en: "try pottery",
      translation: "попробовать заняться керамикой",
      example: "I want to try pottery this year.",
    },
    {
      en: "give it a go",
      translation: "попробовать",
      example: "If the class looks fun, give it a go.",
    },
    {
      en: "last Saturday",
      translation: "в прошлую субботу",
      example: "We went to the market last Saturday.",
    },
    {
      en: "make a bowl",
      translation: "сделать миску",
      example: "I'd like to make a bowl for the kitchen.",
    },
    {
      en: "a bit messy",
      translation: "немного грязно",
      example: "It gets a bit messy when you work with clay.",
    },
    {
      en: "on your own",
      translation: "в одиночку",
      example: "You can go on your own if nobody is free.",
    },
    {
      en: "a beginner class",
      translation: "занятие для начинающих",
      example: "There's a beginner class on Friday.",
    },
    {
      en: "sign up for a class",
      translation: "записаться на занятие",
      example: "You can sign up for a class online.",
    },
    {
      en: "with a friend",
      translation: "с другом или подругой",
      example: "I went to the studio with a friend.",
    },
  ],
  dialogue: {
    setting: "Eva and Max stop outside a pottery studio on their way to lunch.",
    lines: [
      {
        speaker: "Eva",
        text: "Have you ever tried pottery?",
      },
      {
        speaker: "Max",
        text: "Yes, I have. I went with a friend last Saturday.",
      },
      {
        speaker: "Eva",
        text: "I want to try pottery too. Was it a beginner class?",
      },
      {
        speaker: "Max",
        text: "Yes. The teacher showed us how to make a bowl.",
      },
      {
        speaker: "Eva",
        text: "What did you make?",
      },
      {
        speaker: "Max",
        text: "A small bowl for my keys. It was a bit messy, but I loved it.",
      },
      {
        speaker: "Eva",
        text: "I'd like to give it a go. Can you go on your own?",
      },
      {
        speaker: "Max",
        text: "Sure. You can sign up for a class right here.",
      },
    ],
  },
  grammar: {
    name: "Present perfect for experience and past simple for a finished occasion",
    rule: "Ask “Have you ever” plus the third verb form about an experience up to now, then use “did” plus the base form to ask about a finished occasion and the past form to say what happened.",
    examples: [
      {
        correct: "Have you ever tried pottery?",
        note: "Eva is asking whether Max has had the experience at any time up to now.",
      },
      {
        correct: "I went with a friend last Saturday.",
        wrong: "I've gone with a friend last Saturday.",
        note: "“Last Saturday” puts this visit in a finished past time.",
      },
      {
        correct: "What did you make?",
        note: "“Did” carries the past tense and “make” stays in its base form.",
      },
    ],
  },
  pronunciation: {
    guidance: "Give the key detail a clear beat in each line. Say “last SATurday” with the strongest beat on the first syllable of “Saturday.”",
    contrasts: [
      {
        target: "tried",
        contrast: "try",
        note: "Keep the final /d/ in “tried,” even when you say the word quickly.",
      },
      {
        target: "went",
        contrast: "want",
        note: "In “went,” use the vowel you hear in “ten.”",
      },
      {
        target: "bowl",
        contrast: "ball",
        note: "In “bowl,” use the vowel you hear in “go.”",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Fill the blank with the correct form of go. We ___ to a pottery class last Friday.",
      example: {
        item: "She ___ a mug yesterday. (make)",
        answer: "made",
        why: "“Yesterday” is finished, so you use the past simple.",
      },
      hint: "“Go” has an irregular past form.",
      answer: "went",
    },
    {
      kind: "choice",
      prompt: "Choose the complete question that asks if Eva has tried painting at any time in her life up to now.",
      example: {
        item: "Which asks about any time up to now, “Have you ever tried skiing?” or “Did you try skiing on Friday?”",
        answer: "Have you ever tried skiing?",
        why: "“Ever” opens the question to any time up to now.",
      },
      hint: "Use the question with “ever” and the third form of the verb.",
      options: [
        "Did you try painting last week?",
        "Have you ever try painting?",
        "Have you ever tried painting?",
      ],
      answer: 2,
    },
    {
      kind: "match",
      prompt: "Match each cue to a reply. The cues are “Have you ever tried pottery?”, “When did you go?”, “What did you make?”, and “Who did you go with?”. The replies are “With a friend,” “A bowl,” “Yes, I have,” and “Last Saturday.”",
      example: {
        item: "How was it?",
        answer: "A bit messy.",
        why: "The reply describes what the class was like.",
      },
      hint: "Look for a person, a thing, a time, and a short yes reply.",
      pairs: [
        ["Have you ever tried pottery?", "Yes, I have."],
        ["When did you go?", "Last Saturday."],
        ["What did you make?", "A bowl."],
        ["Who did you go with?", "With a friend."],
      ],
    },
    {
      kind: "transform",
      prompt: "Use “When did you” to ask for the time in “I made the bowl on Monday.” Keep “the bowl.”",
      example: {
        item: "I tried the class on Friday. Ask for the time using “When did you.”",
        answer: "When did you try the class?",
        why: "“Did” carries the past tense when you ask for the day, so “tried” becomes “try.”",
      },
      hint: "Change “made” to its base form.",
      answer: "When did you make the bowl?",
    },
  ],
  production: {
    instruction: "At the studio door, find out whether I've tried pottery and ask when I went and what I made. Then swap roles and answer with the last-Friday visit and the mug.",
    writtenInstruction: "Write both sides of a conversation at the studio door. One person asks about pottery, and the other went last Friday and made a mug. Read both parts aloud.",
    requirements: [
      "Open with a “Have you ever” question and answer it.",
      "Include two past-simple follow-up questions about the visit.",
      "Give the day and an object you made, then say whether you'd like to try the class.",
    ],
    model: "**Eva** — Have you ever tried pottery? **Max** — Yes, I have. I took a beginner class near the market. **Eva** — When did you go? **Max** — I went last Friday with a friend from work. **Eva** — What did you make? **Max** — I made a small mug. It's a bit uneven at the top, but I use it for my pens. **Eva** — That sounds fun. I think I'll give it a go next week.",
  },
  wrapUp: {
    achieved: "You can open with an experience question and use the past simple to find out what happened on one visit.",
    nextStep: "Try the same exchange with a different activity and follow the answer with a question about who, where, or what.",
    watchFor: [
      "Switch to the past simple when you give a finished time such as “last Friday.”",
      "After “did,” use “go,” “make,” or another base form.",
    ],
    selfCheck: [
      "Can you form an experience question with “ever” and the verb “try” from memory?",
      "Can you answer a follow-up about when you went using “last Friday” and check your verb against the model?",
      "Can you turn “I made a mug” into a question starting with “What did you” and match it to your rehearsal example?",
    ],
  },
  playbook: {
    opening: "In twenty minutes, you'll be able to ask about an experience and keep the conversation going with two follow-ups.",
    closing: "You got from a yes-or-no question to the story of a visit. Keep an ear on the verb after “did,” because that's the one that can slow down your next question. Next, you'll try the same exchange with a hobby you actually want to talk about.",
    correction: "In the drill, I'll stop you on “did you went” and ask you to say the whole question with “go.” In the conversation, I'll wait until your turn ends to revisit one tense switch. I'll let article and preposition slips go if I can follow the visit.",
    onScreen: [
      "Lesson objective",
      "The invitation “Try pottery this Saturday”",
      "The cues “ever” and “last Saturday”",
    ],
  },
};
