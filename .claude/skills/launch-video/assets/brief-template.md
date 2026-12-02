# Video brief

Before building, Claude asks for the storyboard and the project parameters below,
then saves the confirmed answers here as `brief.md` in the working folder.
You can also copy this file to `brief.md` and fill it in beforehand: Claude will
then ask only what's missing and show you a recap to confirm.

Always from you (no defaults): the storyboard, [PROJECT], [PATHS] and [COLORS].
The values shown in [COLORS] are suggestions only, never applied without your ok.
[RENDER] and [LOOK] have defaults: change them if you want.

## Variables

[PROJECT]
PROJECT_NAME     = <name of the project or brand>
PRODUCT_NAME     = <name of the product shown in the video>
VIDEO_LANGUAGE   = <language of every on-screen text, e.g. italiano, English>

[PATHS]
BRAND_DIR    = <folder with brand assets: typeface, brand colors, logo>
PRODUCT_DIR  = <folder with the product itself: UI, colors of states/alerts/components>
KIT_DIR      = <folder with real screenshots and crops, e.g. kit/ with shots/, crops.js, site/; shared, read-only>
ASSETS_DIR   = <folder with extra assets: third-party logos, photos, icons; "none" if none>
DEMO_CMD     = <command that starts a demo/mock backend with data, if the product needs one; "none" if not>

[COLORS]
CANVAS_COLOR   = <background of every scene, or "from BRAND_DIR"; suggestion: #F7F8F6>
ACCENT_COLOR   = <brand accent, or "from BRAND_DIR">
CARD_BORDER    = <border of the UI cards; suggestion: 1px #e9e7fa>
OTHER_COLORS   = <other brand colors the video must respect (text, secondary), or "none">

[RENDER]
OUTPUT_FILE = clip.mp4
WIDTH = 1920   HEIGHT = 1080   FPS = 60
SUBFRAMES = 4  SUBFRAMES_FAST = 8  FAST_THRESHOLD_PX = 15
TEST_DURATION = 3   TEST_TEXT = "Studio ready."   TEST_BEEP_AT = 1.0   TEST_FRAME = 90

[LOOK]
ACCENT_TINT    = 5%
CARD_RADIUS    = 20
CARD_SHADOW    = 0 12px 32px rgba(21,32,27,.08)
MAX_HOLD       = 1.5 beats
TEXT_ENTRY     = rises out of a mask line, one word per beat

## Storyboard (free form)

<Write here, in your own words, what happens in the video, in order.
Use as much or as little detail as you want: scenes, on-screen texts, effects,
what the camera does, which parts of the product to show, how long things
should last. You can number the scenes or write it as a continuous story.
Small gaps (exact timing, transitions) are filled following LOOK.md;
anything that changes what a scene shows is asked before building.>
