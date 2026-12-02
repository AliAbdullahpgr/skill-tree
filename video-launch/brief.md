# Video brief

Confirmed by the user on 2026-11-08 ("GO with the best approach"). Voice: sound effects only.

## Variables

[PROJECT]
PROJECT_NAME     = SkillWeave
PRODUCT_NAME     = SkillWeave
VIDEO_LANGUAGE   = English

[PATHS]
BRAND_DIR    = ../public            (fonts/: Manrope + Marcellus woff2; brand/: logo; colours also in ../BRAND.md)
PRODUCT_DIR  = ../src/app           (globals.css: UI, state and component colours)
KIT_DIR      = kit                  (shots/: 15 real 2x screenshots; crops.js: focus rectangles; site/: built app)
ASSETS_DIR   = none
DEMO_CMD     = none

[COLORS]
CANVAS_COLOR   = #090c12            (app background; overrides the skill's light default by user choice)
ACCENT_COLOR   = #e8c88b            (app gold)
CARD_BORDER    = 1px #a9b8d222
OTHER_COLORS   = text #eef1f8, muted #9faec5, highlight blue #a5caff

[RENDER]
OUTPUT_FILE = clip.mp4
WIDTH = 1920   HEIGHT = 1080   FPS = 60
SUBFRAMES = 4  SUBFRAMES_FAST = 8  FAST_THRESHOLD_PX = 8   SUBFRAMES_MAX = 32  MAX_STEP_PX = 2.5
(Changed in studio setup: at 15 px/frame with 8 subframes the blur showed steps; fast segments now get 8/16/32 subframes so samples stay ≤2.5 px apart.)
TEST_DURATION = 3   TEST_TEXT = "Studio ready."   TEST_BEEP_AT = 1.0   TEST_FRAME = 90

[LOOK]
ACCENT_TINT    = 5%
CARD_RADIUS    = 20
CARD_SHADOW    = 0 12px 32px rgba(21,32,27,.08)
MAX_HOLD       = 1.5 beats
TEXT_ENTRY     = rises out of a mask line, one word per beat
STYLE          = exaggerated: bigger spring overshoot, whip-pans and slam zooms (no 3D, particles or crossfades)

## Storyboard (exaggerated, ~40 s, sound effects only)

1. Cold open (0–4 s): dark canvas, a gold dot slams in and stretches into "227 skills." then snaps to "One map." Bass hit on each word.
2. Dive (4–10 s): the real board flies in as one big card; the camera dives into Frontend with overshoot, a fast whip-pan to Backend with heavy motion blur, and back.
3. Rate (10–16 s): the cursor clicks Next.js, the card stretches open, the camera slams onto the stars filling 1→2→3 with a scale pop and a hit each. "Saved. Instantly."
4. Locked (16–26 s): Kubernetes' lock shakes, "Locked?" rises in, the camera races Linux → Container Fundamentals → Kubernetes along the gold path (one fast zoom per node), then "I already know Kubernetes" is pressed and a dot bursts into the unlock screen.
5. Montage (26–33 s): hard-cut beats of ~0.6 s each: "/" keycap slams, search results, the Skills library, History, and roadmap.sh links popping in one by one.
6. End (33–38 s): a dot grows into the SkillWeave logo, "Map what you know." rises in, then the GitHub URL.
