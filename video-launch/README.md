# SkillWeave launch video (launch-video skill)

An exaggerated, 35-second, 1920×1080 at 60 fps launch clip with motion blur and synced sound effects (no narration). It was built with the `launch-video` skill installed in `../.claude/skills/launch-video/`. The confirmed parameters and storyboard are in `brief.md`; the binding look and engine rules are in `LOOK.md`.

Output: `clip.mp4` (H.264, yuv420p, AAC).

## How it works

- **`index.html`:** the whole picture as a pure function of time, `window.seek(t)`. The real screenshots (`kit/shots`) sit on one card under a single camera transform. Shapes morph into each other: dot → pill → card, a click dot → panel outline, card → dot → line.
- **`timeline.js`:** every time, in beats at 120 BPM. The picture reads its cues; `audio.py` reads its sound effects and the groove bed.
- **`engine.js`:** closed-form springs, easing, a log-space camera, and a ready gate that waits for fonts and images before any capture.
- **`render.py`:** serves the repository locally and captures N subframes per frame with parallel Playwright pages. Subframes are piped straight into ffmpeg `tmix` and written as cached lossless segments, then encoded with the audio. N is 4 at rest and 8, 16 or 32 on fast moves, based on `window.speedAt(t)`.
- **`audio.py`:** synthesises every sound (hits, slams, whooshes, pops, chime, groove) from `timeline.js`.
- **`contact.py`:** one frame per beat into `contact.png`.
- **`scan.py`:** looks for single-frame pops in the finished video.
- **`measure.mjs`:** replays the capture flow from `../video/scripts/capture.mjs` and records pixel-exact element positions in `measure.json`.
- **`kit/`:** read-only screenshots, `crops.js`, and the built site (`site/`).
- **`test.html`, `test-timeline.js`, `test.png`:** the studio test and its three proofs (determinism, motion blur, sound timing).

## Rebuild

Requirements: ffmpeg (with libx264, aac and tmix), Python 3 with `playwright` and `numpy` (`python -m playwright install chromium`), and Node 18+ only for `measure.mjs`.

```text
python render.py --out clip.mp4      # segments are cached in cache/; only changed inputs re-render
python contact.py                    # contact sheet from the page
python contact.py --video clip.mp4   # contact sheet from the finished video
python scan.py clip.mp4              # single-frame pop scan
```

To retime the video, change beats in `timeline.js`: picture and sound move together.
