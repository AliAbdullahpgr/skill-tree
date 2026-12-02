"""Deterministic launch-video renderer.

Serves the repository over HTTP (so ../public fonts and kit/ load like a real site),
opens the page in headless Chromium, and for every output frame f captures N subframes at
t = (f + k/N) / FPS via window.seek(t). Subframes are piped to ffmpeg, blended with tmix
(motion blur) and written as lossless segments, which are cached by content hash.
N is SUBFRAMES, or SUBFRAMES_FAST where window.speedAt(t) reports > FAST_THRESHOLD_PX/frame.

  python render.py --page index.html --timeline timeline.js --out clip.mp4
  python render.py --page test.html --timeline test-timeline.js --still 90 --png out.png
"""
import argparse
import asyncio
import functools
import hashlib
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent  # repository root: /public/fonts and /video-launch/kit are both reachable
FFMPEG = shutil.which('ffmpeg') or 'ffmpeg'
FFPROBE = shutil.which('ffprobe') or 'ffprobe'


def load_timeline(path: Path) -> dict:
    match = re.search(r'=\s*(\{.*\})\s*;?\s*$', path.read_text(encoding='utf-8'), re.S)
    return json.loads(match.group(1))


def serve() -> int:
    handler = functools.partial(type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1]


async def open_page(browser, url, w, h):
    page = await browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
    page.set_default_timeout(180000)  # heavy pages under parallel load can be slow to screenshot
    page.on('pageerror', lambda e: print('PAGE ERROR', e, file=sys.stderr))
    await page.goto(url)
    await page.wait_for_function('window.ready === true', timeout=300000)
    return page


def blend_cmd(n: int, fps: int, out: str, fmt: str = 'mkv'):
    vf = f"tmix=frames={n},select='eq(mod(n\\,{n})\\,{n - 1})'" if n > 1 else 'null'
    tail = ['-c:v', 'ffv1', '-level', '3', out] if fmt == 'mkv' else ['-frames:v', '1', '-update', '1', out]
    return [FFMPEG, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps * n), '-c:v', 'png', '-i', '-',
            '-vf', vf, '-fps_mode', 'passthrough', *tail]


async def capture(page, frames, n, fps, proc):
    for f in frames:
        for k in range(n):
            await page.evaluate(f'window.seek({(f + k / n) / fps!r})')
            proc.stdin.write(await page.screenshot(type='png'))
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError('ffmpeg failed while blending')


def count_frames(path: str) -> int:
    out = subprocess.run([FFPROBE, '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', path], capture_output=True, text=True)
    return int(out.stdout.strip())


def subframes_for(speed, tl):
    """SUBFRAMES at rest; SUBFRAMES_FAST above the threshold, raised (16, 32) on very fast moves so
    consecutive samples stay within ~2.5 px and blur never shows as steps."""
    if speed <= tl['fastThresholdPx']:
        return tl['subframes']
    n = tl['subframesFast']
    while speed / n > tl.get('maxStepPx', 2.5) and n < tl.get('subframesMax', 32):
        n *= 2
    return n


