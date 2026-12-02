---
name: "launch-video"
description: Build a motion-design product launch or demo video (MP4, 1920x1080, 60 fps, motion blur, synced sound) from real product screenshots, using a deterministic HTML + Playwright + ffmpeg render pipeline with a smart zooming camera. Use whenever the user asks for a launch video, product demo clip, screen-recording-style promo, animated product explainer, or says things like "video di lancio", "clip demo", "video prodotto", "motion design", or hands over a storyboard or list of frames to turn into a video, even if they never mention the studio, ffmpeg or Playwright.
---

# Launch video

Turns a storyboard plus real product screenshots into a polished launch video. The picture is one `index.html` that draws every frame as a pure function of time (`window.seek(t)`), Playwright captures it, ffmpeg blends and encodes it, and the sound is generated from the same beat timeline as the picture. Nothing depends on wall-clock time, so a frame renders identically on every run. That is what makes motion blur, sound sync and later fixes reliable.

## Inputs

A brief has two parts: **project parameters** (names, reference directories, colors, plus render and look settings) and a **free-form storyboard**. The template is `assets/brief-template.md`.

The storyboard and the project parameters come from the user. Ask for them before building anything (step 1) and don't fill them in from template defaults, from earlier projects or from guesses: a guessed path breaks the build halfway through, a guessed color puts the wrong brand on screen, and a guessed scene or product detail ends up as fake UI. The whole point of this pipeline is that everything on screen is real and chosen by the user.

What the user provides:

- **Storyboard**: what happens in the video, in order, at whatever level of detail they like.
- **Project**: `PROJECT_NAME`, `PRODUCT_NAME`, `VIDEO_LANGUAGE`.
- **Reference directories**: `BRAND_DIR`, `PRODUCT_DIR`, `KIT_DIR`, `ASSETS_DIR`, and `DEMO_CMD` if the product needs a running backend to show real data. "None" is a fine answer for `ASSETS_DIR` and `DEMO_CMD`, as long as it comes from the user.
- **Colors**: `CANVAS_COLOR`, `ACCENT_COLOR`, `CARD_BORDER`, and any other brand color the video must respect (`OTHER_COLORS`). A hex value and "take it from BRAND_DIR" are both valid answers.

Render settings and the remaining look settings (card radius and shadow, text entry, max hold) keep the template defaults unless the user changes them. They still appear in the recap, so the user sees them and can change them.

## Workflow

### 1. Intake

Do this for every new video. For a fix to a video already confirmed in this folder ("make scene 3 shorter"), skip it and work from `brief.md`.

1. **Collect what's already there.** Read the user's message and `brief.md` in the working folder, if present. Anything the user already gave counts as answered: don't ask it again.
2. **Ask for the rest in one message**, in the user's language, then stop and wait for the answer. Group the questions (storyboard, project, directories, colors) and say in a few words what each directory should contain, so the user knows what to point at. Paths, colors and the storyboard are free text, so a plain message works better than option buttons. Offer to copy the template to `brief.md` if the user prefers filling in a file.
   - Offer the template colors as suggestions ("canvas #F7F8F6?"), never apply them silently. If the user answers "from BRAND_DIR", read the values from the brand files and show what you found.
   - If the user has no storyboard and asks you to propose one, draft it only from what really exists in `KIT_DIR` (screens, states, crops) and present it as a proposal. It needs the user's ok like any other answer.
3. **Check the answers.** Make sure every directory exists and holds what it should: a typeface in `BRAND_DIR`, `shots/` and `crops.js` in `KIT_DIR`, the logos or images the storyboard mentions in `ASSETS_DIR`. Colors must be valid CSS colors. If something is missing or doesn't match, ask again about those items only.
4. **Recap and confirm.** Show a compact recap of every resolved parameter, defaults included, and one line per storyboard scene. If a point of the storyboard is ambiguous enough to change what a scene shows (which screen, which text), ask about it here. Then wait for an explicit go: a full render takes minutes and a wrong color means re-rendering everything, while one more message costs nothing.
5. **Save.** Write the confirmed parameters and storyboard to `brief.md` in the working folder, in the format of `assets/brief-template.md`. On the next video in this folder, start from it: show the recap and ask what changes, instead of asking everything again.

