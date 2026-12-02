# Video rules

## Product
- Every product pixel comes from {{KIT_DIR}}/shots: real screenshots and crops
  (positions in {{KIT_DIR}}/crops.js). Never redraw UI.
- Need a state the screenshots don't have? Change the real page in
  {{KIT_DIR}}/site and screenshot it.
- No invented numbers, names or prices in product scenes. Only what's on the pages.
  Illustrative scenes that the storyboard explicitly asks for (stylized
  graphics, sample figures) may use made-up content.
- Third-party logos and other outside assets come only from {{ASSETS_DIR}}.
  If a needed asset is missing, stop and ask. Never invent or redraw it.
- {{KIT_DIR}} is shared and read-only. Write everything into this folder.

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
- {{WIDTH}}x{{HEIGHT}}, {{FPS}} fps. Capture {{SUBFRAMES}} subframes per frame,
  blend with ffmpeg tmix. Use {{SUBFRAMES_FAST}} on any moment where something
  moves more than {{FAST_THRESHOLD_PX}}px a frame. H.264, yuv420p, AAC.

## Before you show me
- Render one frame per beat into contact.png, look at it, fix the three worst problems.
- Scan the finished video for single-frame pops and fix them.
- Tell me what you fixed and what you would still change.

# Look: {{PROJECT_NAME}}
- Colors (confirmed by the user, they win over anything read from files):
  canvas {{CANVAS_COLOR}}, accent {{ACCENT_COLOR}}, other brand colors
  {{OTHER_COLORS}}. Keep them in CSS variables at the top of index.html.
- Canvas: {{CANVAS_COLOR}}, with a soft {{ACCENT_TINT}} tint of the accent behind
  whatever is in focus. No dark scenes.
- Type: the typeface of {{BRAND_DIR}}.
- UI: real crops on white cards, radius {{CARD_RADIUS}}, {{CARD_BORDER}} border,
  shadow {{CARD_SHADOW}}.
- Text {{TEXT_ENTRY}}. Nothing fades in and nothing blurs in.
- Things change shape into the next thing instead of cutting: a dot grows into
  a button, a button stretches into a card.
- Banned: 3D, glows, particles, gradients on UI, crossfades, any hold longer
  than {{MAX_HOLD}}.
- Fonts come from {{BRAND_DIR}}; product UI colors (states, alerts, components)
  come from {{PRODUCT_DIR}}.
