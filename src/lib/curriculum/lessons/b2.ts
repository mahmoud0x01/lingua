// B2 trial lesson: disagreeing at work without sounding rude — inversion after
// negative adverbials, plus the register gap Russian speakers carry into English.
//
// Twenty minutes, five stages: warm-up, chunks, dialogue, grammar, production.
// The shop version of this lesson runs longer and carries a separate
// pronunciation drill and a second round of controlled practice; the trial
// teaches the same point with less paper in between.
import type { TrialLesson } from "../types";

export const B2_LESSON: TrialLesson = {
  level: "B2",
  title: "Disagreeing Without a Fight",
  promise:
    "By the end you can disagree with a colleague in a meeting, concede what is fair, and still land your point without the room turning cold.",
  durationMin: 20,
  focus:
    "B2 is not about new tenses for their own sake; it is about range and control — choosing the structure that sets the tone, and knowing that the same idea can be delivered as a verdict or as an offer.",
  stages: [
    {
      name: "Warm-up: a decision you pushed back on",
      minutes: 3,
      teacher:
        "Ask for a time the student disagreed with a decision at work. Let them say it their natural way, then repeat their sentence back in a more diplomatic form without explaining why yet.",
      student:
        "Describes the situation in three or four sentences and hears the difference between the two versions.",
      script: {
        say: "Before we touch any language, I want a real example from you. Think of a decision at work you disagreed with — a deadline, a price, the way something was being done — and tell me what you actually said at the time. Say it the way you said it then, not the polite version. I'll repeat it back to you afterwards and you can tell me whether it sounds like the same person.",
        ask: "Hearing those two versions side by side, which one would have kept the room on your side?",
        ifStuck:
          "One sentence is enough: what the decision was, and what you said to the person who made it. Start with 'I told them that…' and I'll take it from there.",
        explain: [
          "The blunt version you just gave me usually works in Russian because the disagreement itself carries the respect.",
          "English keeps the same disagreement but moves it later in the sentence, so the listener hears what you accept before what you reject.",
          "The opening clause is not politeness for its own sake: it tells the listener which part is a judgement and which part is a fact.",
          "Nothing here makes you less direct. The disagreement stays word for word, it simply stops being the first thing the room hears.",
        ],
        practice: {
          instruction:
            "Same situation, said again my way. I'll give you a line and you re-say it so the other person stays on your side.",
          items: [
            "Say this to your manager without starting with the problem: 'This deadline is impossible.'",
            "A colleague wants to cut testing. Disagree without opening with the disagreement.",
            "Soften this into an observation rather than a verdict: 'The price is too high.'",
          ],
          answers: [
            "I see your point about the client, but this deadline is impossible.",
            "That is a fair point, but I would rather not cut testing at this stage.",
            "To be fair, the price looks high for what the client is actually getting.",
          ],
        },
      },
    },
    {
      name: "Vocabulary: hedging and pushing back",
      minutes: 4,
      teacher:
        "Group the nine items into agreeing-with-a-doubt, disagreeing-softly, and refusing-cleanly. Ask the student to place each chunk in one group, then to use two of them about their own team.",
      student:
        "Sorts the chunks, notices that English disagreement almost always starts by giving something, then produces two true sentences.",
      script: {
        say: "Nine phrases, and I want them in three piles rather than a list: agreeing with a doubt, disagreeing softly, and refusing cleanly. Read them in English only — don't translate them in your head. While you sort, watch for the thing you'll notice in a minute: almost none of these starts with the disagreement itself.",
        ask: "Which of these do you find hardest to say out loud without feeling rude?",
        ifStuck:
          "Take one: 'I see your point, but'. Just tell me which pile it goes in, then say it once to me and we'll do the next one together.",
        explain: [
          "The three piles are doing different jobs: agreeing with a doubt, disagreeing softly, and refusing cleanly without an exit.",
          "Almost every phrase here gives the other person something first, and the disagreement lands in the second half.",
          "These chunks are fixed. Change the word order and the softness disappears, even though the grammar stays correct.",
          "The register matters too when we get to the dialogue, so pick the temperature as well as the meaning.",
        ],
        practice: {
          instruction:
            "Two of these about your own team, then the rest as one-line responses. Keep them as they are, don't rebuild them.",
          items: [
            "Your team wants to skip the review. Refuse cleanly with I'm afraid I can't.",
            "Concede that a colleague is right, then hold your own point.",
            "Someone proposes something you think is risky. Ask them to defend it, using devil's advocate.",
            "Restate your position so it sounds like the same idea rather than a new one.",
          ],
          answers: [
            "I'm afraid I can't sign that off before the review.",
            "That is a fair point, but I still think the timeline is the real problem.",
            "Let me play devil's advocate for a minute: what happens if it breaks in week one?",
            "To put it another way, I'm not against the plan, I'm against the date.",
          ],
        },
      },
    },
    {
      name: "Dialogue: the launch date",
      minutes: 3,
      teacher:
        "Read the dialogue once. Then ask: who concedes first, who actually gets their way, and which line would have cost Elena the argument if Mark had said it differently.",
      student:
        "Answers on the level of intention rather than grammar, then reads Elena's part with the right amount of coolness.",
      script: {
        say: "This is a planning meeting where the launch date can't hold. I'll read both parts at normal speed and you just listen the first time — no notes. Two colleagues, Elena and Mark, and neither of them is being difficult; that's exactly what's worth listening for.",
        ask: "Whose position actually survives the meeting, the date or the beta?",
        ifStuck:
          "I'll read the first four lines again. Just tell me which of the two is asking for something to change.",
        explain: [
          "Both of them are disagreeing, and both have already given the other person a point before they take one back.",
          "Elena is the one asking for change, and Mark's answer is a concession with a refusal buried inside it rather than a counter-attack.",
          "The room stays warm because the strongest lines are still framed as his reading of the risk, not as her mistake.",
          "Watch the ending: he hands her a wording she can use with the client, which is how the person who wins here wins.",
        ],
        practice: {
          instruction:
            "Say Elena's line the way it comes out when she is losing her temper, then the version from the meeting. I want to hear the difference.",
          items: [
            "Mark says the date is unsafe. You want the date. Open with a concession.",
            "He repeats the risk. Put your strongest argument for announcing on the fifteenth.",
            "You still need something to promise on the call. Say what you will take to the client.",
          ],
          answers: [
            "I see your point, but the client has already announced the fifteenth.",
            "Not only would we lose the announcement, we would also look like we cannot cope with pressure.",
            "That said, I need a date I can promise on the call today, so let me take the beta idea to them.",
          ],
        },
      },
    },
    {
      name: "Grammar: not only, never, under no circumstances",
      minutes: 6,
      teacher:
        "Write Not only did we miss the deadline, but we also paid for it on the board and underline the inverted auxiliary. Show that the same sentence without inversion sounds flat, and that inversion is for emphasis, never for routine reporting.",
      student:
        "Transforms four flat sentences into inverted ones, then says one about their own project.",
      script: {
        say: "Look at the sentence on the screen: 'Not only did we miss the deadline, but we also paid for it.' The verb has jumped in front of the subject, the way it would in a question, and that isn't an accident — it's where the sentence gets its weight. A line like that is something you defend; you would never use it to report progress.",
        ask: "Where in your own team's meetings would a sentence like that be too much?",
        ifStuck:
          "Let's keep it mechanical. Take 'We rarely see a shift in tone like that' and start it with 'Rarely'. Move the auxiliary and nothing else — that's the whole trick.",
        explain: [
          "Inversion moves only the auxiliary: the main verb stays with the subject, so you get Not only did we miss, never Not only missed we.",
          "Rarely, never, no sooner and under no circumstances all trigger it, and so does not only when it comes first in the sentence.",
          "The inverted clause is half of a pair. Not only needs but also, and no sooner needs than, otherwise the sentence is left hanging.",
          "Use it once for the sentence you would defend. A meeting where every line inverts reads as theatrical rather than firm.",
        ],
        practice: {
          instruction:
            "Four flat sentences. Say each one with the adverbial at the front, and keep the rest of the sentence intact.",
          items: [
            "We rarely see a shift in tone like that.",
            "We should not promise a date under any circumstances.",
            "She had no sooner sent the email than the client called back.",
            "We not only missed the deadline, we also paid for the reprint.",
          ],
          answers: [
            "Rarely do we see a shift in tone like that.",
            "Under no circumstances should we promise a date.",
            "No sooner had she sent the email than the client called back.",
            "Not only did we miss the deadline, we also paid for the reprint.",
          ],
        },
      },
    },
    {
      name: "Production: the pushback, once more with the inversion",
      minutes: 4,
      teacher:
        "Go straight into the role play: student is against the date, teacher is the client-facing colleague who keeps pushing. Do not rescue them mid-sentence, and note errors on paper only.",
      student:
        "Holds their position for ninety seconds while conceding one point, then compares it with their opening version.",
      script: {
        say: "Now we swap sides. You're the one against the date; I'm the colleague who has to face the client. One real point conceded, and you keep the rest. I won't rescue you mid-sentence — if you go quiet, I'll simply wait. Then we look at what you said at the start of the lesson and what you said just now.",
        ask: "Which half was harder, conceding the point or holding your position once you'd conceded?",
        ifStuck:
          "Start with the concession on its own: 'That is a fair point, but…' and stop there. I'll answer you, and you take the next sentence from my reply.",
        explain: [
          "Conceding is not the same as agreeing, and one real concession buys you the right to refuse the rest without sounding self-interested.",
          "Concede something specific, because a general that is a fair point sounds like a reflex and the room stops hearing it.",
          "The order matters more than the words: concede, then hold, and never put the refusal first and the concession in afterwards.",
          "Under pressure, say the concession, pause, then take your sentence. Silence reads as confidence here, not as weakness.",
        ],
        practice: {
          instruction:
            "I'm the colleague facing the client and I'm pushing. For each one, say your line aloud and keep the position.",
          items: [
            "Concede my point about the client, then keep your position on the date.",
            "I ask you to commit today. Refuse cleanly and offer something in return.",
            "I say the team will look like it cannot cope with pressure. Answer back.",
          ],
          answers: [
            "That is a fair point, and the client has waited since spring, but I cannot commit to the fifteenth.",
            "I'm afraid I can't commit today, but I can give them a beta date this afternoon.",
            "Not only would we look unable to cope, we would also be selling them something we know breaks.",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "I see your point, but",
      translation: "понимаю, но",
      example:
        "I see your point, but the client has already announced the date publicly.",
    },
    {
      en: "that said",
      translation: "при этом",
      example:
        "The design is strong; that said, the form is still confusing to fill in.",
    },
    {
      en: "to be fair",
      translation: "справедливости ради",
      example:
        "The brief changed twice, and to be fair, we had also moved the date ourselves.",
    },
    {
      en: "a fair point",
      translation: "справедливое замечание",
      example:
        "That is a fair point and I will raise it with the client tomorrow.",
    },
    {
      en: "play devil's advocate",
      translation: "спорить ради проверки идеи",
      example:
        "Let me play devil's advocate for a minute: what happens if the beta is late?",
    },
    {
      en: "cope with pressure",
      translation: "справляться с давлением",
      example:
        "The smaller team simply cannot cope with pressure of that kind before a launch.",
    },
    {
      en: "I'm afraid I can't",
      translation: "боюсь, я не могу",
      example:
        "I'm afraid I can't sign that off without a second opinion.",
    },
    {
      en: "to put it another way",
      translation: "иначе говоря",
      example:
        "The plan is risky — or, to put it another way, it could cost us the account.",
    },
    {
      en: "where I'd push back is",
      translation: "где я бы возразил",
      example:
        "Where I'd push back is the assumption that the client will wait.",
    },
  ],
  dialogue: {
    setting: "A planning meeting, two colleagues and a launch date that cannot hold",
    lines: [
      {
        speaker: "Elena",
        text: "I want to launch on the fifteenth and fix whatever breaks afterwards.",
      },
      {
        speaker: "Mark",
        text: "I see your point, but I would rather not ship something we are ashamed of.",
      },
      {
        speaker: "Elena",
        text: "That is a fair point, except the client has already announced the date.",
      },
      {
        speaker: "Mark",
        text: "To be fair, they announced it before they had seen the testing report.",
      },
      {
        speaker: "Elena",
        text: "Fine. Let me play devil's advocate then. If we delay, who tells them?",
      },
      {
        speaker: "Mark",
        text: "Where I'd push back is the idea that a delay is the bigger risk.",
      },
      {
        speaker: "Elena",
        text: "Not only would we lose the announcement, we would also look like we cannot cope with pressure.",
      },
      {
        speaker: "Mark",
        text: "That said, offer them the fifteenth for the beta, or to put it another way, a version nobody pays for yet.",
      },
    ],
  },
  grammar: {
    name: "Inversion with negative adverbials",
    rule: "When a sentence opens with a negative adverbial — not only, never, rarely, under no circumstances, no sooner — the subject and auxiliary swap, as in a question. The structure adds force, so it belongs to a deliberate argument, not to a neutral report.",
    examples: [
      {
        correct:
          "Not only did we miss the deadline, but we also paid for the reprint.",
        wrong: "Not only we missed the deadline, but we also paid for the reprint.",
        note: "Not only at the front forces did we, exactly as a question would.",
      },
      {
        correct:
          "Under no circumstances should we promise a date we cannot hold.",
        note: "The fronted negative phrase pulls should before the subject.",
      },
      {
        correct:
          "No sooner had she sent the email than the client called back.",
        note: "The past perfect inverts as had she, and no sooner pairs with than, not when.",
      },
    ],
  },
  pronunciation: {
    name: "Weak forms, and stress that carries the argument",
    guidance:
      "Russian speakers give can, was, for and of their full value and stress every word fairly evenly, which makes a polite disagreement sound like a list of demands. Squeeze the grammar words into a schwa and put the weight on the one word that carries the point.",
    contrasts: [
      {
        target: "I can promise that",
        contrast: "I can't promise that",
        note: "The negative is carried by the vowel and the final t, not by extra volume; both need can as a short weak form.",
      },
      {
        target: "It was a fair point",
        contrast: "It WAS a fair point",
        note: "Weak was is almost invisible; stressing it is how English says the opposite is now true.",
      },
      {
        target: "wait for the report",
        contrast: "wait FOR the report",
        note: "For reduces to a schwa before a consonant; stressing it points at the purpose, not the object.",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Not only ___ we miss the deadline, but we also paid for the reprint.",
      answer: "did",
      hint: "invert the auxiliary, as in a question",
    },
    {
      kind: "choice",
      prompt: "Which reply refuses cleanly without sounding harsh?",
      options: [
        "No. That is impossible.",
        "I'm afraid I can't sign that off without a second opinion.",
        "You are wrong, and you know it.",
        "Do it again properly.",
      ],
      answer: 1,
    },
    {
      kind: "match",
      prompt: "Match each blunt line to the version you could say in a meeting.",
      pairs: [
        ["You are wrong.", "I see your point, but I read it differently."],
        ["No.", "I'm afraid I can't agree to that today."],
        ["This plan will fail.", "Where I'd push back is the timeline."],
        ["Lower the price.", "I wonder whether the price is the real issue."],
      ],
    },
    {
      kind: "transform",
      prompt:
        "Begin with the negative adverbial: We rarely see a shift in tone like that.",
      answer: "Rarely do we see a shift in tone like that.",
    },
  ],
  production: {
    instruction:
      "Role play: your manager wants to promise a launch date you think is unsafe. Argue for a delay without damaging the relationship.",
    writtenInstruction:
      "Your manager wants to promise a launch date you think is unsafe. Write your reply arguing for a delay without damaging the relationship.",
    requirements: [
      "Concede one real point before you disagree, using that said or a fair point.",
      "Use one inversion with a negative adverbial for your strongest sentence.",
      "Refuse one thing cleanly with I'm afraid I can't, then offer an alternative.",
    ],
    model:
      "I see your point, and to be fair, the client has been waiting since spring. That said, not only would we ship something half-tested, but we would also be the team that promised twice. I'm afraid I can't sign off on the fifteenth. Where I'd push back is the assumption that the announcement matters more than the product, so what if we offer them a beta on the fifteenth and the full launch a fortnight later? To put it another way, we lose two weeks of noise, not the account.",
  },
  wrapUp: {
    achieved:
      "The student can concede a point, disagree, and refuse something all in one turn, with inversion used once for force rather than decoration.",
    nextStep:
      "Set the worksheet, plus a voice note of the role play, sixty seconds, so the tone can be checked without the pressure of the call.",
    watchFor: [
      "Bare refusals that arrive without any hedge: No, That is impossible, You are wrong.",
      "Inversion attempted without the auxiliary, as in Not only we missed the deadline.",
      "Reflexive overuse such as I feel myself confident, which turns up again under pressure.",
    ],
  },
  playbook: {
    opening:
      "Good to meet you. We have twenty minutes and no warm-up, so I'll start with the one thing this level is actually about: you already have the grammar to disagree in English; what you don't have yet is a version of it that doesn't cost you the room. By the end of the call you'll be able to push back on a colleague's decision and keep them on your side. To make that concrete, I need one real example from you, so let's start there rather than with a textbook.",
    closing:
      "That's the twenty minutes. What you've just done is the hard part of B2 — you conceded a point and still made your own land, which is a different skill from knowing the grammar. For next week I'd like a sixty-second voice note of the same role play, sent to me before we meet, and I'll listen for the two things we flagged today. I'll also send the worksheet with the answer key so you can check the inversions yourself. If that pace suits you, the natural next step is booking the regular slot and we'll work from here.",
    correction:
      "Correct in the moment only two things: a bare refusal that arrives with no hedge, and an inversion that drops the auxiliary. Everything else goes on paper and comes back once, at the end, as a list of four or five lines — no mid-sentence interruption during the role play, because fluency under pressure is the point of the exercise. Leave accent, article slips, and any lingering reflexive verbs alone today; they are not what the lesson is selling.",
    onScreen: [
      "The nine hedging and pushback chunks, visible but not grouped, so the student does the sorting.",
      "The dialogue between Elena and Mark, both parts, at normal readable size.",
      "One sentence under the heading Inversion: Not only did we miss the deadline, but we also paid for it.",
      "The production prompt, so the role play has something to point at.",
    ],
  },
};
