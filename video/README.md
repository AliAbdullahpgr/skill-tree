# SkillWeave demo video

A 61.5-second, 1920×1080 product demo built with [Remotion](https://www.remotion.dev/). It is made from real screenshots of the app, with an animated camera, spotlights, feature labels and word-timed captions. The voice is `en-US-AndrewNeural` from [edge-tts](https://github.com/rany2/edge-tts). There's no music; the click, chime and whoosh sounds are synthesised in code.

## Rebuild

From the repository root, build the app's static export first (`npm run build`). Then, in this folder:

```text
npm install
npm run capture   # Playwright drives ../out at 1920×1080 (2× pixels) → public/shots/*.png + shots.json
npm run voice     # edge-tts narration per scene → public/voice/*.mp3 + word timings (.json)
npm run sounds    # synthesised UI sounds → public/sfx/*.wav
npm run studio    # preview and tweak
npm run render    # → out/skillweave-demo.mp4
```

Requirements: Python with `pip install edge-tts`. If Playwright's default Chromium isn't installed, set `CHROMIUM_PATH` for `capture`, and pass `--browser-executable` to `remotion render` / `remotion still`.

## How it fits together

- `scripts/capture.mjs` seeds a curated profile in localStorage, which leaves the "Demo data" chip off. It serves `../out`, performs each interaction, and records the rectangles the camera should frame.
- `src/lib.ts` holds the camera (`frame`, `cameraAt`), the spotlight timing, and `at(scene, word)`. `at` ties every visual beat to the moment a word is spoken, so re-recording the narration keeps the beats in sync.
- `src/Demo.tsx` defines the seven scenes: hook, board, rating, locked skill and path, search/library/history, learning links, and the end card.
- `src/Captions.tsx` groups the edge-tts word boundaries into short lines and highlights each word as it's spoken.
