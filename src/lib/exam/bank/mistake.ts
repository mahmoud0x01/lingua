import type { MistakeQuestion } from "../types";

/**
 * "Find the mistake" items, ordered by level. Each sentence is pre-split into
 * the chunks a candidate can click; exactly one chunk carries the error and
 * every other chunk is correct down to its punctuation.
 */
export const MISTAKE_POOL: MistakeQuestion[] = [
  /* A2 ------------------------------------------------------------- */
  {
    id: "mis_a2_01",
    kind: "mistake",
    section: "mistake",
    level: "A2",
    parts: ["She", "don't", "like", "coffee."],
    answer: 1,
  },
  {
    id: "mis_a2_02",
    kind: "mistake",
    section: "mistake",
    level: "A2",
    // "homework" is uncountable: no plural -s.
    parts: ["My sister", "has got", "a lot of homeworks", "every weekend."],
    answer: 2,
  },
  {
    id: "mis_a2_03",
    kind: "mistake",
    section: "mistake",
    level: "A2",
    // A main verb does not take "am": "I agree", not "I am agree".
    parts: ["I am agree", "with you", "about this."],
    answer: 0,
  },
  {
    id: "mis_a2_04",
    kind: "mistake",
    section: "mistake",
    level: "A2",
    // "advice" is the noun; "advise" is the verb.
    parts: ["He gave me", "a very", "good", "advise."],
    answer: 3,
  },

  /* B1 ------------------------------------------------------------- */
  {
    id: "mis_b1_01",
    kind: "mistake",
    section: "mistake",
    level: "B1",
    parts: ["I have", "been", "living here", "since three years."],
    answer: 3,
  },
  {
    id: "mis_b1_02",
    kind: "mistake",
    section: "mistake",
    level: "B1",
    // "explain" needs "to" before the person: "explained the rules to me".
    parts: ["She explained me", "the rules", "before", "we started."],
    answer: 0,
  },
  {
    id: "mis_b1_03",
    kind: "mistake",
    section: "mistake",
    level: "B1",
    // Fixed collocation: "married to somebody".
    parts: ["He is", "married with", "a doctor", "from Canada."],
    answer: 1,
  },
  {
    id: "mis_b1_04",
    kind: "mistake",
    section: "mistake",
    level: "B1",
    // Indirect questions keep statement order: "where the station is".
    parts: ["Could you tell me", "where", "is the station?"],
    answer: 2,
  },

  /* B2 ------------------------------------------------------------- */
  {
    id: "mis_b2_01",
    kind: "mistake",
    section: "mistake",
    level: "B2",
    // "Neither of" takes a singular verb: "was able".
    parts: ["Neither of the candidates", "were", "able to", "answer the question."],
    answer: 1,
  },
  {
    id: "mis_b2_02",
    kind: "mistake",
    section: "mistake",
    level: "B2",
    // "Despite" is a preposition and never takes "of".
    parts: ["Despite of", "the rain,", "we went", "out anyway."],
    answer: 0,
  },
  {
    id: "mis_b2_03",
    kind: "mistake",
    section: "mistake",
    level: "B2",
    // Intransitive "rise/rose/risen"; "raise" needs an object.
    parts: ["The company's profits", "have", "raised sharply", "this year."],
    answer: 2,
  },
  {
    id: "mis_b2_04",
    kind: "mistake",
    section: "mistake",
    level: "B2",
    // A passive relative clause needs "be": "which was advertised".
    parts: ["I am writing", "to apply", "for the post", "which advertised on your website."],
    answer: 3,
  },

  /* C1 ------------------------------------------------------------- */
  {
    id: "mis_c1_01",
    kind: "mistake",
    section: "mistake",
    level: "C1",
    // "Hardly" in first position forces inversion: "Hardly had I sat down".
    parts: ["Hardly I had", "sat down", "when", "the phone rang."],
    answer: 0,
  },
  {
    id: "mis_c1_02",
    kind: "mistake",
    section: "mistake",
    level: "C1",
    // Dangling participle: the subject of "walking" must be the person, not the smell.
    parts: ["Walking through the market,", "the smell of spices", "filled the air."],
    answer: 1,
  },
  {
    id: "mis_c1_03",
    kind: "mistake",
    section: "mistake",
    level: "C1",
    // Non-defining relative clauses cannot start with "that".
    parts: ["The committee rejected", "the proposal,", "that they had", "spent months drafting."],
    answer: 2,
  },
  {
    id: "mis_c1_04",
    kind: "mistake",
    section: "mistake",
    level: "C1",
    // "committed to" is a prepositional phrase, so the verb is a gerund.
    parts: ["The new director", "confirmed that", "the firm is committed", "to improve its procedures."],
    answer: 3,
  },

  /* C2 ------------------------------------------------------------- */
  {
    id: "mis_c2_01",
    kind: "mistake",
    section: "mistake",
    level: "C2",
    // Fronted negative adverbials force inversion: "should the staff leave".
    parts: ["Under no circumstances", "the staff", "should leave", "the building unlocked."],
    answer: 1,
  },
  {
    id: "mis_c2_02",
    kind: "mistake",
    section: "mistake",
    level: "C2",
    // "economic" = of the economy; "economical" = cheap or thrifty.
    parts: ["The government's economical policy", "has been", "widely criticised", "by economists."],
    answer: 0,
  },
  {
    id: "mis_c2_03",
    kind: "mistake",
    section: "mistake",
    level: "C2",
    // The subject is the singular "The minister"; "together with" does not change agreement.
    parts: ["The minister,", "together with his advisers,", "were asked", "to resign."],
    answer: 2,
  },
  {
    id: "mis_c2_04",
    kind: "mistake",
    section: "mistake",
    level: "C2",
    // With two items, English uses the comparative: "the more viable".
    parts: ["Of the two proposals,", "the second", "is clearly", "the most viable."],
    answer: 3,
  },
];
