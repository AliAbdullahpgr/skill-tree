"""Scan a finished video for single-frame pops (LOOK.md: "Before you show me").

A pop is a frame that differs sharply from both neighbours while the neighbours are close to each
other: something appeared or jumped for one frame only. Cuts and fast moves don't qualify, because
there the frame before and the frame after also differ.

  python scan.py clip.mp4
"""
import subprocess
import sys

import numpy as np

import render

W, H = 320, 180


def frames(path):
    raw = subprocess.run([render.FFMPEG, '-loglevel', 'error', '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else 'clip.mp4'
    v = frames(path)
    diff = lambda a, b: float(np.mean(np.abs(a - b)))
    pops = []
    for i in range(1, len(v) - 1):
        before, after, bridge = diff(v[i - 1], v[i]), diff(v[i], v[i + 1]), diff(v[i - 1], v[i + 1])
        if min(before, after) > 4.0 and bridge < 0.35 * min(before, after):
            pops.append((i, before, after, bridge))
    print(f'{len(v)} frames scanned; {len(pops)} single-frame pops')
    for i, before, after, bridge in pops:
        print(f'  frame {i} ({i / 60:.3f}s, beat {i / 30:.2f}): Δprev {before:.1f}  Δnext {after:.1f}  Δprev↔next {bridge:.1f}')


if __name__ == '__main__':
    main()
