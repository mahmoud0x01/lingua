#!/usr/bin/env python3
"""Render the two listening dialogues to mp3 with macOS `say`.

Dialogue text lives here rather than in the app so the recordings and the
transcripts the scorer relies on can never drift apart: both the audio and
`src/lib/exam/questions.ts` are edited from this one place.

Usage: python3 scripts/make-exam-audio.py
"""
import os
import shutil
import subprocess
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "exam")

# Two voices that are unmistakably different from each other.
VOICE = {
    "Maya": ("Samantha", 180),
    "Tom": ("Daniel", 175),
    "Priya": ("Samantha", 185),
    "Daniel": ("Daniel", 170),
}

TRACKS = {
    "listen-station": [
        ("Maya", "Tom? It's Maya. I'm sorry, I'm going to be a little late."),
        ("Tom", "That's fine. Where are you?"),
        ("Maya", "I'm still at the bus stop. The bus didn't arrive, so I'm waiting for the next one."),
        ("Tom", "How long will that take?"),
        ("Maya", "The board says ten minutes. The meeting starts at half past, doesn't it?"),
        ("Tom", "It does, but don't worry. I'll tell them you're on your way."),
        ("Tom", "Oh — they've moved us to the room on the second floor. It's smaller than the one we had last time, so bring less paper."),
        ("Maya", "Thank you. Could you buy me a coffee before it starts? I'll pay you back."),
        ("Tom", "Of course. Milk and one sugar, right?"),
        ("Maya", "That's right. See you soon."),
    ],
    "listen-presentation": [
        ("Priya", "Daniel, it's Priya. I'm calling about Friday's client presentation."),
        ("Daniel", "Morning. Has something changed?"),
        ("Priya", "It has. The client has moved the meeting to eleven o'clock, so we need the slides earlier than we planned."),
        ("Daniel", "How much earlier?"),
        ("Priya", "They'd like to see them by Wednesday evening, so there's time to check the figures."),
        ("Daniel", "That's tight, but it's possible. I can finish them by Wednesday lunchtime."),
        ("Priya", "That would be wonderful. One more thing — please don't change anything on slide six. The client approved those numbers last week."),
        ("Daniel", "Understood. Slide six stays exactly as it is."),
        ("Priya", "Perfect. I'll send you the new invitation now."),
    ],
}


def render(speaker, text, out_path, tempo):
    voice, _ = VOICE[speaker]
    aiff = out_path + ".aiff"
    subprocess.run(
        ["say", "-v", voice, "-r", str(tempo), "-o", aiff, text],
        check=True,
    )
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", aiff, "-ar", "24000", "-ac", "1", "-b:a", "48k", out_path],
        check=True,
    )
    os.remove(aiff)


def silence(path, seconds):
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-f", "lavfi",
            "-i", f"anullsrc=r=24000:cl=mono",
            "-t", str(seconds), "-b:a", "48k", path,
        ],
        check=True,
    )


def build(slug, turns):
    out_file = os.path.join(OUT, f"{slug}.mp3")
    with tempfile.TemporaryDirectory() as tmp:
        pieces = []
        gap = os.path.join(tmp, "gap.mp3")
        silence(gap, 0.55)
        for index, (speaker, text) in enumerate(turns):
            piece = os.path.join(tmp, f"{index:02d}.mp3")
            tempo = VOICE[speaker][1]
            render(speaker, text, piece, tempo)
            pieces.append(piece)
            pieces.append(gap)
        listing = os.path.join(tmp, "list.txt")
        with open(listing, "w") as handle:
            for piece in pieces:
                handle.write(f"file '{piece}'\n")
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0",
                "-i", listing, "-c", "copy", out_file,
            ],
            check=True,
        )
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", out_file],
        capture_output=True, text=True, check=True,
    )
    seconds = float(probe.stdout.strip())
    size = os.path.getsize(out_file) / 1024
    print(f"{slug}.mp3  {seconds:6.1f}s  {size:7.1f} KB")


def main():
    if not shutil.which("say") or not shutil.which("ffmpeg"):
        raise SystemExit("needs macOS `say` and ffmpeg")
    os.makedirs(OUT, exist_ok=True)
    for slug, turns in TRACKS.items():
        build(slug, turns)


if __name__ == "__main__":
    main()
