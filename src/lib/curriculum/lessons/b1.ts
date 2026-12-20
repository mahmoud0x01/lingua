// B1 trial lesson: "The Film With No Subtitles"
//
// Twenty minutes, five stages: warm-up, vocabulary, dialogue, core language,
// production. The learner-facing layer (objective, studentTask, worked
// examples, selfCheck) prints in the student lesson PDF; the script layer
// prints only in the tutor script.
import type { TrialLesson } from "../types";

export const B1_LESSON: TrialLesson = {
  level: "B1",
  title: "The Film With No Subtitles",
  objective: "You can retell a mix-up so your listener knows what had already happened at each point.",
  promise: "You can start a story at the interesting part and still make the order clear.",
  durationMin: 20,
  focus: "You anchor a story in the past simple and use the past perfect to move back from that point.",
  stages: [
    {
      name: "Warm-up",
      minutes: 3,
      objective: "Separate the order of events from the order in which you hear them.",
      studentTask: "Read each pair of events with its times, then write A or B to show which happened first.",
      script: {
        say: "You arrive for a film night and something is already wrong. Let's work out what happened before you got there.",
        ask: "If the film started at seven and you arrived at seven ten, which event came first?",
        ifStuck: "Put seven and seven ten on a line. Tap the earlier time and name its event.",
        explain: [
          "You can mention your arrival first and still describe an event that happened before it.",
          "A clock time shows the real order even when you hear the two events in reverse.",
        ],
        practice: {
          instruction: "Read each event pair and say A or B for the earlier event.",
          example: {
            item: "A. You arrived at 7:10. B. The doors opened at 6:30.",
            answer: "B",
            why: "The doors opened at 6:30, which was before your arrival at 7:10.",
          },
          items: [
            "A. The film started at 7:00. B. You got there at 7:10.",
            "A. The doors opened at 6:30. B. Someone uploaded the file at 6:20.",
            "A. You found a backup at 7:15. B. The film restarted at 7:20.",
          ],
          answers: ["A", "B", "A"],
        },
      },
    },
    {
      name: "Vocabulary",
      minutes: 4,
      objective: "Name what went wrong with a film and what helped fix it.",
      studentTask: "Read the vocabulary examples, then choose from “the wrong file,” “a backup copy,” “from the beginning,” and “at the last minute” for each cue and say your choice aloud.",
      script: {
        say: "Picture the screen and the files on the laptop. You've got a problem, a spare copy, and a way to start again.",
        ask: "Which phrase means an extra version you can use if something goes wrong?",
        ifStuck: "Picture two copies on two drives. Point to the spare one and say “a backup copy.”",
        explain: [
          "“The wrong file” means you have a file, but it contains something other than the version you need.",
          "“From the beginning” takes you right back to the start, even if you've already played part of the film.",
          "If you fix something “at the last minute,” you fix it just before you run out of time.",
        ],
        practice: {
          instruction: "Choose from “the wrong file,” “a backup copy,” “from the beginning,” and “at the last minute.”",
          example: {
            item: "You solve the problem just before you run out of time.",
            answer: "at the last minute",
            why: "The phrase places the fix very close to the deadline.",
          },
          items: [
            "You open a version you were never supposed to show.",
            "You keep a spare version in case the main one fails.",
            "You play the film again starting at the first frame.",
          ],
          answers: [
            "the wrong file",
            "a backup copy",
            "from the beginning",
          ],
        },
      },
    },
    {
      name: "Dialogue",
      minutes: 3,
      objective: "Reconstruct the mix-up from the volunteers' conversation.",
      studentTask: "Read the dialogue aloud twice, once per speaker, then write A or B for the earlier event in each pair.",
      script: {
        say: "You're Jess and I'm Ben. Listen for what was already true at each point in the story.",
        ask: "Was the wrong file uploaded before or after the doors opened?",
        ifStuck: "Find Ben's line about the upload and follow the word “before.”",
        explain: [
          "Jess starts at her arrival and uses “had started” to tell you the film was already playing.",
          "Ben takes you further back by putting the upload before the opening of the doors.",
        ],
        practice: {
          instruction: "Use the dialogue alone to put each pair in order. Say A or B for the earlier event.",
          example: {
            item: "A. The film restarted. B. Jess found the backup copy.",
            answer: "B",
            why: "Jess found the copy that let her and Ben restart the film.",
          },
          items: [
            "A. Jess got there. B. The film started.",
            "A. Someone uploaded the wrong file. B. The doors opened.",
            "A. The film restarted. B. Ben ran the sound check.",
          ],
          answers: ["B", "A", "B"],
        },
      },
    },
    {
      name: "Core language",
      minutes: 6,
      objective: "Use had plus the third verb form for an event before a past reference point.",
      studentTask: "Read the rule and both grammar examples, then use had plus the third form of the verb in brackets to complete each sentence.",
      script: {
        say: "Put your listener at one moment in the past. Now use “had” to show what's already happened at that point.",
        ask: "In “By the time I got there, the film had started,” which verb points further back?",
        ifStuck: "Draw two dots, one for the start and one for the arrival. Put “had started” by the earlier dot.",
        explain: [
          "In “By the time I got there,” the past simple gives you the point from which you look back.",
          "Use “had” plus the third verb form for an event that was complete by that point.",
          "Some third forms change shape, so you say “had begun” after “had,” even though you say “began” in the past simple.",
        ],
        practice: {
          instruction: "Use had plus the third form of the verb in brackets and say the completed clause.",
          example: {
            item: "By the time we found our seats, the talk ___. (begin)",
            answer: "had begun",
            why: "The talk was already under way when you found your seats, and “begun” is the third form.",
          },
          items: [
            "By the time you arrived, someone ___ the wrong file. (upload)",
            "When you opened the bag, your teammate ___ a backup copy inside. (put)",
            "By the time the doors opened, Ben ___ a sound check. (run)",
          ],
          answers: [
            "had uploaded",
            "had put",
            "had run",
          ],
        },
      },
    },
    {
      name: "Production",
      minutes: 4,
      objective: "Use morning-event notes to make an online talk mix-up easy to follow.",
      studentTask: "Complete the rehearsal gaps with had plus the verb's third form, then write the recap described in Production.",
      script: {
        say: "This time it's your online talk and the wrong slides are up. Start when you join, then take me back to what happened earlier.",
        ask: "What had your teammate done before the host opened the file?",
        ifStuck: "Read the three times ending with 9:05. Start with “By the time I joined” and pick one earlier event.",
        explain: [
          "When you open with your arrival, the audience sees the problem from your point of view.",
          "Once your listener knows what had gone wrong, use the past simple to move on to the fix.",
        ],
        practice: {
          instruction: "Read the times and complete each line with had plus the third form of the verb in brackets.",
          example: {
            item: "Screen shared at 8:59, guests arrived at 9:00. By the time the guests arrived, the host ___ the screen. (share)",
            answer: "had shared",
            why: "The host had already started sharing the screen when the guests arrived at 9:00.",
          },
          items: [
            "Wrong slide file sent at 8:50, file opened at 9:00. Before the host opened it, my teammate ___ the wrong slide file. (send)",
            "File opened at 9:00, you joined at 9:05. By the time I joined, the host ___ the file. (open)",
            "Backup saved at 8:55, you joined at 9:05. By the time I joined, I ___ a backup copy. (save)",
          ],
          answers: [
            "had sent",
            "had opened",
            "had saved",
          ],
        },
      },
    },
  ],
  vocab: [
    {
      en: "by the time",
      translation: "к тому моменту, когда",
      example: "The room was full by the time we arrived.",
    },
    {
      en: "a blank screen",
      translation: "пустой экран",
      example: "We saw a blank screen for a few seconds.",
    },
    {
      en: "run a sound check",
      translation: "проверить звук",
      example: "We always run a sound check before the doors open.",
    },
    {
      en: "the wrong file",
      translation: "не тот файл",
      example: "I opened the wrong file by mistake.",
    },
    {
      en: "a backup copy",
      translation: "резервная копия",
      example: "I keep a backup copy on a separate drive.",
    },
    {
      en: "get the film started",
      translation: "запустить фильм",
      example: "Can you get the film started while I close the doors?",
    },
    {
      en: "with English subtitles",
      translation: "с английскими субтитрами",
      example: "We watched the film with English subtitles.",
    },
    {
      en: "at the last minute",
      translation: "в последний момент",
      example: "Our guest cancelled at the last minute.",
    },
    {
      en: "from the beginning",
      translation: "с самого начала",
      example: "Let's watch this scene from the beginning.",
    },
  ],
  dialogue: {
    setting: "Jess and Ben are stacking chairs after a community film screening.",
    lines: [
      {
        speaker: "Jess",
        text: "By the time I got there, the film had started.",
      },
      {
        speaker: "Ben",
        text: "Right. Someone had uploaded the wrong file before the doors opened.",
      },
      {
        speaker: "Jess",
        text: "So that's why there were no subtitles. Did you get a blank screen as well?",
      },
      {
        speaker: "Ben",
        text: "Only while we switched files. I did run a sound check before the doors opened, but I never checked the picture.",
      },
      {
        speaker: "Jess",
        text: "I found a backup copy with English subtitles on the drive.",
      },
      {
        speaker: "Ben",
        text: "You found it at the last minute, too. I was about to give everyone a refund.",
      },
      {
        speaker: "Jess",
        text: "I'm glad we could get the film started again from the beginning.",
      },
      {
        speaker: "Ben",
        text: "Me too. Next week I'm checking the picture and the sound.",
      },
    ],
  },
  grammar: {
    name: "Past perfect for looking back",
    rule: "Set the reference point in the past simple and use had plus the third verb form to make clear that another event was already complete by then.",
    examples: [
      {
        correct: "By the time I got there, the film had started.",
        note: "You hear about the arrival first, but the film started earlier.",
      },
      {
        correct: "Someone had uploaded the wrong file before the doors opened.",
        wrong: "Someone had upload the wrong file before the doors opened.",
        note: "“Uploaded” is the third form you need after “had.”",
      },
    ],
  },
  pronunciation: {
    guidance: "Give the main verb and the time cue a clear beat as you say each pair, then say the whole clause at conversation speed.",
    contrasts: [
      {
        target: "I'd checked",
        contrast: "I checked",
        note: "Keep the /d/ in “I'd checked” so your listener can hear “had.”",
      },
      {
        target: "saved",
        contrast: "save",
        note: "Finish “saved” with /d/ directly after the /v/.",
      },
      {
        target: "file",
        contrast: "fail",
        note: "Use the vowel in “my” for “file” and the vowel in “say” for “fail.”",
      },
    ],
  },
  exercises: [
    {
      kind: "gap",
      prompt: "Write the past perfect of lose. By the time we checked the drive, I ___ the backup copy.",
      example: {
        item: "By the time we found a seat, the talk ___. Write the past perfect of begin.",
        answer: "had begun",
        why: "The start is complete by the time you find a seat, so you use “had” plus “begun.”",
      },
      hint: "“Lose” has the same second and third forms.",
      answer: "had lost",
    },
    {
      kind: "choice",
      prompt: "Choose the sentence that says the backup was already on the drive when the doors opened and marks that earlier event with the past perfect.",
      example: {
        item: "Which marks an earlier event with the past perfect, “When we sat down, the film had started” or “When we sat down, the film started”?",
        answer: "When we sat down, the film had started.",
        why: "“Had started” takes you back to a point before you sat down.",
      },
      hint: "Find which action takes had plus the third form.",
      options: [
        "By the time the doors opened, I had saved the backup to the drive.",
        "When the doors opened, I saved the backup to the drive.",
        "By the time I saved the backup to the drive, the doors had opened.",
      ],
      answer: 0,
    },
    {
      kind: "match",
      prompt: "Match each cue to one chunk. The cues are “spare version,” “no image,” “incorrect version,” and “starting at the first frame.” The chunks are “a blank screen,” “from the beginning,” “a backup copy,” and “the wrong file.”",
      example: {
        item: "just before you run out of time",
        answer: "at the last minute",
        why: "The phrase tells you how close the action was to the deadline.",
      },
      hint: "Separate the two file cues from the screen and playback cues.",
      pairs: [
        ["spare version", "a backup copy"],
        ["no image", "a blank screen"],
        ["incorrect version", "the wrong file"],
        ["starting at the first frame", "from the beginning"],
      ],
    },
    {
      kind: "transform",
      prompt: "Combine “I saved a backup copy” and “The lights went down.” Start with “By the time the lights went down,” and use the past perfect for “saved.”",
      example: {
        item: "“I checked the sound.” “The doors opened.” Start with “By the time the doors opened,” and use the past perfect for “checked.”",
        answer: "By the time the doors opened, I had checked the sound.",
        why: "Checking the sound was complete before the doors opened.",
      },
      hint: "Keep “I” and “a backup copy” in the second clause.",
      answer: "By the time the lights went down, I had saved a backup copy.",
    },
  ],
  production: {
    instruction: "Tell me what you saw when you joined the online talk at 9:05. Use the times from Stage 5 to explain what had happened, then say how you fixed it.",
    writtenInstruction: "Write a short recap of the online talk mix-up for a teammate who missed it. Begin with what you saw at 9:05, use the notes from Stage 5, and finish with how you fixed it.",
    requirements: [
      "Start with your arrival and the problem you saw.",
      "Use the past perfect for at least two events that came before your arrival.",
      "End with a past-simple sentence describing your fix.",
    ],
    model: "When I joined the online talk at 9:05, the slides on screen showed last month's figures. My teammate had sent the wrong slide file at 8:50, and the host had opened it at nine. Luckily, I had saved a backup copy at 8:55. I sent it to the host in the chat. He shared the right slides, and we started again from the beginning.",
  },
  wrapUp: {
    achieved: "You can start a recap at the problem and show what had happened before you arrived.",
    nextStep: "Try retelling the same story from a different reference point.",
    watchFor: [
      "Keep the reference point clear before using the past perfect to look back.",
      "Use the third form after “had,” especially with verbs like “send,” “run,” and “begin.”",
    ],
    selfCheck: [
      "Can you mark the earlier event in each Stage 3 pair and check it against the key?",
      "Can you complete “By the time we arrived, the film had ___” with the third form of “begin”?",
      "Can you underline two events in your recap that were complete by 9:05 and circle the verbs that show it?",
    ],
  },
  playbook: {
    opening: "In twenty minutes, you'll be able to tell the story of a mix-up and let me know what happened before you even got there.",
    closing: "You put me at the moment you arrived and showed me what led up to it. Watch the third form after “had,” especially when the verb is irregular. Next, you'll retell the story from the host's point of view.",
    correction: "In the drill, I'll stop you if “had” lands on the wrong event or is followed by the wrong verb form. During the recap, I'll let you finish, then ask you to repair one sentence where the order is unclear. I'll leave minor article slips alone.",
    onScreen: [
      "Lesson objective",
      "Two clock times, 7:00 and 7:10",
      "The event cards “film started” and “you arrived”",
    ],
  },
};