Studio setup and build both read the confirmed brief, so neither starts before the go.

### 2. Studio setup (once per machine)

If `test.png` exists in the working folder and the three proofs were already reported, skip this. Otherwise follow `references/studio-setup.md` before touching the real video. It is where tooling problems (missing ffmpeg, Chromium not installed, audio offset) show up cheaply, instead of after a 10-minute render.

### 3. LOOK.md

Create `LOOK.md` in the working folder from `references/look-template.md`, substituting the confirmed values from `brief.md`. If a `LOOK.md` already exists and the look and color values haven't changed, keep it. Read it fully: it is binding for the whole job, and it is what you check the result against at the end.

### 4. Build

Work in the current folder, not in `KIT_DIR` (shared and read-only).

- **Files.** `index.html` (the scene, with `window.seek(t)`), `timeline.js` (every time, in beats), a render script, and an audio generator. Picture and sound both import `timeline.js`, so changing a beat moves both together.
- **Fonts, colors and images.** Load the typeface from `BRAND_DIR` with `@font-face`, and screenshots from `KIT_DIR`. Put the confirmed colors in CSS variables at the top of `index.html`, so every scene reads the same values. Before the first capture, wait for `document.fonts.ready` and for every image to decode. Otherwise the first frames render with a fallback font and the determinism check fails.
- **Camera.** Unless the storyboard says otherwise, film it like a screen recording with a smart camera: the whole real product screen sits on the canvas as one big card, and the camera zooms to wherever the cursor works. The cursor scales with the zoom. The camera is a single transform on a single container, per LOOK.md.
- **Product states.** If a scene needs a state the screenshots don't have, change the real page in `KIT_DIR/site` (copy it, don't edit the shared one if that's not allowed) and screenshot it. If the product needs a running backend to show real data, start it with `DEMO_CMD`.
- **Render time.** 60 fps with 4 to 8 subframes per frame means thousands of captures. Render in segments, run several Playwright pages in parallel, and cache frames so a fix to one scene doesn't re-render the whole video.
- **Subframes.** Capture subframe `k` of frame `f` at `t = (f + k/N) / FPS`, blend each group of N with ffmpeg `tmix`, and check that the final frame count equals `duration × FPS`. Use `SUBFRAMES_FAST` on moments where something moves more than `FAST_THRESHOLD_PX` per frame.

### 5. Reading the storyboard

The storyboard is the user's: scenes, texts, effects, camera moves, timing, in whatever level of detail they wrote. Fill the remaining gaps (exact timing, transitions between scenes) yourself, following LOOK.md.

- If the storyboard contradicts LOOK.md, the storyboard wins for that scene only. A user who asks for letter-by-letter text in one scene still wants rising-word text everywhere else.
- Illustrative scenes the storyboard asks for (stylized machines, sample counters, mock error pop-ups) may use made-up content. Product scenes may not.
- Third-party logos and outside assets come only from `ASSETS_DIR`. If one is missing, stop and ask. Redrawing a logo from memory is worse than a short question.
- Small ambiguities that surface during the build: pick the most reasonable reading and say which one you chose in the final report.

### 6. Check and report

Follow the "Before you show me" section of `LOOK.md`:

1. Render one frame per beat into `contact.png`, look at it, and fix the three worst problems.
2. Scan the finished video for single-frame pops (a frame that jumps far more than its neighbours) and fix them.
3. Report what you fixed and what you would still change, plus any storyboard interpretations you chose.

Deliver `OUTPUT_FILE` (H.264, yuv420p, AAC) and say where it is.

## Common failure points

- Starting from template colors or a guessed path because the intake was skipped: the video looks fine and is wrong. Every new video goes through step 1.
- First frames use a fallback font because fonts weren't awaited before capture.
- Sound drifts from picture because the audio was generated at a rounded frame time instead of reading `timeline.js`. AAC also adds a small encoder delay, so measure the beep in the final MP4 and compensate.
- Blur shows as visible steps on fast moves: raise subframes there instead of everywhere.
- Something "remembered between frames" (an accumulated value, a random call) breaks `seek(t)`. Derive every value from `t` alone, and use seeded values if randomness is needed.
- A value that changes target more than once is animated with one spring and jerks at the second change: use a sum of springs, one per change.
