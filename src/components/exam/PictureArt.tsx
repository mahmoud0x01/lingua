import type { PictureKey } from "@/lib/exam/types";

/**
 * Drawings for the picture-vocabulary questions.
 *
 * The candidate names the object, so recognition beats decoration: each drawing
 * is one clean outline on a 120×120 grid with a single brand-coloured accent,
 * which keeps four different objects reading as one set.
 */
const ACCENT = "#E65F2B";

function Kettle() {
  return (
    <>
      <path d="M36 52H84" />
      <path d="M34 54q0-10 10-10h32q10 0 10 10l-2 30q-1 10-12 10H48q-11 0-12-10z" />
      <path d="M86 62l16-12 4 7-16 12" />
      <path d="M36 58q-16 2-14 18 2 12 14 10" />
      <circle cx="60" cy="40" r="5" fill={ACCENT} stroke="none" />
    </>
  );
}

function Umbrella() {
  return (
    <>
      <path d="M14 58q8-36 46-36t46 36q-12-8-24 0-10-8-22 0-12-8-22 0-12-8-24 0z" />
      <path d="M60 58v38" />
      <path d="M60 96q0 10-10 10t-10-8" />
      <path d="M38 50q6-14 22-18" opacity="0.45" />
      <circle cx="60" cy="20" r="4.5" fill={ACCENT} stroke="none" />
    </>
  );
}

function Ladder() {
  return (
    <>
      <path d="M45 16 34 104" />
      <path d="M75 16 86 104" />
      <path d="M43 39h34" />
      <path d="M41 56h38" />
      <path d="M39 73h42" />
      <path d="M36 90h48" />
      <circle cx="60" cy="56" r="4" fill={ACCENT} stroke="none" />
    </>
  );
}

function Anchor() {
  return (
    <>
      <circle cx="60" cy="22" r="7" />
      <path d="M60 29v64" />
      <path d="M43 40h34" />
      <path d="M34 74q2 22 26 22t26-22" />
      <path d="M34 74l-6-6" />
      <path d="M34 74l8 2" />
      <path d="M86 74l6-6" />
      <path d="M86 74l-8 2" />
      <circle cx="60" cy="22" r="2.5" fill={ACCENT} stroke="none" />
    </>
  );
}

function Bucket() {
  return (
    <>
      <path d="M24 48h72l-8 48q-1 8-9 8H41q-8 0-9-8z" />
      <path d="M24 48q36-22 72 0" />
      <path d="M52 32h16" />
      <path d="M28 60h64" opacity="0.4" />
      <circle cx="60" cy="40" r="4" fill={ACCENT} stroke="none" />
    </>
  );
}

function Scissors() {
  return (
    <>
      <path d="M42 22 74 84" />
      <path d="M78 22 46 84" />
      <circle cx="38" cy="95" r="9" />
      <circle cx="82" cy="95" r="9" />
      <circle cx="60" cy="56" r="4" fill={ACCENT} stroke="none" />
    </>
  );
}

function Spoon() {
  return (
    <>
      <ellipse cx="60" cy="34" rx="17" ry="22" />
      <path d="M60 56v48" />
      <path d="M52 88h16" opacity="0.4" />
      <circle cx="60" cy="34" r="4" fill={ACCENT} stroke="none" />
    </>
  );
}

function Broom() {
  return (
    <>
      <path d="M70 12 46 68" />
      <path d="M30 64 72 74 60 108 20 96z" />
      <path d="M33 76l10 26" opacity="0.4" />
      <path d="M45 70l9 30" opacity="0.4" />
      <path d="M57 72l8 28" opacity="0.4" />
      <circle cx="70" cy="12" r="4.5" fill={ACCENT} stroke="none" />
    </>
  );
}

export function PictureArt({ art, className }: { art: PictureKey; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {art === "kettle" && <Kettle />}
      {art === "umbrella" && <Umbrella />}
      {art === "ladder" && <Ladder />}
      {art === "anchor" && <Anchor />}
      {art === "bucket" && <Bucket />}
      {art === "scissors" && <Scissors />}
      {art === "spoon" && <Spoon />}
      {art === "broom" && <Broom />}
    </svg>
  );
}
