// C1 trial lesson: "Keep the Room, Change the Hours"
//
// Twenty minutes, five stages: warm-up, vocabulary, dialogue, core language,
// production. The learner-facing layer (objective, studentTask, worked
// examples, selfCheck) prints in the student lesson PDF; the script layer
// prints only in the tutor script.
import type { TrialLesson } from "../types";

export const C1_LESSON: TrialLesson = {
  level: "C1",
  title: "Keep the Room, Change the Hours",
  objective: "You can redirect a discussion by singling out what caused the problem and what needs to change.",
  promise: "You can stop a team from fixing the wrong problem and make your proposal easy to act on.",
  durationMin: 20,
  focus: "You use it-clefts to isolate a cause and what-clefts to foreground a proposed change.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      objective: "Distinguish the obstacle people describe from the change they want.",
      studentTask: "Label the bold part of each sentence CAUSE or PROPOSAL based on what it does in the sentence.",
      script: {
        say: "Attendance at the repair café is down. One person wants to move it. You have the feedback in front of you, and it points somewhere else.",
        ask: "If people say they were at work during the session, does that evidence point to the venue or the opening hours?",
        ifStuck: "Put “I couldn't find the room” next to “I was at work at two.” Give each complaint a heading.",
        explain: [
          "People can struggle to attend because of when you open even when they know exactly where you are.",
          "A cause explains why attendance fell, while a proposal tells people what you want to do about it.",
        ],
        practice: {
          instruction: "Say CAUSE or PROPOSAL for the bold part.",
          example: {
            item: "We should **open after work one evening**.",
            answer: "PROPOSAL",
            why: "The phrase describes a change the team could make.",
          },
          items: [
            "People stayed away because of **the two o'clock start**.",
            "Let's offer **a Saturday session**.",
            "**A broken booking link** stopped people signing up.",
          ],
          answers: [
            "CAUSE",
            "PROPOSAL",
            "CAUSE",
          ],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      objective: "Choose expressions for keeping a workable arrangement, testing a change, and challenging a diagnosis.",
      studentTask: "Read the chunks and their glosses, then choose from “keep the venue,” “run a trial session,” “miss the point,” and “look at the feedback” for each situation.",
      script: {
        say: "You may need to push back on a suggestion and still keep the meeting moving. Try these phrases on the repair café problem.",
        ask: "Which phrase suggests testing one session before making a permanent change?",
        ifStuck: "Picture one date pencilled in on a calendar and no other dates booked. Say “run a trial session.”",
        explain: [
          "“Keep the venue” tells people you want to carry on using the same place.",
          "If you say a suggestion would “miss the point,” you are challenging how it addresses the problem.",
          "“Run a trial session” offers something specific to test before you commit to a regular slot.",
        ],
        practice: {
          instruction: "Choose from “keep the venue,” “run a trial session,” “miss the point,” and “look at the feedback.”",
          example: {
            item: "You ask colleagues to read the comments before voting.",
            answer: "look at the feedback",
            why: "You want the decision to account for what people actually told you.",
          },
          items: [
            "You recommend staying in the room the café already uses.",
            "You propose trying a new time once before committing.",
            "You say a proposal fails to address the real issue.",
          ],
          answers: [
            "keep the venue",
            "run a trial session",
            "miss the point",
          ],
        },
      },
    },
    {
      name: "Dialogue",
      minutes: 3,
      objective: "Track how Priya moves the discussion from a suspected cause to a specific proposal.",
      studentTask: "Read the dialogue aloud twice, once per speaker, then copy the exact noun phrase that answers each cue.",
      script: {
        say: "Read Priya's lines while I read Dan's. Follow the moment where she gets him to look at the hours instead of the room.",
        ask: "What change does Priya ask Dan to consider once they agree on the cause?",
        ifStuck: "Find “What we need is” and stop at the full stop. Read the phrase you just uncovered.",
        explain: [
          "Priya pulls “the opening hours” to the front of her explanation because Dan has been talking about the venue.",
          "When she says “What we need is,” she sets up the next phrase as the change worth discussing.",
        ],
        practice: {
          instruction: "Copy the exact noun phrase from the dialogue for each cue.",
          example: {
            item: "The place Dan first suggests",
            answer: "the library",
            why: "Dan opens the conversation by asking whether they should move the café there.",
          },
          items: [
            "What Priya identifies as the cause",
            "What Priya says they need",
            "What Priya asks Dan to check, including “the”",
          ],
          answers: [
            "the opening hours",
            "a Saturday slot",
            "the room calendar",
          ],
        },
      },
    },
    {
      name: "Core language",
      minutes: 6,
      objective: "Put the information under discussion in the focus position of either cleft.",
      studentTask: "Read the two grammar examples, then rewrite each source sentence using the exact frame supplied and keeping the same claim.",
      script: {
        say: "These two sentence shapes give you control over what the listener pays attention to. One singles out the cause, and the other presents what you need.",
        ask: "In “It was the opening hours that kept people away,” which phrase corrects Dan's assumption?",
        ifStuck: "Put “the opening hours” on a card and slide it between “It was” and “that kept people away.” Read the whole line.",
        explain: [
          "In “It was X that did Y,” the phrase after “was” answers the live question of what caused Y.",
          "Use “What we need is” to prepare the listener for the proposal that comes after “is.”",
          "Give the focused phrase a clear beat in speech so the wording and stress direct attention to the same information.",
        ],
        practice: {
          instruction: "Rewrite using the supplied frame and keep the same cause or proposal.",
          example: {
            item: "The heat drove people out. Use “It was ___ that drove people out.”",
            answer: "It was the heat that drove people out.",
            why: "The cleft identifies the heat as the particular cause you want to highlight.",
          },
          items: [
            "The booking link stopped people signing up. Use “It was ___ that stopped people signing up.”",
            "We need an evening slot. Use “What we need is ___.”",
            "The repair queue put visitors off. Use “It was ___ that put visitors off.”",
          ],
          answers: [
            "It was the booking link that stopped people signing up.",
            "What we need is an evening slot.",
            "It was the repair queue that put visitors off.",
          ],
        },
      },
    },
    {
      name: "Production",
      minutes: 4,
      objective: "Use a precise correction and a focused proposal in a brief intervention at a meeting.",
      studentTask: "Fill the rehearsal gaps with “the sign-up form,” “a shorter form,” and “one week,” using each once, then write the meeting intervention in Production.",
      script: {
        say: "You're at a bike workshop meeting now. Someone wants to move the workshop, but the feedback points to its long sign-up form. Step in and get us to the change you want.",
        ask: "Which part of your proposal can the team test without moving the workshop?",
        ifStuck: "Start with “It was the sign-up form.” Then use “What we need is” and name the change.",
        explain: [
          "Give one piece of evidence before the correction so your listener can see why you are redirecting the discussion.",
          "State the proposed change where it gets its own focus, then give the team one concrete action to take.",
        ],
        practice: {
          instruction: "Use “the sign-up form,” “a shorter form,” and “one week” once each to rehearse the intervention.",
          example: {
            item: "Cause cue “school holidays.” It was ___ that reduced attendance.",
            answer: "the school holidays",
            why: "The focus position singles out the holidays as the cause of the drop.",
          },
          items: [
            "Obstacle. It was ___ that put people off.",
            "Replacement. What we need is ___.",
            "Test period. Let's try it for ___.",
          ],
          answers: [
            "the sign-up form",
            "a shorter form",
            "one week",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "the opening hours",
      translation: "часы работы",
      example: "We may need to change the opening hours in winter.",
    },
    {
      en: "a Saturday slot",
      translation: "время в субботнем расписании",
      example: "The library offered us a Saturday slot.",
    },
    {
      en: "keep the venue",
      translation: "оставить прежнее место проведения",
      example: "We can keep the venue if we change the start time.",
    },
    {
      en: "miss the point",
      translation: "упустить суть",
      example: "We'd miss the point if we only talked about cost.",
    },
    {
      en: "run a trial session",
      translation: "провести пробное занятие",
      example: "We can run a trial session before we print the new calendar.",
    },
    {
      en: "come straight from work",
      translation: "прийти сразу после работы",
      example: "A lot of people come straight from work.",
    },
    {
      en: "look at the feedback",
      translation: "посмотреть отзывы",
      example: "Let's look at the feedback before we change anything.",
    },
    {
      en: "make it easier to get there",
      translation: "упростить дорогу туда",
      example: "A direct bus would make it easier to get there.",
    },
    {
      en: "before we commit",
      translation: "прежде чем принять окончательное решение",
      example: "Let's check the budget before we commit.",
    },
  ],
  dialogue: {
    setting: "Priya and Dan are reviewing turnout at their volunteer repair café.",
    lines: [
      {
        speaker: "Dan",
        text: "Shall we move to the library? That might make it easier to get there.",
      },
      {
        speaker: "Priya",
        text: "Let's look at the feedback. Every person who cancelled said they were at work at two.",
      },
      {
        speaker: "Dan",
        text: "Right. If we only changed the address, we'd miss the point.",
      },
      {
        speaker: "Priya",
        text: "Exactly. It was the opening hours that kept people away.",
      },
      {
        speaker: "Dan",
        text: "We could keep the venue and open later, so people can come straight from work.",
      },
      {
        speaker: "Priya",
        text: "We could. What we need is a Saturday slot. We can staff that more easily.",
      },
      {
        speaker: "Dan",
        text: "Let's run a trial session next month before we commit.",
      },
      {
        speaker: "Priya",
        text: "Good. Could you check the room calendar this afternoon?",
      },
    ],
  },
  grammar: {
    name: "It-clefts and what-clefts for redirecting attention",
    rule: "Use “It was X that…” to identify X within an event under discussion, and use “What we need is X” to present X as the proposed solution.",
    examples: [
      {
        correct: "It was the opening hours that kept people away.",
        note: "The hours fill the focus position because Priya is correcting the assumption that the venue was the cause.",
      },
      {
        correct: "What we need is a Saturday slot.",
        note: "The what-clause sets up a need, and the phrase after “is” specifies the proposal.",
      },
    ],
  },
  pronunciation: {
    guidance: "Say each pair using the situations in its note. Give the capitalized words the main beat, then use the same shift in focus in your own proposal.",
    contrasts: [
      {
        target: "It was the opening HOURS",
        contrast: "It was the opening hours on WEDNESDAYS",
        note: "Give “hours” the main beat to single out the opening times, or give “Wednesdays” the beat to single out the day.",
      },
      {
        target: "a SATURDAY slot",
        contrast: "a Saturday SLOT",
        note: "Stress “Saturday” to contrast it with a weekday and “slot” to contrast it with something else on offer, such as a room.",
      },
      {
        target: "It WAS the form",
        contrast: "It was the FORM",
        note: "Stress “was” to insist that a disputed claim is true and “form” to identify which thing caused the problem.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Complete the it-cleft with that, what, or than. It was the timing ___ kept people away.",
      example: {
        item: "Complete the it-cleft with that, what, or than. It was the address ___ confused people.",
        answer: "that",
        why: "“That” introduces the clause about what the address did.",
      },
      hint: "The blank links the focused noun phrase to the rest of the event.",
      answer: "that",
    },
    {
      kind: "choice",
      prompt: "The chair blames the venue for low turnout. Choose the it-cleft that singles out the opening hours as the cause of low turnout.",
      example: {
        item: "Which it-cleft singles out the booking link, “It was the booking link that failed” or “It was on Tuesday that the link failed”?",
        answer: "It was the booking link that failed.",
        why: "The booking link sits after “It was,” where the sentence places its focus.",
      },
      hint: "Look for the focused phrase immediately after “It was.”",
      options: [
        "It was the venue that kept people away.",
        "It was the opening hours that kept people away.",
        "What we need is longer opening hours.",
        "It was after the opening hours changed that we ran the survey.",
      ],
      answer: 1,
    },
    {
      kind: "match",
      prompt: "Match each line to the focus it supplies. The lines are “It was the room that let us down,” “It was on Monday that the room became unavailable,” “What we need is a Saturday slot,” and “What we already have is a team of volunteers.” The labels are “time of the change,” “resource in place,” “source of the problem,” and “proposed solution.”",
      example: {
        item: "It was Priya who handled the bookings.",
        answer: "person responsible for bookings",
        why: "The cleft identifies who took responsibility for that job.",
      },
      hint: "Find the phrase that fills the focus position before you choose a label.",
      pairs: [
        ["It was the room that let us down", "source of the problem"],
        ["It was on Monday that the room became unavailable", "time of the change"],
        ["What we need is a Saturday slot", "proposed solution"],
        ["What we already have is a team of volunteers", "resource in place"],
      ],
    },
    {
      kind: "transform",
      prompt: "Rewrite “We need a clearer sign-up form” to focus the form. Start with “What we need is” and keep the original noun phrase.",
      example: {
        item: "We need an evening slot. Start with “What we need is.”",
        answer: "What we need is an evening slot.",
        why: "The what-clause sets up the need and gives the proposed slot its own focus after “is.”",
      },
      hint: "Move the whole noun phrase, including its article, to the end.",
      answer: "What we need is a clearer sign-up form.",
    },
  ],
  production: {
    instruction: "At the bike workshop meeting, respond to my suggestion that we move. Use the evidence that three visitors abandoned the long sign-up form, then get us to a one-week test of a shorter form.",
    writtenInstruction: "Write your brief intervention for a bike workshop meeting where someone has suggested moving. Three visitors said they gave up on the long sign-up form. Propose testing a shorter form for one week.",
    requirements: [
      "Use the visitor feedback to support an it-cleft that identifies the obstacle.",
      "Use a what-cleft to propose the replacement.",
      "Close with a one-week test and a way to see if it helps.",
    ],
    model: "Before we look at other venues, three people told us they gave up halfway through booking. It was the sign-up form that put them off. What we need is a shorter form that asks for a name, a contact number and the type of repair. Let's keep the workshop where it is and try that form for one week. Then we can compare how many people finish booking.",
  },
  wrapUp: {
    achieved: "You can use one cleft to identify the cause and another to make the proposed change stand out.",
    nextStep: "Practise moving the focus to a person, a reason, or a time as the discussion changes.",
    watchFor: [
      "Put the phrase you are contrasting directly after “It was.”",
      "Keep the proposal after “What we need is.”",
      "Give the focused words enough stress for the listener to hear the correction.",
    ],
    selfCheck: [
      "Can you underline the phrase that corrects Dan's assumption about the venue?",
      "Can you rewrite “The form put people off” with “It was” so that the form gets the focus?",
      "Can you read your proposal aloud twice, first stressing the problem and then giving the new solution its own beat?",
    ],
  },
  playbook: {
    opening: "In twenty minutes, you'll practise stopping a meeting from solving the wrong problem and giving it a specific change to consider.",
    closing: "You moved the discussion from the venue to the form and gave the group a test. Keep working on where your main beat falls, because it tells us which part you're correcting. Next, you'll shift that focus in response to a different objection.",
    correction: "In the drill, I'll stop you if the wrong phrase lands after “It was” or if the what-clause loses its link to the proposal. In the meeting, I'll wait until you finish and have you replay one line with clearer focus. I'll leave slips alone if they don't affect the claim or the proposal.",
    onScreen: [
      "Lesson objective",
      "Two possible explanations, venue and opening hours",
      "The cancellation note “I was at work at two”",
    ],
  },
};
