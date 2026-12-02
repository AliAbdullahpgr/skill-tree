"""Sound for the launch video, generated from the same timeline.js as the picture.

Every event in TIMELINE.sfx is {"at": beats, "type": name, "gain": x}. Times are converted with the
timeline's BPM, so moving a beat moves picture and sound together. TIMELINE.groove lists beat ranges
with a quiet kick/hat bed. All sounds are synthesised here; no external audio files.
"""
import argparse
import json
import re
import wave
from pathlib import Path

import numpy as np

SR = 48000
HERE = Path(__file__).resolve().parent
rng = np.random.default_rng(7)  # seeded: identical audio on every run


def t_axis(seconds):
    return np.arange(int(seconds * SR)) / SR


def env(t, attack, decay):
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def sweep(t, f0, f1, k):
    freq = f1 + (f0 - f1) * np.exp(-t * k)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


def noise(n):
    return rng.standard_normal(n)


def lowpass(x, alpha):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def highpass(x, alpha):
    return x - lowpass(x, alpha)


def beep():
    t = t_axis(0.08)
    return np.sin(2 * np.pi * 1000 * t) * np.minimum(1, (0.08 - t) / 0.005) * 0.8


def bass():  # a heavy hit for words landing
    t = t_axis(0.9)
    body = sweep(t, 140, 46, 9) * env(t, 0.003, 0.32)
    click = highpass(noise(len(t)), 0.5) * env(t, 0.0005, 0.012) * 0.6
    return np.tanh((body * 1.2 + click) * 1.6) * 0.85


def slam():  # camera landing hard
    t = t_axis(0.7)
    thump = sweep(t, 110, 38, 12) * env(t, 0.002, 0.22)
    crack = lowpass(noise(len(t)), 0.35) * env(t, 0.001, 0.05) * 0.8
    return np.tanh((thump + crack) * 1.8) * 0.8


def boom():  # unlock burst
    t = t_axis(2.2)
    sub = sweep(t, 90, 32, 3) * env(t, 0.004, 0.9)
    air = lowpass(noise(len(t)), 0.08) * env(t, 0.01, 0.6) * 0.5
    return np.tanh((sub + air) * 1.5) * 0.9


def whoosh(length=0.5):  # anchored at its loudest point (40% in)
    t = t_axis(length)
    shape = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 3
    sweep_alpha = 0.03 + 0.25 * shape
    x = noise(len(t))
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += sweep_alpha[i] * (v - acc)
        y[i] = acc
    return y * shape * 1.6


def riser(length=1.2):  # builds into its event time
    t = t_axis(length)
    shape = (t / length) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / length) ** 2) / SR) * 0.25
    return (highpass(noise(len(t)), 0.3) * 0.5 + tone) * shape


def pop():
    t = t_axis(0.12)
    return sweep(t, 950, 520, 40) * env(t, 0.001, 0.035) * 0.7


def click():
    t = t_axis(0.06)
    return (np.sin(2 * np.pi * 2100 * t) * 0.5 + highpass(noise(len(t)), 0.6) * 0.5) * env(t, 0.0005, 0.012) * 0.8


def tick():
    t = t_axis(0.05)
    return np.sin(2 * np.pi * 1600 * t) * env(t, 0.0005, 0.01) * 0.5


def rattle():
    out = np.zeros(int(0.35 * SR))
    for i in range(4):
        start = int(i * 0.07 * SR)
        hit = click() * (0.9 - i * 0.15)
        out[start:start + len(hit)] += hit
    return out


def clack():  # keycap
    t = t_axis(0.18)
    body = sweep(t, 420, 180, 30) * env(t, 0.001, 0.04)
    snap = highpass(noise(len(t)), 0.55) * env(t, 0.0005, 0.008)
    return (body + snap) * 0.9


def chime():
    t = t_axis(2.6)
    out = np.zeros_like(t)
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        d = t - i * 0.09
        on = d >= 0
        out[on] += np.sin(2 * np.pi * f * d[on]) * env(d[on], 0.004, 0.7) * 0.22
    return out


def shimmer():
    t = t_axis(1.8)
    out = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([1318.5, 1567.98, 2093.0, 2637.0]))
    return out * env(t, 0.02, 0.5) * 0.08


def kick():
    t = t_axis(0.3)
    return sweep(t, 120, 48, 25) * env(t, 0.001, 0.09) * 0.55


def hat():
    t = t_axis(0.05)
    return highpass(noise(len(t)), 0.7) * env(t, 0.0005, 0.012) * 0.18


SOUNDS = {'beep': (beep, 0.0), 'bass': (bass, 0.0), 'slam': (slam, 0.0), 'boom': (boom, 0.0), 'whoosh': (whoosh, 0.4),
          'riser': (riser, 1.0), 'pop': (pop, 0.0), 'click': (click, 0.0), 'tick': (tick, 0.0), 'rattle': (rattle, 0.0),
          'clack': (clack, 0.0), 'chime': (chime, 0.0), 'shimmer': (shimmer, 0.0)}


def load_timeline(path):
    return json.loads(re.search(r'=\s*(\{.*\})\s*;?\s*$', Path(path).read_text(encoding='utf-8'), re.S).group(1))


def render(tl):
    spb = 60 / tl['bpm']
    total = int(round(tl['duration'] * spb * tl['fps'])) / tl['fps']
    mix = np.zeros(int(total * SR) + SR)
    cache = {}

    def place(sound, at_seconds, gain):
        if sound not in cache:
            fn, anchor = SOUNDS[sound]
            data = fn()
            cache[sound] = (data, int(anchor * len(data)) if anchor < 1 else len(data))
        data, anchor = cache[sound]
        start = int(round(at_seconds * SR)) - anchor
        a, b = max(0, start), min(len(mix), start + len(data))
        if b > a:
            mix[a:b] += data[a - start:b - start] * gain

    for event in tl.get('sfx', []):
        place(event['type'], event['at'] * spb, event.get('gain', 1.0))
    # A quiet bed: kick on every beat, hat on the off-beat.
    groove_gain = tl.get('grooveGain', 0.5)
    k, h = kick(), hat()
    for start, end in tl.get('groove', []):
        beat = start
        while beat < end:
            for sound, at in ((k, beat), (h, beat + 0.5)):
                s = int(round(at * spb * SR))
                n = max(0, min(len(sound), len(mix) - s))
                mix[s:s + n] += sound[:n] * groove_gain
            beat += 1
    mix = mix[:int(total * SR)]
    peak = np.max(np.abs(mix)) or 1
    mix = np.tanh(mix / peak * 1.1) / np.tanh(1.1) * 0.89  # gentle limiter, peak ≈ -1 dBFS
    return mix


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--timeline', default='timeline.js')
    ap.add_argument('--out', default='audio.wav')
    args = ap.parse_args()
    tl = load_timeline(HERE / args.timeline)
    mix = render(tl)
    stereo = np.repeat((mix * 32767).astype(np.int16)[:, None], 2, axis=1)
    with wave.open(str(args.out), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())
    print(f'audio {len(mix) / SR:.2f}s -> {args.out}')


if __name__ == '__main__':
    main()
