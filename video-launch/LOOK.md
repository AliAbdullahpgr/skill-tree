# Video rules

## Product
- Every product pixel comes from kit/shots: real screenshots and crops
  (positions in kit/crops.js). Never redraw UI.
- Need a state the screenshots don't have? Change the real page in
  kit/site and screenshot it.
- No invented numbers, names or prices in product scenes. Only what's on the pages.
  Illustrative scenes that the storyboard explicitly asks for (stylized
  graphics, sample figures) may use made-up content.
- Third-party logos and other outside assets come only from none.
  If a needed asset is missing, stop and ask. Never invent or redraw it.
- kit is shared and read-only. Write everything into this folder.

## Engine
- One index.html with window.seek(t). Every frame is a pure function of time:
  no CSS animations, transitions, timers or requestAnimationFrame, and nothing
  remembered between frames.
- Every time lives in timeline.js, written in beats. Picture and sound both read it.
- Springs are closed-form with a small overshoot. A value that changes target
  more than once is a sum of springs, one per change.
- The camera is one transform on one container. Eased keyframes, one move at a
  time, zoom interpolated in log space.

## Render
- 1920x1080, 60 fps. Capture 4 subframes per frame,
  blend with ffmpeg tmix. Use 8 on any moment where something
  moves more than 8px a frame, raised to 16/32 so samples stay ≤2.5 px apart
  (set during studio setup). H.264, yuv420p, AAC.

## Before you show me
- Render one frame per beat into contact.png, look at it, fix the three worst problems.
- Scan the finished video for single-frame pops and fix them.
- Tell me what you fixed and what you would still change.

# Look: SkillWeave
- Colors (confirmed by the user, they win over anything read from files):
  canvas #090c12, accent #e8c88b, other brand colors
  text #eef1f8, muted #9faec5, highlight blue #a5caff. Keep them in CSS variables at the top of index.html.
- Canvas: #090c12, with a soft 5% tint of the accent behind
  whatever is in focus. Dark scenes are allowed: the user chose the app's dark canvas
  over the template's light one (storyboard override).
- Type: the typeface of ../public (Manrope for text, Marcellus for display).
- UI: real crops on cards, radius 20, 1px #a9b8d222 border,
  shadow 0 12px 32px rgba(21,32,27,.08).
- Text rises out of a mask line, one word per beat. Nothing fades in and nothing blurs in.
- Things change shape into the next thing instead of cutting: a dot grows into
  a button, a button stretches into a card. (Storyboard exception: scene 5 is a
  hard-cut montage by request.)
- Exaggerated energy (user request): larger spring overshoot, whip-pans and slam zooms.
- Banned: 3D, glows, particles, gradients on UI, crossfades, any hold longer
  than 1.5 beats.
- Fonts come from ../public; product UI colors (states, alerts, components)
  come from ../src/app.
