// C2 trial lesson: "Yes to Two Fridays"
//
// Twenty minutes, five stages: warm-up, vocabulary, dialogue, core language,
// production. The learner-facing layer (objective, studentTask, worked
// examples, selfCheck) prints in the student lesson PDF; the script layer
// prints only in the tutor script.
import type { TrialLesson } from "../types";

export const C2_LESSON: TrialLesson = {
  level: "C2",
  title: "Yes to Two Fridays",
  objective: "You can express the same limited endorsement in a private exchange and in public minutes without giving either audience a stronger commitment.",
  promise: "You can back a sensible next step without letting your support turn into approval for the whole plan.",
  durationMin: 20,
  focus: "You adjust register and the scope of endorsement through wording, placement, and tone.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      objective: "Identify what a speaker has actually agreed to authorize.",
      studentTask: "Label each decision PILOT ONLY, REGULAR OPENING, or NO DECISION based on what the wording authorizes.",
      script: {
        say: "The museum director wants a yes or no on staying open late. You're ready to agree to two more Fridays, and people are already talking about a permanent change.",
        ask: "If you agree to two more Fridays on a trial basis, what have you authorized beyond those two dates?",
        ifStuck: "Underline “two more Fridays.” Imagine someone booking a third Friday and see whether the decision covers it.",
        explain: [
          "Approval of two more dates authorizes a finite trial, even if everyone hopes it will lead to more.",
          "A decision to review the figures says when you will revisit the question and leaves authorization open.",
          "An open-ended change to the timetable carries a commitment beyond the trial dates.",
        ],
        practice: {
          instruction: "Label the authorization PILOT ONLY, REGULAR OPENING, or NO DECISION.",
          example: {
            item: "We'll consider the proposal after we see the figures.",
            answer: "NO DECISION",
            why: "The review is scheduled, but no opening has been authorized.",
          },
          items: [
            "Let's authorize two more late Fridays and review after the second.",
            "Put late Fridays on the regular timetable from next month.",
            "Leave the proposal open until finance gets back to us.",
          ],
          answers: [
            "PILOT ONLY",
            "REGULAR OPENING",
            "NO DECISION",
          ],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      objective: "Distinguish expressions that give a temporary limit, a considered judgment, or reluctant acceptance.",
      studentTask: "Read the vocabulary examples, then choose from “on balance,” “for now,” “as it stands,” and “I can live with it” for each implication.",
      script: {
        say: "Your colleague can hear a yes in three different ways. Work out what each version tells them about the time limit, the evidence, or your attitude.",
        ask: "Which of the four expressions suggests you'd accept a plan despite reservations?",
        ifStuck: "Compare “I can live with it” with “I'm in favour.” Read both as replies to your second-choice proposal.",
        explain: [
          "“On balance” signals that you've weighed competing considerations before reaching a view.",
          "“For now” limits how long the position holds and tells the listener little about how you feel about it.",
          "“I can live with it” makes a plan sound tolerable and may land as reluctant acceptance.",
        ],
        practice: {
          instruction: "Choose from “on balance,” “for now,” “as it stands,” and “I can live with it.” Capitalize a phrase when it starts a sentence.",
          example: {
            item: "Refer to the current wording of a proposal before any amendments.",
            answer: "as it stands",
            why: "The phrase singles out the version currently on the table.",
          },
          items: [
            "Signal that your judgment comes after weighing the arguments.",
            "Limit an agreement to the present period.",
            "Say in conversation that a plan is tolerable despite your reservations.",
          ],
          answers: [
            "on balance",
            "for now",
            "I can live with it",
          ],
        },
      },
    },
    {
      name: "Dialogue",
      minutes: 3,
      objective: "Identify the expressions that narrow an endorsement and keep a stronger judgment open.",
      studentTask: "Read the dialogue aloud twice, once per speaker, then copy the exact expression that performs each requested job.",
      script: {
        say: "Read Dev while I read Ruth. Notice where Dev's own attitude comes through and what Ruth would put on the public record.",
        ask: "What does “as a pilot” let Ruth endorse?",
        ifStuck: "Read Ruth's second turn up to “back it,” then read it again with “as a pilot” and point to the words that limit the approval.",
        explain: [
          "Ruth's “as a pilot” narrows what she is prepared to back to one version of the plan.",
          "Dev's “I wouldn't go so far as to” declines a stronger judgment while leaving room for the limited approval he has just given.",
          "Ruth puts the dates and review point in the minutes because a public record needs to survive outside the room.",
        ],
        practice: {
          instruction: "Copy the phrase from the dialogue for each job, keeping the wording exact.",
          example: {
            item: "Ruth's phrase for misleading an audience, starting with “give”",
            answer: "give the wrong impression",
            why: "Ruth uses it to flag that a short approval could imply a broader commitment.",
          },
          items: [
            "Ruth's two-word marker that she has weighed the evidence",
            "Ruth's three-word qualifier that limits the scope of her support",
            "Dev's rejection of the stronger description, from “I wouldn't” through “success”",
          ],
          answers: [
            "On balance",
            "as a pilot",
            "I wouldn't go so far as to call it a success",
          ],
        },
      },
    },
    {
      name: "Core language",
      minutes: 6,
      objective: "Distinguish scoped endorsement, reluctant acceptance, and withholding a verdict.",
      studentTask: "Read the language rule and examples, then label each line LIMITED SUPPORT, RELUCTANT ACCEPTANCE, or WITHHELD VERDICT.",
      script: {
        say: "Imagine someone quotes just one line from your reply. Let's make sure the part they quote still carries the right commitment.",
        ask: "In “I can back it as a pilot,” what stops “I can back it” from sounding like blanket approval?",
        ifStuck: "Cover “as a pilot.” Compare what you would be comfortable putting to a vote with and without those words.",
        explain: [
          "Put the limit next to the endorsement so even a short quotation carries the same scope.",
          "“I can live with it” puts your tolerance on display, which can sound more grudging in a circulated record than it did in the room.",
          "“I wouldn't go so far as to call it a success” sets an upper limit on the judgment while leaving the case for another trial open.",
        ],
        practice: {
          instruction: "Choose LIMITED SUPPORT, RELUCTANT ACCEPTANCE, or WITHHELD VERDICT for each line.",
          example: {
            item: "I'm prepared to back two more dates as a test.",
            answer: "LIMITED SUPPORT",
            why: "The speaker endorses named dates for a defined purpose.",
          },
          items: [
            "It's hardly ideal, but I can live with it.",
            "I'd sign off on two further dates, subject to a review.",
            "I wouldn't go so far as to say the trial has worked.",
          ],
          answers: [
            "RELUCTANT ACCEPTANCE",
            "LIMITED SUPPORT",
            "WITHHELD VERDICT",
          ],
        },
      },
    },
    {
      name: "Production",
      minutes: 4,
      objective: "Move the same pilot decision between a candid exchange and a public record.",
      studentTask: "Fill the gaps with “as a pilot,” “two further Fridays,” and “after the second,” using each once, then write both versions in Production and compare what each one authorizes.",
      script: {
        say: "Tell me privately what you're prepared to support. Now imagine the minutes go on the museum website and record the same decision for people who weren't in the room.",
        ask: "Which wording in your minutes prevents a reader from assuming late Fridays will now be permanent?",
        ifStuck: "Put “two further Fridays” and “review attendance after the second” in the record first. Then give me a candid line using “I can back.”",
        explain: [
          "In the private exchange, you can explain what tipped the balance and use your own voice.",
          "In the minutes, name the approved action and the review point so a reader can identify exactly what changed.",
        ],
        practice: {
          instruction: "Use “as a pilot,” “two further Fridays,” and “after the second” once each, keeping the sentence frames unchanged.",
          example: {
            item: "Review timing. The board will revisit the proposal ___ the summer. Use “before,” “during,” or “after” for a review once summer ends.",
            answer: "after",
            why: "“After” puts the review outside the period the board is assessing.",
          },
          items: [
            "Scope. I can back it ___.",
            "Dates. Late opening is approved for ___.",
            "Review. Attendance will be reviewed ___.",
          ],
          answers: [
            "as a pilot",
            "two further Fridays",
            "after the second",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "on balance",
      translation: "взвесив все доводы",
      example: "I'd support the change, on balance.",
    },
    {
      en: "for now",
      translation: "пока, на данный момент",
      example: "We'll keep the smaller room for now.",
    },
    {
      en: "as it stands",
      translation: "в нынешнем виде",
      example: "I can't endorse the proposal as it stands.",
    },
    {
      en: "falls short of",
      translation: "не дотягивает до",
      example: "The result falls short of the attendance target.",
    },
    {
      en: "there's a case for",
      translation: "есть основания для",
      example: "Even so, there's a case for trying again in spring.",
    },
    {
      en: "I wouldn't go so far as to",
      translation: "я бы не стал… (это был бы слишком сильный вывод)",
      example: "Given the mixed results, I wouldn't go so far as to recommend a permanent change.",
    },
    {
      en: "give the wrong impression",
      translation: "создать неверное впечатление",
      example: "The headline could give the wrong impression.",
    },
    {
      en: "I can live with it",
      translation: "я готов с этим смириться",
      example: "It's my second choice, but I can live with it.",
    },
    {
      en: "sign off on",
      translation: "официально одобрить",
      example: "The board can sign off on a short extension.",
    },
  ],
  dialogue: {
    setting: "Ruth and Dev are checking the museum board minutes after a vote on late opening.",
    lines: [
      {
        speaker: "Dev",
        text: "The proposal as it stands is to open late on two further Fridays and review the turnout.",
      },
      {
        speaker: "Ruth",
        text: "The average still falls short of our target, but there’s enough variation to look again.",
      },
      {
        speaker: "Dev",
        text: "Given the swing between the two nights, there's a case for another pair of dates.",
      },
      {
        speaker: "Ruth",
        text: "On balance, I can back it as a pilot.",
      },
      {
        speaker: "Dev",
        text: "It's two more shifts for my team, but I can live with it. I wouldn't go so far as to call it a success.",
      },
      {
        speaker: "Ruth",
        text: "Agreed. Saying the board backed late opening could give the wrong impression.",
      },
      {
        speaker: "Dev",
        text: "Right. We can sign off on two more Fridays for now.",
      },
      {
        speaker: "Ruth",
        text: "I'll record the two Fridays and a review after the second.",
      },
    ],
  },
  grammar: {
    name: "Scope and register in a qualified endorsement",
    rule: "Put the limit next to the approval, reserve any stronger verdict explicitly when it matters, and choose wording the intended audience can interpret without hearing your tone.",
    examples: [
      {
        correct: "On balance, I can back it as a pilot.",
        note: "“On balance” signals a considered decision, and “as a pilot” identifies exactly what Ruth supports.",
      },
      {
        correct: "I wouldn't go so far as to call it a success.",
        note: "Dev declines the verdict “success” while leaving room to authorize another test.",
      },
    ],
  },
  pronunciation: {
    guidance: "Read the same wording with each main beat. Listen for whether the strongest signal is agreement, attitude, or the boundary on the decision.",
    contrasts: [
      {
        target: "I can BACK it as a pilot",
        contrast: "I can back it as a PILOT",
        note: "The first places the weight on your support, and the second places it on the limit.",
      },
      {
        target: "I can LIVE with it",
        contrast: "I can live with IT",
        note: "Give “live” the beat when you mean tolerable, or stress “it” when picking this option out of two.",
      },
      {
        target: "for NOW",
        contrast: "for now",
        note: "A strong beat on “now” puts the temporary nature of the arrangement into focus.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Complete the reply with “on balance,” “for now,” or “as it stands.” Use the phrase that limits how long the arrangement applies. “We'll keep the current rota ___ and set a new one once we have the figures.”",
      example: {
        item: "Complete with “on balance,” “for now,” or “as it stands” to identify the current version. “The draft ___ leaves out the review date.”",
        answer: "as it stands",
        why: "The phrase identifies the present version of the draft, which can still be amended.",
      },
      hint: "The clause after the gap says when the arrangement will change.",
      answer: "for now",
    },
    {
      kind: "choice",
      prompt: "The board approved exactly two more late Fridays, with a review of attendance after the second. Choose the public minute that records the decision in full and implies neither reluctance nor a longer commitment.",
      example: {
        item: "The board approved one Sunday as a trial. Choose “The board approved Sunday opening” or “The board approved one Sunday opening on a trial basis.”",
        answer: "The board approved one Sunday opening on a trial basis.",
        why: "A reader can see both the extent of the approval and its experimental purpose.",
      },
      hint: "Check the number of dates, what was authorized, and when the team will review it.",
      options: [
        "The board approved late Friday opening and will monitor attendance.",
        "The board reluctantly agreed to two further late Fridays and will review attendance after the second.",
        "The board agreed to consider two further late Fridays after reviewing attendance.",
        "The board approved two further late Fridays and will review attendance after the second.",
      ],
      answer: 3,
    },
    {
      kind: "match",
      prompt: "Match each reply to the implication most directly signalled by its wording. Replies in order are “I can live with it,” “I can back it as a pilot,” “I wouldn't go so far as to call it a success,” and “There's a case for trying again.” The labels are “support confined to a test,” “grounds for considering a repeat,” “reluctant tolerance,” and “a stronger verdict explicitly withheld.”",
      example: {
        item: "We can keep it for now.",
        answer: "temporary acceptance",
        why: "“For now” gives the acceptance a time limit.",
      },
      hint: "Look for the cue that restricts the approval, the cue that limits the verdict, and the cue that reveals attitude.",
      pairs: [
        ["I can live with it", "reluctant tolerance"],
        ["I can back it as a pilot", "support confined to a test"],
        ["I wouldn't go so far as to call it a success", "a stronger verdict explicitly withheld"],
        ["There's a case for trying again", "grounds for considering a repeat"],
      ],
    },
    {
      kind: "transform",
      prompt: "Turn the private comment “I can live with one Sunday opening if we check how many people come” into a neutral minute. Use the frame “The board approved ___, subject to ___.” Fill the gaps with two of these exact phrases in the appropriate order: “one Sunday opening,” “regular Sunday opening,” “a review of visitor numbers,” “a successful outcome.”",
      example: {
        item: "“I can live with one extra workshop if we review the cost.” Use “The board approved ___, subject to ___” with “one extra workshop” and “a cost review.”",
        answer: "The board approved one extra workshop, subject to a cost review.",
        why: "The minute preserves the scope and the condition while leaving the speaker's personal attitude out of the decision.",
      },
      hint: "Find the single authorized event and the check that the board requires.",
      answer: "The board approved one Sunday opening, subject to a review of visitor numbers.",
    },
  ],
  production: {
    instruction: "Back two further late Fridays as a pilot after mixed attendance. Give me the candid version first, then say what should go in the public minutes. The review comes after the second Friday.",
    writtenInstruction: "Write a private reply to a colleague and a minute for the public record of the same decision. Attendance has varied between Fridays. The decision covers two more late Fridays, with a review of attendance after the second.",
    requirements: [
      "Make your private endorsement sound considered and limit it to the pilot.",
      "Record the number of openings and the review point in neutral language for the public.",
      "Avoid implying that regular late opening has been approved or that the trial has succeeded.",
    ],
    model: "To a colleague — On balance, I can back two more Fridays as a pilot. The turnout has been all over the place, and another two evenings would give us a better basis for a decision. I'd hold off on calling it a success. Public minutes — The board approved two further late Friday openings. Attendance will be reviewed after the second before the board considers a regular late opening.",
  },
  wrapUp: {
    achieved: "You can sound candid in private and precise in public while preserving the same decision.",
    nextStep: "Practise this shift with a case where you accept one condition and explicitly reserve judgment on another.",
    watchFor: [
      "Keep the limit in the same clause as the endorsement when a line might be quoted alone.",
      "Replace any private signal of reluctance with the decision itself when drafting a neutral record.",
      "Check that the number of dates and the review point survive the register change.",
    ],
    selfCheck: [
      "Can you underline the words that limit both of your versions to the same pilot?",
      "Can you find the review point in your public minute without needing to read the private reply?",
      "Can you explain which could sound reluctant, “I can live with it” or “I can back it as a pilot,” and check Stage 2 for the reason?",
    ],
  },
  playbook: {
    opening: "In twenty minutes, you'll give a qualified yes that sounds human to a colleague and survives being quoted in the board minutes.",
    closing: "You gave the same decision two voices. Keep the scope beside the approval, because that clause may be the only part someone quotes. Next, you'll practise the same move when your support depends on a condition.",
    correction: "I'll stop a drill if the wording broadens the decision or changes the speaker's stance. After your two versions, I'll quote the line a reader is most likely to lift and let you repair it if the limit disappears. I'll leave alternative wording alone when it preserves the decision and fits the audience.",
    onScreen: [
      "Lesson objective",
      "Two further Fridays and a review after the second",
      "The audience labels “private reply” and “public minutes”",
    ],
  },
};
