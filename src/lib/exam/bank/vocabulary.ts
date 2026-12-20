import type { ChoiceQuestion } from "../types";

/**
 * The vocabulary pool. Each gap must be recoverable from the sentence alone,
 * and the distractors are near neighbours — same part of speech, overlapping
 * meaning — so the item measures precision rather than elimination.
 */
export const VOCABULARY_POOL: ChoiceQuestion[] = [
  /* ---------------------------- A1 ---------------------------- */
  {
    id: "voc_a1_01",
    kind: "choice",
    section: "vocabulary",
    level: "A1",
    prompt: "I need to buy some bread. I'll go to the ___.",
    options: ["bakery", "library", "pharmacy", "station"],
    answer: 0,
  },
  {
    id: "voc_a1_02",
    kind: "choice",
    section: "vocabulary",
    level: "A1",
    prompt: "My brother has a son, so the boy is my ___.",
    options: ["niece", "nephew", "cousin", "uncle"],
    answer: 1,
  },
  {
    id: "voc_a1_03",
    kind: "choice",
    section: "vocabulary",
    level: "A1",
    prompt: "She works in a hospital and looks after patients — she's a ___.",
    options: ["waiter", "driver", "nurse", "farmer"],
    answer: 2,
  },
  {
    id: "voc_a1_04",
    kind: "choice",
    section: "vocabulary",
    level: "A1",
    // "free" is no cost at all; "cheap" would mean only a low price.
    prompt: "We didn't pay anything for the tickets — they were ___.",
    options: ["cheap", "open", "empty", "free"],
    answer: 3,
  },

  /* ---------------------------- A2 ---------------------------- */
  {
    id: "voc_a2_01",
    kind: "choice",
    section: "vocabulary",
    level: "A2",
    prompt: "It's very ___ today — take an umbrella.",
    options: ["sunny", "rainy", "cloudy", "windy"],
    answer: 1,
  },
  {
    id: "voc_a2_02",
    kind: "choice",
    section: "vocabulary",
    level: "A2",
    prompt: "She was ___ after working all night.",
    options: ["enthusiastic", "elegant", "exhausted", "efficient"],
    answer: 2,
  },
  {
    id: "voc_a2_03",
    kind: "choice",
    section: "vocabulary",
    level: "A2",
    // "forgot ... at home" is accepted informally; "left" is the precise verb.
    prompt: "She ___ her glasses at home, so she couldn't read the menu.",
    options: ["left", "brought", "lost", "missed"],
    answer: 0,
  },
  {
    id: "voc_a2_04",
    kind: "choice",
    section: "vocabulary",
    level: "A2",
    prompt: "I've got a terrible ___ — my head is killing me.",
    options: ["toothache", "backache", "headache", "stomachache"],
    answer: 2,
  },
  {
    id: "voc_a2_05",
    kind: "choice",
    section: "vocabulary",
    level: "A2",
    // Sleeves being too long is a matter of size, so "fit", not "suit".
    prompt: "This jacket doesn't ___ me — the sleeves are too long.",
    options: ["suit", "fit", "match", "wear"],
    answer: 1,
  },
  {
    id: "voc_a2_06",
    kind: "choice",
    section: "vocabulary",
    level: "A2",
    prompt: "I'm too ___ to lift this box on my own.",
    options: ["thin", "light", "small", "weak"],
    answer: 3,
  },

  /* ---------------------------- B1 ---------------------------- */
  {
    id: "voc_b1_01",
    kind: "choice",
    section: "vocabulary",
    level: "B1",
    prompt: "The company decided to ___ the meeting until next week.",
    options: ["prevent", "protect", "propose", "postpone"],
    answer: 3,
  },
  {
    id: "voc_b1_02",
    kind: "choice",
    section: "vocabulary",
    level: "B1",
    prompt: "If we all ___ an effort, we'll finish by Friday.",
    options: ["make", "do", "take", "give"],
    answer: 0,
  },
  {
    id: "voc_b1_03",
    kind: "choice",
    section: "vocabulary",
    level: "B1",
    prompt: "We can't ___ to move house this year — it's far too expensive.",
    options: ["allow", "permit", "afford", "spend"],
    answer: 2,
  },
  {
    id: "voc_b1_04",
    kind: "choice",
    section: "vocabulary",
    level: "B1",
    prompt: "I've made an ___ with the dentist for Tuesday morning.",
    options: ["arrangement", "appointment", "agreement", "application"],
    answer: 1,
  },
  {
    id: "voc_b1_05",
    kind: "choice",
    section: "vocabulary",
    level: "B1",
    prompt: "Please ___ your seat belt before the car starts.",
    options: ["tie", "fix", "lock", "fasten"],
    answer: 3,
  },

  /* ---------------------------- B2 ---------------------------- */
  {
    id: "voc_b2_01",
    kind: "choice",
    section: "vocabulary",
    level: "B2",
    prompt: "His argument was convincing but ultimately ___.",
    options: ["flawed", "flawless", "fluent", "flexible"],
    answer: 0,
  },
  {
    id: "voc_b2_02",
    kind: "choice",
    section: "vocabulary",
    level: "B2",
    // Collocation: convict someone of a crime; charge someone with it.
    prompt: "The evidence was not strong enough to ___ him of fraud.",
    options: ["convince", "condemn", "convict", "charge"],
    answer: 2,
  },
  {
    id: "voc_b2_03",
    kind: "choice",
    section: "vocabulary",
    level: "B2",
    prompt: "The new mayor has promised to ___ the city's housing crisis.",
    options: ["tackle", "treat", "attend", "attempt"],
    answer: 0,
  },
  {
    id: "voc_b2_04",
    kind: "choice",
    section: "vocabulary",
    level: "B2",
    prompt: "Before we agree to anything, we need to ___ the risks involved.",
    options: ["assume", "assure", "access", "assess"],
    answer: 3,
  },

  /* ---------------------------- C1 ---------------------------- */
  {
    id: "voc_c1_01",
    kind: "choice",
    section: "vocabulary",
    level: "C1",
    prompt: "The proposal was met with ___ indifference.",
    options: ["profuse", "profound", "prominent", "prudent"],
    answer: 1,
  },
  {
    id: "voc_c1_02",
    kind: "choice",
    section: "vocabulary",
    level: "C1",
    // "precedent" is the legal ruling others follow; "principle" is a belief.
    prompt: "The ruling set a legal ___ that later courts were reluctant to overturn.",
    options: ["principle", "precedent", "presumption", "procedure"],
    answer: 1,
  },
  {
    id: "voc_c1_03",
    kind: "choice",
    section: "vocabulary",
    level: "C1",
    // "ingenious" = clever; "ingenuous" = innocent and naive.
    prompt: "The design was ___ in its simplicity — nobody had thought of it before.",
    options: ["ingenuous", "indigenous", "industrious", "ingenious"],
    answer: 3,
  },
  {
    id: "voc_c1_04",
    kind: "choice",
    section: "vocabulary",
    level: "C1",
    // "underpin" supports a theory; "undermine" weakens it.
    prompt: "The new findings seriously ___ the theory that had dominated the field for decades.",
    options: ["underpin", "undertake", "undermine", "undergo"],
    answer: 2,
  },
];
