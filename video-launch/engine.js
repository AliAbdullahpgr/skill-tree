// Shared, deterministic motion engine for the launch-video pages (test.html, index.html).
// Every value is derived from the time `t` (seconds) alone: no timers, no CSS animation,
// nothing remembered between frames. Times in the timeline are beats; E.b() converts.
(function () {
  const TL = window.TIMELINE;
  const E = (window.E = {});
  E.SPB = 60 / TL.bpm;
  E.b = beats => beats * E.SPB;
  E.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  E.lerp = (a, b, k) => a + (b - a) * k;

  E.ease = {
    linear: k => k,
    inOutCubic: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    inCubic: k => k * k * k,
    outCubic: k => 1 - Math.pow(1 - k, 3),
    inOutExpo: k => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2),
    outExpo: k => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
    // Overshoots past the target and settles: the "slam".
    outBack: k => { const s = 2.4; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); },
  };

  /** Closed-form damped spring step response 0→1 that starts at t0 (seconds). */
  E.spring = (t, t0, { zeta = 0.42, freq = 2.4 } = {}) => {
    if (t <= t0) return 0;
    const x = t - t0, w = 2 * Math.PI * freq, wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * x) * (Math.cos(wd * x) + (zeta * w / wd) * Math.sin(wd * x));
  };
  /** Sum of springs: keys [[tSeconds, value], …]. One spring per change of target. */
  E.springs = (t, keys, opts) => {
    let v = keys[0][1];
    for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * E.spring(t, keys[i][0], opts);
    return v;
  };
  /** Eased tween from→to over [t0, t0+dur] seconds. */
  E.tween = (t, t0, dur, from, to, ease = E.ease.inOutCubic) => {
    const k = E.clamp((t - t0) / dur);
    return from + (to - from) * ease(k);
  };
  /** Piecewise eased value: keys [{t, v, dur, ease}] — holds, then moves over dur. */
  E.keys = (t, keys) => {
    let v = keys[0].v;
    for (let i = 1; i < keys.length; i++) {
      const key = keys[i];
      if (t <= key.t) break;
      v = E.tween(t, key.t, key.dur, v, key.v, E.ease[key.ease || 'inOutCubic']);
    }
    return v;
  };

  /** Camera keys [{t, cx, cy, z, dur, ease}] in seconds/stage px: one move at a time, zoom in log space. */
  E.camera = (t, keys) => {
    let c = { cx: keys[0].cx, cy: keys[0].cy, z: keys[0].z };
    for (let i = 1; i < keys.length; i++) {
      const key = keys[i];
      if (t < key.t) break;
      // dur 0 is a hard cut: it takes effect exactly at key.t (cuts sit on frame boundaries).
      const k = key.dur > 0 ? E.ease[key.ease || 'inOutCubic'](E.clamp((t - key.t) / key.dur)) : 1;
      c = { cx: E.lerp(c.cx, key.cx, k), cy: E.lerp(c.cy, key.cy, k), z: Math.exp(E.lerp(Math.log(c.z), Math.log(key.z), k)) };
    }
    return c;
  };
  /** Frame a rect {x,y,w,h} (stage px) with a margin, as a camera target. */
  E.frame = (r, margin = 60, maxZ = 4, W = 1920, H = 1080) => {
    const z = Math.min(maxZ, W / (r.w + margin * 2), H / (r.h + margin * 2));
    return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, z };
  };

  const measure = document.createElement('canvas').getContext('2d');
  E.textWidth = (text, font) => { measure.font = font; return measure.measureText(text).width; };

  /** Seeded pseudo-random in [0,1) from an integer: deterministic "randomness". */
  E.rand = n => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

  /** Waits for fonts and every image to decode, runs the page's setup, then sets window.ready. */
  E.boot = async (fonts, images, setup = () => {}) => {
    await Promise.all(fonts.map(f => document.fonts.load(f)));
    await document.fonts.ready;
    await Promise.all(images.map(img => (img.complete && img.naturalWidth ? img.decode() : new Promise((ok, fail) => { img.onload = () => img.decode().then(ok, fail); img.onerror = fail; }))));
    await setup();
    window.ready = true;
  };
})();
