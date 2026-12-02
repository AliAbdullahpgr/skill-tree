"""Generate narration per scene with edge-tts, plus word timings for captions.

Writes public/voice/<scene>.mp3 and public/voice/<scene>.json
({"words": [{"text", "start", "end"}], "duration"}) with times in seconds.
"""
import asyncio
import json
from pathlib import Path

import edge_tts

VOICE = "en-US-AndrewNeural"
RATE = "+0%"
OUT = Path(__file__).resolve().parent.parent / "public" / "voice"

SCENES = {
    "hook": "Most skill trackers are lists. SkillWeave is a map of what you actually know.",
    "board": "Two hundred twenty-seven skills across engineering, problem solving and personal growth. Move anywhere, and the board follows your focus.",
    "rating": "Open a skill and rate it in one click. Five stars, from learning the basics to teaching others. It saves instantly, right in your browser.",
    "locked": "Locked skills tell you exactly why. Kubernetes needs Container Fundamentals, so start with Linux. Follow the path, or if you already know it, say so, and SkillWeave sets the prerequisites for you.",
    "library": "Search with a single keystroke, browse every skill by branch, and see every change you've made.",
    "learn": "Every skill links to free roadmap.sh guides, so your next step is one click away.",
    "end": "SkillWeave. Map what you know.",
}


async def synthesize(name: str, text: str) -> None:
    communicate = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    audio = bytearray()
    words = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            start = chunk["offset"] / 1e7  # 100-nanosecond ticks
            words.append({"text": chunk["text"], "start": round(start, 3), "end": round(start + chunk["duration"] / 1e7, 3)})
    (OUT / f"{name}.mp3").write_bytes(bytes(audio))
    duration = words[-1]["end"] if words else 0
    (OUT / f"{name}.json").write_text(json.dumps({"text": text, "words": words, "duration": duration}, indent=1))
    print(f"{name}: {len(words)} words, {duration:.2f}s")


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, text in SCENES.items():
        await synthesize(name, text)


asyncio.run(main())