def plan_segments(speeds, tl):
    """Blocks of 10 frames, each with the subframes its fastest frame needs. Merge equal neighbours to ≤120 frames."""
    blocks = []
    for start in range(0, len(speeds), 10):
        chunk = speeds[start:start + 10]
        blocks.append([start, start + len(chunk), subframes_for(max(chunk), tl)])
    merged = []
    for block in blocks:
        if merged and merged[-1][2] == block[2] and block[1] - merged[-1][0] <= 120:
            merged[-1][1] = block[1]
        else:
            merged.append(block)
    return merged


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--page', default='index.html')
    ap.add_argument('--timeline', default='timeline.js')
    ap.add_argument('--out', default='clip.mp4')
    ap.add_argument('--audio', default=None, help='WAV to mux (default: generate with audio.py)')
    ap.add_argument('--workers', type=int, default=4)
    ap.add_argument('--still', type=int, default=None, help='render only this frame (blended) to --png')
    ap.add_argument('--png', default='still.png')
    ap.add_argument('--audio-offset', type=float, default=None, help='seconds to shift audio earlier (AAC delay compensation)')
    args = ap.parse_args()

    tl = load_timeline(HERE / args.timeline)
    fps, w, h = tl['fps'], tl['width'], tl['height']
    duration = tl['duration'] * 60 / tl['bpm']
    total = round(duration * fps)
    port = serve()
    url = f'http://127.0.0.1:{port}/{HERE.name}/{args.page}'

    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        probe = await open_page(browser, url, w, h)

        if args.still is not None:
            speed = await probe.evaluate(f'window.speedAt({args.still / fps!r})')
            n = subframes_for(speed, tl)
            proc = subprocess.Popen(blend_cmd(n, fps, str(HERE / args.png), fmt='png'), stdin=subprocess.PIPE)
            await capture(probe, [args.still], n, fps, proc)
            print(f'still frame {args.still} (N={n}, speed {speed:.1f}px/frame) -> {args.png}')
            await browser.close()
            return

        speeds = await probe.evaluate(f'Array.from({{length: {total}}}, (_, f) => window.speedAt(f / {fps}))')
        await probe.close()
        segments = plan_segments(speeds, tl)
        # Cache key: everything the picture depends on.
        digest = hashlib.sha256()
        for name in [args.page, 'engine.js', args.timeline, 'measure.json']:
            if (HERE / name).exists():
                digest.update((HERE / name).read_bytes())
        digest.update(json.dumps([w, h, fps]).encode())
        cache = HERE / 'cache'
        cache.mkdir(exist_ok=True)
        jobs = []
        for start, end, n in segments:
            key = hashlib.sha256(digest.digest() + f'{start}-{end}-{n}'.encode()).hexdigest()[:16]
            jobs.append((start, end, n, cache / f'seg-{start:05d}-{end:05d}-n{n}-{key}.mkv'))
        todo = [job for job in jobs if not job[3].exists()]
        mix = {}
        for s, e, n in segments:
            mix[n] = mix.get(n, 0) + e - s
        print(f'{total} frames, {len(segments)} segments (frames per subframe count: {dict(sorted(mix.items()))}), {len(todo)} to render, {args.workers} workers')

        queue = asyncio.Queue()
        for job in todo:
            queue.put_nowait(job)

        opening = asyncio.Lock()  # open pages one at a time: each decodes every 4K screenshot

        async def worker(i):
            async with opening:
                page = await open_page(browser, url, w, h)
            while not queue.empty():
                start, end, n, path = queue.get_nowait()
                tmp = path.with_suffix('.tmp.mkv')
                proc = subprocess.Popen(blend_cmd(n, fps, str(tmp)), stdin=subprocess.PIPE)
                await capture(page, range(start, end), n, fps, proc)
                got = count_frames(str(tmp))
                if got != end - start:
                    raise RuntimeError(f'segment {start}-{end}: {got} frames, expected {end - start}')
                tmp.replace(path)
                print(f'  worker {i}: frames {start}-{end} (N={n}) done')
            await page.close()

        await asyncio.gather(*(worker(i) for i in range(min(args.workers, len(todo)))))
        await browser.close()

    listing = HERE / 'cache' / 'concat.txt'
    listing.write_text(''.join(f"file '{job[3].as_posix()}'\n" for job in jobs), encoding='utf-8')
    video = HERE / 'cache' / 'video.mkv'
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(listing), '-c', 'copy', str(video)], check=True)
    got = count_frames(str(video))
    assert got == total, f'final frame count {got} != duration × FPS = {total}'

    audio = Path(args.audio) if args.audio else HERE / 'cache' / 'audio.wav'
    if not args.audio:
        subprocess.run([sys.executable, str(HERE / 'audio.py'), '--timeline', args.timeline, '--out', str(audio)], check=True)
    offset = args.audio_offset if args.audio_offset is not None else tl.get('audioOffset', 0.0)
    audio_in = ['-itsoffset', f'{-offset}', '-i', str(audio)] if offset else ['-i', str(audio)]
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', str(video), *audio_in, '-map', '0:v', '-map', '1:a',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(fps),
                    '-c:a', 'aac', '-b:a', '192k', '-t', f'{total / fps}', '-movflags', '+faststart', str(HERE / args.out)], check=True)
    print(f'wrote {args.out}: {got} frames, {total / fps:.2f}s')


if __name__ == '__main__':
    asyncio.run(main())
