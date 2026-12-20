// A1 trial lesson: "Is This Your Bag?"
//
// Twenty minutes, five stages: warm-up, vocabulary, dialogue, core language,
// production. The learner-facing layer (objective, studentTask, worked
// examples, selfCheck) prints in the student lesson PDF; the script layer
// prints only in the tutor script.
import type { TrialLesson } from "../types";

export const A1_LESSON: TrialLesson = {
  level: "A1",
  title: "Is This Your Bag?",
  objective: "You can say what is in a lost bag and where to find it.",
  promise: "You can give a lost-property worker enough details to identify your bag.",
  durationMin: 20,
  focus: "You use there is and there are to introduce things and say where they are.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      objective: "Learn to spot whether a phrase means one thing or more than one.",
      studentTask: "Read the example, write ONE or MORE for each item, and say each phrase aloud.",
      script: {
        say: "Your bag is missing. Let's start with the things that are easy to count.",
        ask: "In the phrase “two keys,” how many keys are there?",
        ifStuck: "Hold up two fingers. Point to one finger and say “one key.” Point to both and say “two keys.”",
        explain: [
          "You can say “a key” when you mean one key.",
          "After “two,” you say “keys” with an s at the end.",
        ],
        practice: {
          instruction: "Read each phrase and say ONE or MORE.",
          example: {
            item: "three pens",
            answer: "MORE",
            why: "Three pens means more than one thing.",
          },
          items: [
            "a bag",
            "two keys",
            "a ticket",
          ],
          answers: ["ONE", "MORE", "ONE"],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      objective: "Learn chunks that tell you what to look for and where to look.",
      studentTask: "Read the English chunks and Russian meanings, then label each phrase THING or PLACE and read it aloud.",
      script: {
        say: "You need two details for a good clue. Start with the thing, then show me the place.",
        ask: "Does “in the side pocket” name a thing or give its place?",
        ifStuck: "Point to a bag. Now point inside a pocket. Say “bag” for the thing and “in the pocket” for the place.",
        explain: [
          "In “a bus ticket,” the word “bus” tells you what kind of ticket it is.",
          "If the keys are “in the front pocket,” you open the pocket to find them.",
          "Use “on the seat” for something you can see on top of the seat.",
        ],
        practice: {
          instruction: "Read each chunk and say THING or PLACE.",
          example: {
            item: "a water bottle",
            answer: "THING",
            why: "A water bottle is something you can pick up.",
          },
          items: [
            "on the seat",
            "a bus ticket",
            "in the side pocket",
          ],
          answers: ["PLACE", "THING", "PLACE"],
        },
      },
    },
    {
      name: "Dialogue",
      minutes: 3,
      objective: "Find the details that show which bag is Nina's.",
      studentTask: "Read the dialogue aloud twice, once per speaker, then copy the exact phrase that says where each thing is on the bus.",
      script: {
        say: "I'll read Sam's lines. You read Nina's. Look for three clues about where things are.",
        ask: "Where does Nina say the keys are?",
        ifStuck: "Find the line with “two keys.” Read the words after “keys.”",
        explain: [
          "Sam starts with the colour and the place of the bag so Nina can picture it.",
          "Nina gives two different pockets as clues, so you need the words “front” and “side.”",
        ],
        practice: {
          instruction: "Find each thing in the dialogue and read the phrase that gives its place on the bus.",
          example: {
            item: "water bottle",
            answer: "next to the bag",
            why: "Nina says the bottle is next to the bag in her last clue.",
          },
          items: [
            "blue bag",
            "keys",
            "bus ticket",
          ],
          answers: [
            "on the seat",
            "in the front pocket",
            "in the side pocket",
          ],
        },
      },
    },
    {
      name: "Core language",
      minutes: 6,
      objective: "Choose there is or there are to start a sentence about what you can find.",
      studentTask: "Read the rule and both grammar examples, then fill each blank with is or are and read the complete sentence.",
      script: {
        say: "Now you can give a clue in a full sentence. Start with “There is” or “There are.”",
        ask: "Which word completes “There ___ two keys”?",
        ifStuck: "Cover the blank and count the keys first. Two keys go with “are.”",
        explain: [
          "Use “There is” when the thing you name comes as one, like “a blue bag.”",
          "Use “There are” when you name more than one, like “two keys.”",
          "Put the place at the end so you can hear the thing before its location.",
        ],
        practice: {
          instruction: "Fill each blank with is or are, then say the whole sentence.",
          example: {
            item: "There ___ a pen in the bag.",
            answer: "is",
            why: "A pen means one pen, so you use “is.”",
          },
          items: [
            "There ___ two keys in the front pocket.",
            "There ___ a bus ticket in the side pocket.",
            "There ___ two bags on the seat.",
          ],
          answers: ["are", "is", "are"],
        },
      },
    },
    {
      name: "Production",
      minutes: 4,
      objective: "Put the clues together to identify a missing bag.",
      studentTask: "Complete the three clues with is or are, then follow the written instruction in Production and read your message aloud.",
      script: {
        say: "You have lost a green bag. Say the three clues once, then put them together in a message for the bus station.",
        ask: "What is your clue about the two coins?",
        ifStuck: "Start with “There are two coins.” Add the place from your clue card.",
        explain: [
          "Start with “I lost my bag” so the worker knows why you are calling.",
          "Use one sentence for each clue so the worker can check each thing as you speak.",
        ],
        practice: {
          instruction: "Fill each blank with is or are to get your clues ready.",
          example: {
            item: "There ___ a phone in the bag.",
            answer: "is",
            why: "You are talking about one phone, so the verb is “is.”",
          },
          items: [
            "There ___ a green bag under the seat.",
            "There ___ two coins in the front pocket.",
            "There ___ a water bottle in the side pocket.",
          ],
          answers: ["is", "are", "is"],
        },
      },
    },
  ],
  vocab: [
    {
      en: "a blue bag",
      translation: "синяя сумка",
      example: "I can see a blue bag from here.",
    },
    {
      en: "on the seat",
      translation: "на сиденье",
      example: "Your coat is on the seat.",
    },
    {
      en: "two keys",
      translation: "два ключа",
      example: "I have two keys for the flat.",
    },
    {
      en: "in the front pocket",
      translation: "в переднем кармане",
      example: "My phone is in the front pocket.",
    },
    {
      en: "a bus ticket",
      translation: "билет на автобус",
      example: "She needs a bus ticket today.",
    },
    {
      en: "in the side pocket",
      translation: "в боковом кармане",
      example: "My pen is in the side pocket.",
    },
    {
      en: "at the bus station",
      translation: "на автовокзале",
      example: "My brother is at the bus station.",
    },
    {
      en: "a water bottle",
      translation: "бутылка для воды",
      example: "I carry a water bottle to work.",
    },
    {
      en: "under the seat",
      translation: "под сиденьем",
      example: "My bag is under the seat.",
    },
  ],
  dialogue: {
    setting: "Nina calls Sam at the bus station to ask about her lost bag.",
    lines: [
      {
        speaker: "Nina",
        text: "Hi. I lost my bag on the bus.",
      },
      {
        speaker: "Sam",
        text: "I'm on the bus now. There is a blue bag on the seat.",
      },
      {
        speaker: "Nina",
        text: "Mine is blue. There are two keys in the front pocket.",
      },
      {
        speaker: "Sam",
        text: "Yes, I can see the keys. What else is in your bag?",
      },
      {
        speaker: "Nina",
        text: "There is a bus ticket in the side pocket.",
      },
      {
        speaker: "Sam",
        text: "Yes, that's here too. Is this your bottle?",
      },
      {
        speaker: "Nina",
        text: "Yes, there's a water bottle next to the bag.",
      },
      {
        speaker: "Sam",
        text: "OK. Your bag will be at the bus station office.",
      },
    ],
  },
  grammar: {
    name: "There is and there are",
    rule: "Start with “There is” for one thing and “There are” for more than one, then name the thing and give its place.",
    examples: [
      {
        correct: "There is a blue bag on the seat.",
        note: "A blue bag means one bag.",
      },
      {
        correct: "There are two keys in the front pocket.",
        wrong: "There is two keys in the front pocket.",
        note: "Two keys means more than one key.",
      },
    ],
  },
  pronunciation: {
    guidance: "Say each pair slowly, then put the first word or phrase back into a clue about a bag.",
    contrasts: [
      {
        target: "bag",
        contrast: "back",
        note: "Finish “bag” with the /g/ sound you hear at the start of “go.”",
      },
      {
        target: "seat",
        contrast: "sit",
        note: "Use the vowel in “see” for “seat.”",
      },
      {
        target: "key",
        contrast: "keys",
        note: "Add a short buzzing sound at the end of “keys.”",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Fill the blank with is or are. There ___ two tickets in the bag.",
      example: {
        item: "There ___ a key on the seat.",
        answer: "is",
        why: "A key means one key, so you use “is.”",
      },
      hint: "Look for the number before “tickets.”",
      answer: "are",
    },
    {
      kind: "choice",
      prompt: "Choose the sentence that puts a blue bag below the seat.",
      example: {
        item: "Which phrase means “below the table,” on the table or under the table?",
        answer: "under the table",
        why: "“Under” tells you to look below the table.",
      },
      hint: "One sentence names a place below something.",
      options: [
        "There is a blue bag on the seat.",
        "There is a blue bag under the seat.",
        "There is a blue bag in the side pocket.",
      ],
      answer: 1,
    },
    {
      kind: "match",
      prompt: "Match each English chunk to its Russian meaning. English chunks in order are “on the seat,” “a bus ticket,” “under the seat,” and “in the side pocket.” Choose from «под сиденьем», «в боковом кармане», «на сиденье», and «билет на автобус».",
      example: {
        item: "a blue bag",
        answer: "синяя сумка",
        why: "“Blue” gives the colour of the bag.",
      },
      hint: "Find the ticket first, then match the three places.",
      pairs: [
        ["on the seat", "на сиденье"],
        ["a bus ticket", "билет на автобус"],
        ["under the seat", "под сиденьем"],
        ["in the side pocket", "в боковом кармане"],
      ],
    },
    {
      kind: "transform",
      prompt: "Change “There is a key on the seat” so it says “two keys.” Keep the place and write the full sentence without a contraction.",
      example: {
        item: "There is a pen in the bag. Change “a pen” to “two pens.”",
        answer: "There are two pens in the bag.",
        why: "When you change one pen to two pens, the verb changes to “are.”",
      },
      hint: "Change the verb as well as the number.",
      answer: "There are two keys on the seat.",
    },
  ],
  production: {
    instruction: "Pretend you're calling the bus station. Tell me you lost your bag, then use the three clues above so I can find it.",
    writtenInstruction: "Write a short message to the bus station about your lost bag. Use the three clues from Stage 5, then read the message aloud.",
    requirements: [
      "Say that you lost your bag on the bus.",
      "Say where the green bag, the two coins, and the water bottle are.",
      "Use both “There is” and “There are.”",
    ],
    model: "Hello. I lost my bag on the bus today. There is a green bag under the seat. I think it is my bag. There are two coins in the front pocket. There is a water bottle in the side pocket. The bottle is white. My name is Alex. Can you look for the bag, please? I am at the bus station now.",
  },
  wrapUp: {
    achieved: "You can name a thing, give its place, and choose is or are for a lost-bag clue.",
    nextStep: "Practise asking where something is and answering with a full clue.",
    watchFor: [
      "Use are when your clue starts with two or more things.",
      "Check that you say which pocket you mean.",
    ],
    selfCheck: [
      "Can you finish “There ___ two coins” without looking at the rule?",
      "Can you write a clue for one bottle in the side pocket and check it against the model?",
      "Can you point to two different places that show “on the seat” and “under the seat”?",
    ],
  },
  playbook: {
    opening: "In twenty minutes, you'll be able to give three clues about a lost bag. Let's see if your clues can get it back.",
    closing: "You gave me clues I can check. The verb is the part to keep checking when the number changes. Next, you'll practise asking for the same details.",
    correction: "When you switch is and are in the drill, I'll point to the number and let you try again. When you give all your clues, I'll wait until you finish and fix one is or are error. I'll let small mistakes with a or the pass when the clue is clear.",
    onScreen: [
      "Lesson objective",
      "“a key” beside “two keys”",
      "The first lost-bag clue with the verb blanked out",
    ],
  },
};
