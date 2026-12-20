// B2 trial lesson: "Who Checked the Side Door?"
//
// Twenty minutes, five stages: warm-up, vocabulary, dialogue, core language,
// production. The learner-facing layer (objective, studentTask, worked
// examples, selfCheck) prints in the student lesson PDF; the script layer
// prints only in the tutor script.
import type { TrialLesson } from "../types";

export const B2_LESSON: TrialLesson = {
  level: "B2",
  title: "Who Checked the Side Door?",
  objective: "You can relay a report, keep its uncertainty intact, and say what still needs checking.",
  promise: "You can give a credible update when people need an answer and the facts are still coming in.",
  durationMin: 20,
  focus: "You use reported speech to keep the source and strength of a claim visible.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      objective: "Identify whether an update comes from your own check or someone else's report.",
      studentTask: "Mark the source of each bold claim as OWN CHECK or OTHER PERSON using only the wording of the item.",
      script: {
        say: "People are on their way to the workshop, and the side door may be stuck. Before you send an update, look at how you know each thing.",
        ask: "In “Rosa said the side door was locked,” who supplies the information?",
        ifStuck: "Underline “Rosa said.” Point to the name and say who sent the report.",
        explain: [
          "If you say “I tried the door,” you put your own observation on the record.",
          "When you say “Rosa said,” you pass on Rosa's account and let people see the source for themselves.",
        ],
        practice: {
          instruction: "Label the source of each bold claim OWN CHECK or OTHER PERSON.",
          example: {
            item: "I pulled the handle and checked that **the door was locked**.",
            answer: "OWN CHECK",
            why: "You say you tested the handle yourself.",
          },
          items: [
            "Rosa told me that **the keypad had gone dark**.",
            "I went round and saw that **the main entrance was open**.",
            "The caretaker texted that **the side door was locked**.",
          ],
          answers: [
            "OTHER PERSON",
            "OWN CHECK",
            "OTHER PERSON",
          ],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      objective: "Use compact phrases for a source, an in-person check, and a follow-up.",
      studentTask: "Read the vocabulary examples and choose from “get hold of,” “check in person,” “keep people posted,” and “as far as I know” for each situation.",
      script: {
        say: "You need to reach someone, check the door, and tell people what happens next. Let's give each of those moves a phrase.",
        ask: "Which phrase promises to send people more news as it comes in?",
        ifStuck: "Think about a second message after an update. Read “keep people posted” and say who you'd keep posted.",
        explain: [
          "Use “get hold of” when you manage to reach someone by phone or message.",
          "If you “check in person,” you go there and see the situation for yourself.",
          "“As far as I know” limits your claim to the information you currently have.",
          "A faulty keypad can stop the door opening even when you enter the right code.",
        ],
        practice: {
          instruction: "Choose from “get hold of,” “check in person,” “keep people posted,” and “as far as I know.”",
          example: {
            item: "You make it clear that you may be missing some information.",
            answer: "as far as I know",
            why: "You limit the claim to what you currently know.",
          },
          items: [
            "You reach the caretaker after your first call goes unanswered.",
            "You go to the door yourself and see whether it opens.",
            "You send brief updates as more details come in.",
          ],
          answers: [
            "get hold of",
            "check in person",
            "keep people posted",
          ],
        },
      },
    },
    {
      name: "Dialogue",
      minutes: 3,
      objective: "Pull out the report, the possible cause, and the planned check.",
      studentTask: "Read both roles aloud and copy the short phrase that gives each requested detail.",
      script: {
        say: "You read Lia and I'll read Omar. Listen for what Rosa reports, what she suspects, and what Lia will do about it.",
        ask: "Does Rosa report a faulty keypad as a fact or a possibility?",
        ifStuck: "Read the line with “might.” Put it next to “The keypad is faulty” and hear how the claims differ.",
        explain: [
          "“Was still locked” reports the condition Rosa described at the time she spoke.",
          "“Might be faulty” passes on a possible cause and leaves room for a different explanation.",
        ],
        practice: {
          instruction: "Copy the shortest complete phrase in the dialogue that gives each detail.",
          example: {
            item: "What Omar volunteers to put up",
            answer: "a sign",
            why: "Omar offers to put up a sign to direct incoming members.",
          },
          items: [
            "The condition of the side door Rosa reported, from “still” onward",
            "The verb phrase that gives the possible fault, starting with the modal",
            "The time Lia will check, including the preposition",
          ],
          answers: [
            "still locked",
            "might be faulty",
            "at six",
          ],
        },
      },
    },
    {
      name: "Core language",
      minutes: 6,
      objective: "Report an earlier message using said and preserve what its source did and did not know.",
      studentTask: "Read the rule and examples, then fill each blank with was, were, or might be to report the message.",
      script: {
        say: "Put the source first. Then give the claim at the strength it had when you heard it.",
        ask: "What happens to “might be” when you report that phrase after “Rosa said”?",
        ifStuck: "Start with “Rosa said the keypad.” Now copy “might be faulty” straight across from her message.",
        explain: [
          "Use the person's name plus “said” when the update comes from an earlier message.",
          "When you report what was true at the time of that message, “is” can move back to “was” and “are” to “were.”",
          "Keep “might” if your source used it, since changing it to “was” turns a possibility into a reported assertion.",
        ],
        practice: {
          instruction: "Complete each report of the earlier message with was, were, or might be.",
          example: {
            item: "Rosa said, “The keypad might be faulty.” — Rosa said the keypad ___ faulty.",
            answer: "might be",
            why: "Rosa offered a possible cause, so you keep her “might be.”",
          },
          items: [
            "Rosa said, “The side door is locked.” — Rosa said the side door ___ locked.",
            "Rosa said, “The spare keys are upstairs.” — Rosa said the spare keys ___ upstairs.",
            "Rosa said, “The latch might be bent.” — Rosa said the latch ___ bent.",
          ],
          answers: [
            "was",
            "were",
            "might be",
          ],
        },
      },
    },
    {
      name: "Production",
      minutes: 4,
      objective: "Give arriving members an update that distinguishes the report, the possible cause, and your next action.",
      studentTask: "Complete the rehearsal with was, might be, or will once each, then write the member update in Production.",
      script: {
        say: "You're on the front desk. It's 5:45, members are on their way, and Rosa sent a message at 5:40. Give me the update you'd send them.",
        ask: "Which word in your update keeps the keypad fault open as a possibility?",
        ifStuck: "Give me three lines in order. Start them with “Rosa said,” “She also said,” and “I will.”",
        explain: [
          "Start with the source and time of the report so arriving members know how recent the information is.",
          "Give the possible cause and then your plan, so people can act while the cause is still open.",
        ],
        practice: {
          instruction: "Use was, might be, or will once each to complete the report and the plan.",
          example: {
            item: "The caretaker said at five, “The main entrance is open.” — The caretaker said at five that the main entrance ___ open.",
            answer: "was",
            why: "You are reporting the condition as the caretaker described it at five.",
          },
          items: [
            "Rosa at 5:40, “The side door is still locked.” — Rosa said the side door ___ still locked.",
            "Rosa at 5:40, “The keypad might be faulty.” — Rosa said the keypad ___ faulty.",
            "Your promise to check at 6:00 — I ___ check at six.",
          ],
          answers: [
            "was",
            "might be",
            "will",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "the side door",
      translation: "боковая дверь",
      example: "You'll find the side door round the corner.",
    },
    {
      en: "still locked",
      translation: "всё ещё заперта",
      example: "The door was still locked when I left.",
    },
    {
      en: "a faulty keypad",
      translation: "неисправная клавиатура кодового замка",
      example: "The caretaker replaced a faulty keypad last week.",
    },
    {
      en: "get hold of",
      translation: "связаться с кем-либо",
      example: "I couldn't get hold of the caretaker by phone.",
    },
    {
      en: "as far as I know",
      translation: "насколько я знаю",
      example: "The workshop will start at six, as far as I know.",
    },
    {
      en: "check in person",
      translation: "проверить на месте",
      example: "I'll go upstairs and check in person.",
    },
    {
      en: "a temporary entrance",
      translation: "временный вход",
      example: "They're using the loading door as a temporary entrance.",
    },
    {
      en: "put up a sign",
      translation: "повесить табличку",
      example: "We should put up a sign near the gate.",
    },
    {
      en: "keep people posted",
      translation: "держать людей в курсе",
      example: "I'll keep people posted if the start time changes.",
    },
  ],
  dialogue: {
    setting: "Lia and Omar are at a bike workshop front desk, preparing an update before the evening session.",
    lines: [
      {
        speaker: "Lia",
        text: "Did you get hold of Rosa about the side door?",
      },
      {
        speaker: "Omar",
        text: "Yes, at 5:40. Rosa said the side door was still locked.",
      },
      {
        speaker: "Lia",
        text: "Did she have any idea why?",
      },
      {
        speaker: "Omar",
        text: "Rosa said the keypad might be faulty.",
      },
      {
        speaker: "Lia",
        text: "I'll check in person at six. Can we use the main door as a temporary entrance?",
      },
      {
        speaker: "Omar",
        text: "Yes, as far as I know. I'll put up a sign at the side door.",
      },
      {
        speaker: "Lia",
        text: "Good. I'll tell tonight's group to use the main door and keep people posted.",
      },
      {
        speaker: "Omar",
        text: "Include the time of Rosa's report. Someone may already be on their way.",
      },
    ],
  },
  grammar: {
    name: "Reported speech with clear attribution",
    rule: "Use said plus a clause to attribute a report, backshift is or are when looking back at the situation as it was reported, and keep might when the source offered a possibility.",
    examples: [
      {
        correct: "Rosa said the side door was still locked.",
        note: "With “was,” you report the status at the time of Rosa's message.",
      },
      {
        correct: "Rosa said the keypad might be faulty.",
        note: "With “might,” you preserve Rosa's uncertainty about the cause.",
      },
    ],
  },
  pronunciation: {
    guidance: "Say each pair, then give the source or the modal a clear beat when it is the new information your listener needs.",
    contrasts: [
      {
        target: "might",
        contrast: "my",
        note: "Finish “might” with /t/ when you say it on its own.",
      },
      {
        target: "latch",
        contrast: "lash",
        note: "End “latch” with a “ch” sound, with a brief closure before the release.",
      },
      {
        target: "still LOCKED",
        contrast: "STILL locked",
        note: "Stress “locked” to highlight the condition and “still” to underline that it has persisted.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Complete the report with might be or was. “The latch might be bent.” — Rosa said the latch ___ bent.",
      example: {
        item: "Complete with might be or was. “The exit is blocked.” — Rosa said the exit ___ blocked.",
        answer: "was",
        why: "You are relaying the status Rosa gave at the time she spoke.",
      },
      hint: "Check whether Rosa gave a condition or floated a possibility.",
      answer: "might be",
    },
    {
      kind: "choice",
      prompt: "At 5:40 Rosa texted, “The keypad might be faulty.” Choose the update that gives the source, the time, and the same degree of certainty.",
      example: {
        item: "Omar texts, “The latch might be bent.” Choose “Omar said the latch was bent” or “Omar said the latch might be bent.”",
        answer: "Omar said the latch might be bent.",
        why: "This report keeps Omar's name and his uncertainty.",
      },
      hint: "A confirmed fault and a possible fault are different claims.",
      options: [
        "At 5:40, Rosa said the keypad was faulty.",
        "The keypad might be faulty. Somebody mentioned it at 5:40.",
        "At 5:40, Rosa said the keypad might be faulty.",
        "At 5:40, Rosa said the latch might be bent.",
      ],
      answer: 2,
    },
    {
      kind: "match",
      prompt: "Match each phrase to its job in an update. The phrases are “Rosa said,” “might be faulty,” “was still locked at 5:40,” and “I'll check at six.” The labels are “next action,” “source,” “reported status at a specific time,” and “possible cause.”",
      example: {
        item: "As far as I know, the main entrance is open.",
        answer: "limit on what you know",
        why: "You show that the claim goes only as far as your current information.",
      },
      hint: "Find the phrase that names a person and the one that makes a promise.",
      pairs: [
        ["Rosa said", "source"],
        ["might be faulty", "possible cause"],
        ["was still locked at 5:40", "reported status at a specific time"],
        ["I'll check at six", "next action"],
      ],
    },
    {
      kind: "transform",
      prompt: "Report Rosa's earlier words “The spare keys are upstairs.” Begin “Rosa said that” and backshift the verb.",
      example: {
        item: "Rosa said, “The main entrance is open.” Begin “Rosa said that” and backshift.",
        answer: "Rosa said that the main entrance was open.",
        why: "“Was” locates the reported condition at the time of Rosa's message.",
      },
      hint: "Keep the plural subject and the place.",
      answer: "Rosa said that the spare keys were upstairs.",
    },
  ],
  production: {
    instruction: "Give me the update you'd send to members on their way in. Include Rosa's 5:40 message, the plan to use the main door, and your six o'clock check.",
    writtenInstruction: "Write a group message for members on their way to the workshop. Use Rosa's 5:40 report, direct people to the main door, and say that you'll check the side door at six.",
    requirements: [
      "Attribute both Rosa's reported status and the possible cause.",
      "Give members a route they can act on now.",
      "Say when you'll check the door in person and promise an update.",
    ],
    model: "Quick update for anyone heading to the workshop. At 5:40, Rosa said the side door was still locked. She said the keypad might be faulty. Please use the main door for tonight's session and allow a few extra minutes if you usually come in round the side. I'll check the side door in person at six and post an update here after I've tried it myself.",
  },
  wrapUp: {
    achieved: "You can relay an earlier report, keep a possible cause tentative, and give people an action they can take.",
    nextStep: "Try combining two accounts from different times into an update that labels each source.",
    watchFor: [
      "Name the source where you relay information you received.",
      "Keep “might” when you pass on a possible explanation.",
      "Give a time for your next check when people are waiting on it.",
    ],
    selfCheck: [
      "Can you underline the source and time of the door report in your update?",
      "Can you circle the modal that keeps the cause open and check it against Rosa's line?",
      "Can you find one action for members and one promised check in your message?",
    ],
  },
  playbook: {
    opening: "In twenty minutes, you'll give a workshop update people can act on, even while you're still checking what happened.",
    closing: "You gave people a route and showed where the report came from. The phrase that still needs attention is “might be,” because removing it changes the claim. Next, you'll combine two reports without losing either source.",
    correction: "I'll stop a drill if you drop the source, lose “might,” or miss the requested backshift. In the update, I'll let you finish and then replay one line whose wording changes the strength of the claim. I'll let minor article and preposition slips pass when the route is clear.",
    onScreen: [
      "Lesson objective",
      "The labels “source,” “possible cause,” and “next action”",
      "Two door labels, “side door” and “main door”",
    ],
  },
};
