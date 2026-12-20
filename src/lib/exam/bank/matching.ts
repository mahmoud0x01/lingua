import type { MatchQuestion } from "../types";

/**
 * The matching pool. Each set gives five things one person says and five
 * replies, plus two spare replies that belong to nothing. Scoring is per pair,
 * so every right-hand reply is written to fit exactly one left and no other.
 */
export const MATCHING_POOL: MatchQuestion[] = [
  {
    id: "mat_b1_01",
    kind: "match",
    section: "matching",
    level: "B1",
    points: 5,
    prompt: "Match each thing a person says with the most suitable reply.",
    pairs: [
      { left: "Could you speak up a little?", right: "Sorry, is this better?" },
      {
        left: "Do you mind if I open the window?",
        right: "Not at all, go ahead.",
      },
      {
        left: "I'm afraid I can't make Thursday.",
        right: "No problem — shall we say Friday?",
      },
      {
        left: "How did the interview go?",
        right: "Better than I expected, actually.",
      },
      {
        left: "Would you like me to check that figure?",
        right: "Yes please, that would help.",
      },
    ],
    distractors: [
      "It's about twenty minutes on foot.",
      "I've never been to that restaurant.",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* B1 — in a café                                                      */
  /* ------------------------------------------------------------------ */

  {
    id: "mat_b1_02",
    kind: "match",
    section: "matching",
    level: "B1",
    points: 5,
    prompt: "Five people are talking in a café. Choose the reply that fits each one.",
    pairs: [
      {
        left: "Is this seat taken?",
        right: "No, go ahead — I'm just leaving anyway.",
      },
      {
        left: "What comes with the soup?",
        right: "Bread and butter, or a small salad for a pound more.",
      },
      {
        left: "Sorry, I think we ordered the wrong thing.",
        right: "That's quite all right — I'll sort it out at the till.",
      },
      {
        left: "Do you do oat milk?",
        right: "We do, and it's the same price as dairy.",
      },
      {
        left: "Are you open on Sundays?",
        right: "Only until four, I'm afraid.",
      },
    ],
    distractors: [
      "The nearest one is just past the post office.",
      "I'll have the same as her, please.",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* B2 — at work, a handover                                            */
  /* ------------------------------------------------------------------ */

  {
    id: "mat_b2_01",
    kind: "match",
    section: "matching",
    level: "B2",
    points: 5,
    prompt: "A team is arranging a handover. Match each remark to the reply it calls for.",
    pairs: [
      {
        left: "Where have we got to on the Henderson report?",
        right: "Two sections still need proofing — the rest went over on Monday.",
      },
      {
        left: "I'm not going to get this finished before I go off.",
        right: "Then hand it over to me and I'll finish it off in the morning.",
      },
      {
        left: "Should we push the deadline back a week?",
        right: "I'd rather not — the client has asked for it on the Friday.",
      },
      {
        left: "Did you manage to get hold of the supplier?",
        right: "Eventually — they'd been trying my old number.",
      },
      {
        left: "Who's covering the phones while you're away?",
        right: "Priya's taken it on, but only for the first three days.",
      },
    ],
    distractors: [
      "The meeting's been moved to room 4B.",
      "I've not seen that film, actually.",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* B2 — travelling, at a hotel                                         */
  /* ------------------------------------------------------------------ */

  {
    id: "mat_b2_02",
    kind: "match",
    section: "matching",
    level: "B2",
    points: 5,
    prompt: "At a hotel reception, match each guest's comment with the most natural reply.",
    pairs: [
      {
        left: "We asked for a room away from the lift.",
        right: "I'm sorry about that — I can move you tomorrow morning.",
      },
      {
        left: "Is breakfast included in the rate we booked?",
        right: "Only the continental one; the cooked option is extra.",
      },
      {
        left: "Our train isn't until the evening — could we keep the bags here?",
        right: "Of course, we can store them until you leave for the station.",
      },
      {
        left: "The shower's barely running, to be honest.",
        right: "I'll send someone up within the next twenty minutes.",
      },
      {
        left: "How far is the old town from here?",
        right: "About a fifteen-minute walk, or two stops on the tram.",
      },
    ],
    distractors: [
      "We'll need a card for any extras you charge to the room.",
      "Check-out is at eleven, though we can stretch it to one.",
    ],
  },
];
