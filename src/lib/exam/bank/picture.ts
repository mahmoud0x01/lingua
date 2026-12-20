import type { PictureQuestion } from "../types";

/**
 * Picture naming.
 *
 * There are only eight drawings, so variety comes from the distractor set
 * rather than the object: the A1 items offer clearly different nouns, while the
 * A2 items offer near-neighbours of the right word. A candidate who only
 * recognises the shape passes A1; a candidate who knows the word precisely
 * clears A2.
 *
 * Rotation also guarantees a paper never shows the same drawing twice, which
 * would hand the answer away.
 */
export const PICTURE_POOL: PictureQuestion[] = [
  {
    id: "pic_a1_01",
    kind: "picture",
    section: "picture",
    level: "A1",
    art: "kettle",
    prompt: "What is this?",
    options: ["A toaster", "A blender", "A saucepan", "A kettle"],
    answer: 3,
  },
  {
    id: "pic_a1_02",
    kind: "picture",
    section: "picture",
    level: "A1",
    art: "umbrella",
    prompt: "What is this?",
    options: ["An umbrella", "A backpack", "A ladder", "A bucket"],
    answer: 0,
  },
  {
    id: "pic_a1_03",
    kind: "picture",
    section: "picture",
    level: "A1",
    art: "scissors",
    prompt: "What are these?",
    options: ["A ruler", "Scissors", "A pencil", "Glasses"],
    answer: 1,
  },
  {
    id: "pic_a1_04",
    kind: "picture",
    section: "picture",
    level: "A1",
    art: "spoon",
    prompt: "What is this?",
    options: ["A knife", "A fork", "A plate", "A spoon"],
    answer: 3,
  },
  {
    id: "pic_a2_01",
    kind: "picture",
    section: "picture",
    level: "A2",
    art: "ladder",
    prompt: "What is this?",
    options: ["A fence", "A ladder", "A flight of stairs", "A shelf"],
    answer: 1,
  },
  {
    id: "pic_a2_02",
    kind: "picture",
    section: "picture",
    level: "A2",
    art: "anchor",
    prompt: "What is this?",
    options: ["A helmet", "A paddle", "An anchor", "A hook"],
    answer: 2,
  },
  {
    id: "pic_a2_03",
    kind: "picture",
    section: "picture",
    level: "A2",
    art: "bucket",
    prompt: "What is this?",
    options: ["A basket", "A bucket", "A barrel", "A bin"],
    answer: 1,
  },
  {
    id: "pic_a2_04",
    kind: "picture",
    section: "picture",
    level: "A2",
    art: "broom",
    prompt: "What is this?",
    options: ["A rake", "A mop", "A shovel", "A broom"],
    answer: 3,
  },
];
