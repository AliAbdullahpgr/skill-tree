window.TIMELINE = {
  "_about": "Every time in beats (120 BPM: 1 beat = 0.5 s). index.html reads cues for the picture; audio.py reads sfx and groove. Change a beat here and both move.",
  "bpm": 120, "fps": 60, "width": 1920, "height": 1080,
  "subframes": 4, "subframesFast": 8, "fastThresholdPx": 8, "maxStepPx": 2.5, "subframesMax": 32,
  "duration": 70,
  "cues": {
    "s1_dot": 0.25, "s1_stretch": 0.9, "s1_w1": 1.25, "s1_w2": 2.0, "s1_out1": 3.5, "s1_w3": 4.0, "s1_w4": 5.0, "s1_out2": 6.0,
    "s1_morph": 6.25, "s1_card": 7.75,

    "s2_dive": 8.5, "s2_dive_dur": 1.0, "s2_push": 9.5,
    "s2_whip": 11.5, "s2_whip_dur": 0.75, "s2_back": 14.0, "s2_back_dur": 0.75,
    "s2_wide": 15.25, "s2_wide_dur": 1.0, "s2_cursor_in": 15.75, "s2_cursor_at": 17.25, "s2_click": 17.75,

    "s3_open": 17.75, "s3_open_dur": 1.0, "s3_swap": 18.25, "s3_stars": 19.5, "s3_stars_dur": 0.75,
    "s3_move1": 19.75, "s3_star1": 20.75, "s3_move2": 21.25, "s3_star2": 21.75, "s3_move3": 22.25, "s3_star3": 22.75,
    "s3_save": 24.0, "s3_save_dur": 0.75, "s3_label": 24.75, "s3_w1": 25.25, "s3_w2": 26.0, "s3_label_out": 27.5,
    "s3_pull": 28.0, "s3_pull_dur": 1.0, "s3_swap2": 28.5, "s3_k8s": 29.5, "s3_k8s_dur": 1.0,

    "s4_shake": 30.75, "s4_label": 31.25, "s4_w1": 31.75, "s4_label_out": 33.25,
    "s4_race1": 34.0, "s4_race2": 35.25, "s4_race3": 36.5, "s4_race_dur": 0.6,
    "s4_note": 38.0, "s4_note_dur": 0.75, "s4_cursor_at": 39.25, "s4_know": 39.5,
    "s4_confirm_move": 40.25, "s4_confirm_at": 41.0, "s4_burst": 41.5, "s4_burst_dur": 1.25, "s4_push": 42.75,

    "s5_key": 46.0, "s5_key_word": 47.0, "s5_search": 48.0, "s5_library": 49.5, "s5_history": 51.5, "s5_learn": 53.0,
    "s5_link1": 53.5, "s5_link2": 54.0, "s5_link3": 54.5, "s5_pull": 55.5, "s5_pull_dur": 0.75, "s5_shrink": 56.25, "s5_dot": 57.25,

    "s6_line": 58.0, "s6_logo": 58.75, "s6_w1": 60.0, "s6_w2": 61.0, "s6_w3": 62.0, "s6_w4": 63.0, "s6_url": 64.0, "s6_end": 70.0
  },
  "sfx": [
    { "at": 0.25, "type": "pop", "gain": 0.9 },
    { "at": 1.25, "type": "bass", "gain": 0.9 }, { "at": 2.0, "type": "bass", "gain": 0.9 },
    { "at": 4.0, "type": "bass", "gain": 0.9 }, { "at": 5.0, "type": "bass", "gain": 1.0 },
    { "at": 6.25, "type": "riser", "gain": 0.6 }, { "at": 6.4, "type": "whoosh", "gain": 0.8 }, { "at": 7.6, "type": "slam", "gain": 1.0 },

    { "at": 8.6, "type": "whoosh", "gain": 0.7 }, { "at": 9.5, "type": "slam", "gain": 0.9 },
    { "at": 11.75, "type": "whoosh", "gain": 1.0 }, { "at": 12.25, "type": "slam", "gain": 0.6 },
    { "at": 14.25, "type": "whoosh", "gain": 1.0 }, { "at": 14.75, "type": "slam", "gain": 0.6 },
    { "at": 15.4, "type": "whoosh", "gain": 0.4 }, { "at": 17.75, "type": "click", "gain": 1.0 },

    { "at": 17.9, "type": "whoosh", "gain": 0.8 }, { "at": 18.75, "type": "pop", "gain": 0.7 },
    { "at": 19.7, "type": "whoosh", "gain": 0.6 }, { "at": 20.25, "type": "slam", "gain": 0.8 },
    { "at": 20.75, "type": "click", "gain": 1.0 }, { "at": 20.75, "type": "pop", "gain": 0.8 },
    { "at": 21.75, "type": "click", "gain": 1.0 }, { "at": 21.75, "type": "pop", "gain": 0.9 },
    { "at": 22.75, "type": "click", "gain": 1.0 }, { "at": 22.75, "type": "bass", "gain": 0.8 },
    { "at": 24.2, "type": "whoosh", "gain": 0.8 }, { "at": 24.75, "type": "slam", "gain": 0.7 },
    { "at": 25.25, "type": "bass", "gain": 0.9 }, { "at": 26.0, "type": "bass", "gain": 0.9 },
    { "at": 28.3, "type": "whoosh", "gain": 0.9 }, { "at": 29.8, "type": "whoosh", "gain": 0.7 }, { "at": 30.5, "type": "slam", "gain": 1.0 },

    { "at": 30.75, "type": "rattle", "gain": 1.0 }, { "at": 31.75, "type": "bass", "gain": 1.0 },
    { "at": 34.1, "type": "whoosh", "gain": 0.6 }, { "at": 34.6, "type": "slam", "gain": 0.8 },
    { "at": 35.35, "type": "whoosh", "gain": 0.6 }, { "at": 35.85, "type": "slam", "gain": 0.8 },
    { "at": 36.6, "type": "whoosh", "gain": 0.6 }, { "at": 37.1, "type": "slam", "gain": 0.9 },
    { "at": 38.2, "type": "whoosh", "gain": 0.6 }, { "at": 39.5, "type": "click", "gain": 1.0 }, { "at": 39.5, "type": "pop", "gain": 0.7 },
    { "at": 41.5, "type": "click", "gain": 1.0 }, { "at": 41.5, "type": "boom", "gain": 1.0 }, { "at": 41.6, "type": "chime", "gain": 0.9 },

    { "at": 46.5, "type": "clack", "gain": 1.0 }, { "at": 46.5, "type": "slam", "gain": 0.6 }, { "at": 47.0, "type": "bass", "gain": 0.8 },
    { "at": 48.0, "type": "slam", "gain": 0.5 }, { "at": 48.5, "type": "pop", "gain": 0.7 },
    { "at": 49.5, "type": "slam", "gain": 0.5 }, { "at": 49.75, "type": "tick", "gain": 0.8 }, { "at": 49.875, "type": "tick", "gain": 0.8 }, { "at": 50.0, "type": "tick", "gain": 0.8 },
    { "at": 50.125, "type": "tick", "gain": 0.8 }, { "at": 50.25, "type": "tick", "gain": 0.8 }, { "at": 50.375, "type": "tick", "gain": 0.8 },
    { "at": 51.5, "type": "slam", "gain": 0.5 }, { "at": 51.75, "type": "tick", "gain": 0.8 }, { "at": 51.95, "type": "tick", "gain": 0.8 }, { "at": 52.15, "type": "tick", "gain": 0.8 }, { "at": 52.35, "type": "tick", "gain": 0.8 },
    { "at": 53.0, "type": "slam", "gain": 0.5 }, { "at": 53.5, "type": "pop", "gain": 0.9 }, { "at": 54.0, "type": "pop", "gain": 0.9 }, { "at": 54.5, "type": "bass", "gain": 0.7 },
    { "at": 55.7, "type": "whoosh", "gain": 0.7 }, { "at": 56.5, "type": "whoosh", "gain": 0.6 }, { "at": 57.25, "type": "pop", "gain": 1.0 },

    { "at": 58.1, "type": "whoosh", "gain": 0.4 }, { "at": 58.75, "type": "bass", "gain": 1.0 },
    { "at": 60.0, "type": "tick", "gain": 0.9 }, { "at": 61.0, "type": "tick", "gain": 0.9 }, { "at": 62.0, "type": "tick", "gain": 0.9 }, { "at": 63.0, "type": "shimmer", "gain": 1.0 },
    { "at": 64.0, "type": "tick", "gain": 0.7 }
  ],
  "groove": [[8, 46], [48, 56]],
  "grooveGain": 0.4
};
