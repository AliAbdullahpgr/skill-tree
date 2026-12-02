# Studio setup and proofs

Run this once per machine, before the real video and after the intake (step 1 of SKILL.md): the test clip uses the confirmed `ACCENT_COLOR` and `CANVAS_COLOR`. Render values come from the brief (defaults: 3 s test, 1920x1080, 60 fps, 4 subframes, beep at 1.0 s, test frame 90, text "Studio ready.").

## 1. Check and install tooling

Check each of these and install whatever is missing:

- `ffmpeg -version` (needs `libx264` and `aac`)
- `python3 --version`
- `python3 -c "import playwright"`, then `playwright install chromium` if Chromium isn't there

If an install needs elevated permissions or a package manager the user hasn't set up, say what you need and ask rather than working around it.

## 2. The test clip

Build a test clip of `TEST_DURATION` seconds at `WIDTH`x`HEIGHT` and `FPS` fps:

- On a `CANVAS_COLOR` background, a dot in `ACCENT_COLOR` springs up, then stretches into a pill that says `TEST_TEXT`.
- One `index.html` with `window.seek(t)`, following the Engine rules in LOOK.md.
- `SUBFRAMES` subframes per frame, blended with ffmpeg `tmix`, for motion blur.
- A short test beep at exactly `TEST_BEEP_AT` seconds, generated from `timeline.js` so it reads the same time source as the picture.
- Encode H.264, yuv420p, AAC.

The test uses the same engine as the real video on purpose: if it passes, the real video's plumbing works.

## 3. Prove three things

Do not call the setup done until all three are shown with evidence.

1. **Deterministic.** Render frame `TEST_FRAME` twice, in two separate runs. Compare the decoded pixels (not just file hashes) and confirm they are identical. If they differ, look for fonts not yet loaded, anything time- or random-dependent, or state carried between frames.
2. **Motion blur works.** Show one frame taken mid-stretch, where the pill is moving fastest. The edges should be visibly smeared in the direction of motion, with no ghost copies or steps.
3. **Sound lands on time.** Decode the audio of the final MP4 to PCM and find where the beep peaks. It should land at `TEST_BEEP_AT` within about one frame (1/FPS). AAC adds an encoder delay of a few tens of milliseconds, so if the peak is late, compensate in the mux and measure again.

## 4. Output

Put the first, middle and last frames side by side in `test.png`, then report the three results in a few lines, with the measured beep time as a number.
