import type { ListenQuestion, ListenTrack } from "../types";

/**
 * Listening.
 *
 * The questions must match the recordings word for word, so this file and
 * `scripts/make-exam-audio.py` are edited together: the script is the source of
 * the audio, this is the source of what is asked about it. Each track carries
 * more questions than a paper uses, so the same recording can be examined
 * differently on a second attempt without regenerating any audio.
 */
export const LISTEN_TRACKS: ListenTrack[] = [
  {
    id: "lst_station",
    title: "At the station",
    src: `${import.meta.env.BASE_URL}exam/listen-station.mp3`,
    durationSec: 42,
    setting: "A phone call between two colleagues on their way to a meeting",
    speakers: ["Maya", "Tom"],
  },
  {
    id: "lst_presentation",
    title: "The presentation",
    src: `${import.meta.env.BASE_URL}exam/listen-presentation.mp3`,
    durationSec: 47,
    setting: "A work call about a client presentation that has moved",
    speakers: ["Priya", "Daniel"],
  },
];

export const LISTENING_POOL: ListenQuestion[] = [
  /* ---- At the station --------------------------------------------- */
  {
    id: "lst_station_a2_01",
    kind: "listen",
    section: "listening",
    level: "A2",
    track: "lst_station",
    prompt: "Why is Maya late?",
    options: [
      "She missed the train.",
      "She was at the office.",
      "The train was cancelled.",
      "The bus didn't arrive.",
    ],
    answer: 3,
  },
  {
    id: "lst_station_a2_02",
    kind: "listen",
    section: "listening",
    level: "A2",
    track: "lst_station",
    prompt: "Who is Maya speaking to?",
    options: ["Tom", "Her manager", "A bus driver", "A colleague's assistant"],
    answer: 0,
  },
  {
    id: "lst_station_b1_01",
    kind: "listen",
    section: "listening",
    level: "B1",
    track: "lst_station",
    prompt: "How long does Maya expect to wait?",
    options: ["Ten minutes", "Five minutes", "Twenty minutes", "It isn't delayed"],
    answer: 0,
  },
  {
    id: "lst_station_b1_02",
    kind: "listen",
    section: "listening",
    level: "B1",
    track: "lst_station",
    prompt: "What does Maya ask Tom to do?",
    options: [
      "Call the office",
      "Buy her a coffee",
      "Change the tickets",
      "Wait on platform four",
    ],
    answer: 1,
  },
  {
    id: "lst_station_b1_03",
    kind: "listen",
    section: "listening",
    level: "B1",
    track: "lst_station",
    prompt: "What does Tom offer to do about the meeting?",
    options: [
      "Move it to another day",
      "Start it without her",
      "Explain that she is on her way",
      "Cancel her part of it",
    ],
    answer: 2,
  },
  {
    id: "lst_station_b2_01",
    kind: "listen",
    section: "listening",
    level: "B2",
    track: "lst_station",
    prompt: "How does Tom respond to Maya's apology?",
    options: [
      "He tells her not to worry about it.",
      "He asks her to hurry.",
      "He says the meeting may be moved.",
      "He admits he is late as well.",
    ],
    answer: 0,
  },

  {
    id: "lst_station_b2_02",
    kind: "listen",
    section: "listening",
    level: "B2",
    track: "lst_station",
    prompt: "What does Tom admit about the meeting room?",
    options: [
      "It is smaller than the last one they used.",
      "It has no screen for the presentation.",
      "It is already booked by another team.",
      "Nobody has confirmed it yet.",
    ],
    answer: 0,
  },

  /* ---- The presentation ------------------------------------------- */
  {
    id: "lst_presentation_a2_01",
    kind: "listen",
    section: "listening",
    level: "A2",
    track: "lst_presentation",
    prompt: "Why is Priya calling?",
    options: [
      "To cancel the client meeting.",
      "To check Daniel's holiday dates.",
      "To say the presentation has moved.",
      "To ask about the figures on slide six.",
    ],
    answer: 2,
  },
  {
    id: "lst_presentation_a2_02",
    kind: "listen",
    section: "listening",
    level: "A2",
    track: "lst_presentation",
    prompt: "What day is the client meeting now?",
    options: ["Wednesday", "Thursday", "Friday", "Monday"],
    answer: 2,
  },
  {
    id: "lst_presentation_b1_01",
    kind: "listen",
    section: "listening",
    level: "B1",
    track: "lst_presentation",
    prompt: "What time is the meeting now?",
    options: ["Ten o'clock", "Eleven o'clock", "Half past eleven", "Twelve o'clock"],
    answer: 1,
  },
  {
    id: "lst_presentation_b1_02",
    kind: "listen",
    section: "listening",
    level: "B1",
    track: "lst_presentation",
    prompt: "When does Daniel say he can finish the slides?",
    options: [
      "By Wednesday lunchtime",
      "By Wednesday evening",
      "On Thursday morning",
      "On Friday morning",
    ],
    answer: 0,
  },
  {
    id: "lst_presentation_b2_01",
    kind: "listen",
    section: "listening",
    level: "B2",
    track: "lst_presentation",
    prompt: "What does Priya suggest Daniel do?",
    options: [
      "Present the slides himself on Friday.",
      "Move the client meeting again.",
      "Come into the office before eleven.",
      "Send the slides by Wednesday evening.",
    ],
    answer: 3,
  },
  {
    id: "lst_presentation_b2_02",
    kind: "listen",
    section: "listening",
    level: "B2",
    track: "lst_presentation",
    prompt: "What does Daniel ask Priya not to do?",
    options: [
      "Change anything on slide six.",
      "Speak to the design team.",
      "Send the file to the client.",
      "Reschedule Thursday's session.",
    ],
    answer: 0,
  },
  {
    id: "lst_presentation_b2_03",
    kind: "listen",
    section: "listening",
    level: "B2",
    track: "lst_presentation",
    prompt: "Why must the figures on slide six stay the same?",
    options: [
      "The client has already approved them.",
      "The design team is still checking them.",
      "They were not finished last week.",
      "Priya has not seen them yet.",
    ],
    answer: 0,
  },
];
