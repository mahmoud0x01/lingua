/**
 * Speaking prompts.
 *
 * The scorer compares the transcript against the same text, and the live
 * highlight walks it word by word, so this file is the single source for both.
 * Several prompts per band let a repeat attempt read something new.
 */
export interface SpeakingPrompt {
  id: string;
  level: "A2" | "B1" | "B2";
  /** read aloud, word for word */
  text: string;
  hint: string;
}

export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: "spk_b1_01",
    level: "B1",
    text: "I usually start my day at seven o'clock. I have breakfast, then I walk to work because it is only ten minutes away. On Fridays I finish early and meet a friend for lunch.",
    hint: "Read it naturally, at a normal speed.",
  },
  {
    id: "spk_b1_02",
    level: "B1",
    text: "There is a small market near my flat that opens every Saturday. I go there for vegetables and bread, and sometimes I stop for a coffee on the way home.",
    hint: "Keep going if you slip — the score does not need a perfect take.",
  },
  {
    id: "spk_b1_03",
    level: "B1",
    text: "Last month I started learning to swim properly. The first lesson was difficult, but by the third week I could cross the pool without stopping, and now I go twice a week.",
    hint: "Read the whole passage before you stop recording.",
  },
  {
    id: "spk_b2_01",
    level: "B2",
    text: "Last weekend I decided to visit a town I had never seen before. The journey took longer than I expected, but the old harbour was worth it. If I had more time, I would have stayed another night.",
    hint: "Keep going if you make a mistake — don't restart.",
  },
  {
    id: "spk_b2_02",
    level: "B2",
    text: "Our team has been asked to reduce the time we spend in meetings. Most people agree in principle, although nobody wants to be the one who cancels the weekly review, so we are trying a shorter format first.",
    hint: "Aim for a steady pace rather than speed.",
  },
  {
    id: "spk_b2_03",
    level: "B2",
    text: "When I moved to this city I expected to miss the countryside, but the parks are so well looked after that I rarely think about it. What I notice instead is how quiet the streets are on Sunday mornings.",
    hint: "Read it as if you were explaining it to someone.",
  },
];
